// How people feel about the player (content/moods.json). Nothing here is saved: it is all worked out from the verdicts in the run.
import { moodFacts, type Motive } from './content.ts'
import type { Run, SavedSent, Story, Verdict } from './engine.ts'

/** One thing that somebody has asked for, and why they want it. */
export type Request = Motive['requests'][number] & { motive: Motive }

export function createMoods(story: Story) {
  const got = (run: Run, mail: string) => run.mail.some((m) => 'text' in m && m.text === mail)
  const allRequests = (person: string): Request[] => (story.moods?.[person]?.motives ?? []).flatMap((motive) => motive.requests.map((r) => ({ ...r, motive })))
  /** What this person has asked for in this game so far. `text` is the request in words. */
  const requestsOf = (run: Run, person: string): (Request & { text: string })[] => allRequests(person).flatMap((r) => {
    const mail = Object.keys(r.asked).find((m) => got(run, m))
    return mail ? [{ ...r, text: r.asked[mail] }] : []
  })
  /** Where the player stands with a request: the last verdict that moved something. Small talk takes nothing back. `times`: how often in a row. */
  function standing(run: Run, r: Request, verdicts = run.verdicts): (Verdict & { times: number }) | undefined {
    const mine = verdicts.filter((v) => v.request === r.id), moved = mine.filter((v) => r.motive.answers[v.answer]?.step), last = moved.at(-1) ?? mine.at(-1)
    return last && { ...last, times: moved.length - 1 - moved.findLastIndex((v) => v.answer !== last.answer) }
  }
  const rank = (person: string, state: string) => {
    const at = story.moods![person].states.findIndex((s) => s.id === state)
    if (at < 0) throw new Error(`${person} is never ${state}`)
    return at
  }
  /** Always counted again from what the player did, day by day, so it can't get lost or run away. Without an answer from the judge nothing moves. */
  function moodAt(run: Run, person: string): number {
    const mood = story.moods![person], { address } = story.people[person], mine = requestsOf(run, person), liked = new Set<string>()
    let at = rank(person, mood.start)
    const move = (by = 0) => { at = Math.max(0, Math.min(mood.states.length - 1, at + by)) }
    for (let day = 1; day <= run.day; day++) {
      // The morning after: did it stay at that, or did nothing come at all?
      for (const r of mine) if (r.day === day - 1) {
        const last = standing(run, r, run.verdicts.filter((v) => v.day < day))
        if (last) move(r.motive.answers[last.answer]?.over)
        else if (!run.sent.some((s) => s.to === address && s.day === r.day)) move(r.motive.silent)
      }
      for (const v of run.verdicts) if (v.day === day) {
        const step = mine.find((r) => r.id === v.request)?.motive.answers[v.answer]?.step ?? mood.also?.find((x) => x.signal === v.request)?.step ?? 0
        if (step > 0 && liked.has(v.request)) continue
        if (step > 0) liked.add(v.request)
        move(step)
      }
    }
    return at
  }
  const feels = (run: Run, person: string) => story.moods![person].states[moodAt(run, person)].id
  const feelsLike = (run: Run, person: string, from: string) => moodAt(run, person) >= rank(person, from)
  const feelings = (run: Run) => Object.entries(story.moods ?? {}).flatMap(([x, m]) => moodFacts(x, m, moodAt(run, x)))
  /** The request that this mail may be an answer to. Once the player has done it, it is over. */
  function requestFor(run: Run, person: string, sent: SavedSent): (Request & { text: string }) | undefined {
    return requestsOf(run, person).find((r) => r.day <= sent.day && sent.day <= (r.until ?? r.day) && !run.verdicts.some((v) => v.request === r.id && (v.sent === sent.id || r.motive.answers[v.answer]?.done)))
  }
  return { allRequests, requestsOf, standing, moodAt, rank, feels, feelsLike, feelings, requestFor }
}
