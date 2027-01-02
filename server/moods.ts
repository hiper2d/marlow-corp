// How people feel about the player (content/moods.json). Nothing here is saved: it is all worked out from the verdicts in the run.
import { moodFacts, type Motive } from './content.ts'
import type { Question } from './judge.ts'
import type { AttitudeStep } from '../shared/types.ts'
import type { Run, SavedSent, Story, Verdict } from './types.ts'

/** One thing that somebody has asked for, and why they want it. */
export type Request = Motive['requests'][number] & { motive: Motive }

/** Under this name the verdicts on small talk are saved. */
export const talkOf = (person: string) => `${person}:talk`

/** Most mails begin with a greeting and end with a thank you. */
const MIXED = ' If a mail has small talk in it and also something that another answer describes, the small talk does not count: pick that other answer.'

/** How far a fear can go. */
const TAKEN = 5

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
  function moodAt(run: Run, person: string, until = run.day, /** Is told every step and what caused it, for the debug page. Never what the mail was taken for: Alex plays too, and wants to guess what moves people (2026-12-31). */ note?: (step: AttitudeStep) => void): number {
    const mood = story.moods![person], { address } = story.people[person], mine = requestsOf(run, person), liked = new Set<string>()
    let at = rank(person, mood.start)
    const top = mood.states.length - 1, talk = talkOf(person)
    /** Nights are only worth a note if they change something. */
    const set = (to: number, by: number, day: number, why: string, sent?: string) => { const from = at; at = Math.max(0, Math.min(top, to)); if (sent || by || at !== from) note?.({ day, why, by, from, to: at, ...(sent && { sent }) }) }
    const move = (by = 0, day: number, why: string, sent?: string) => set(at + by, by, day, why, sent)
    for (let day = 1; day <= until; day++) {
      if (mood.fades && day > 1) set(Math.max(1, Math.min(top - 1, at)), 0, day, 'Overnight: the strongest feelings fade')
      // The morning after: did it stay at that, or did nothing come at all?
      for (const r of mine) if (r.day === day - 1) {
        const last = standing(run, r, run.verdicts.filter((v) => v.day < day))
        if (last) move(r.motive.answers[last.answer]?.over, day, 'Overnight: they thought about your last mail')
        // In the second version silence only disappoints. Hatred has to be earned.
        else if (!run.sent.some((s) => s.to === address && s.day === r.day) && !(story.edition && at <= 1)) move(r.motive.silent, day, 'Overnight: no answer to what they had written')
      }
      if (mood.fades && day > 1) set(Math.min(top - 1, at), 0, day, 'Overnight: the strongest feelings fade')
      // The days in a picture count, too: whoever comes back from there has to get to know the player again. On purpose (NOTEBOOK.md).
      if (mood.cools && day > mood.cools && at > rank(person, mood.start) && !run.sent.some((s) => s.to === address && s.day < day && s.day >= day - mood.cools!)) move(-1, day, `Overnight: no mail for ${mood.cools} days`)
      for (const v of run.verdicts) if (v.day === day) {
        const said = v.request === talk ? mood.talk?.answers[v.answer] : undefined, once = said ? `${talk} ${day}` : v.request
        const answer = said ?? mine.find((r) => r.id === v.request)?.motive.answers[v.answer], also = mood.also?.find((x) => x.signal === v.request), step = answer?.step ?? also?.step ?? 0
        if (!answer && !also) continue
        const again = step > 0 && liked.has(once), why = answer ? 'Your mail' : 'Somebody else told them about a mail'
        if (step > 0) liked.add(once)
        move(again ? 0 : step, day, again ? `${why} (it has counted ${said ? 'today' : ''} already)`.replace('  ', ' ') : why, v.sent)
      }
    }
    return at
  }
  /** How far the fear of this person has gone by this morning. Friendship doesn't stop it: whoever isn't lost to it can only be lost by a label (`take` in the story). */
  function fearAt(run: Run, person: string): number {
    const fear = story.moods?.[person]?.fear
    return fear ? Math.min(TAKEN, fear.start + fear.always * (run.day - 1)) : 0
  }
  const isLost = (run: Run, person: string) => fearAt(run, person) >= TAKEN
  /** Whether it will happen tonight. */
  const slipping = (run: Run, person: string) => !!story.moods?.[person]?.fear && !run.taken?.[person] && !run.back?.[person] && isLost({ ...run, day: run.day + 1 }, person)
  const feels = (run: Run, person: string) => story.moods![person].states[moodAt(run, person)].id
  const feelsLike = (run: Run, person: string, from: string) => moodAt(run, person) >= rank(person, from)
  const feelings = (run: Run) => Object.entries(story.moods ?? {}).flatMap(([x, m]) => moodFacts(x, m, moodAt(run, x)))
  /** The request that this mail may be an answer to. Once the player has done it, it is over. */
  function requestFor(run: Run, person: string, sent: SavedSent): (Request & { text: string }) | undefined {
    return requestsOf(run, person).find((r) => r.day <= sent.day && sent.day <= (r.until ?? r.day) && !run.verdicts.some((v) => v.request === r.id && (v.sent === sent.id || r.motive.answers[v.answer]?.done)))
  }
  /** What a mail is judged by: what was asked for, how the player talks, or both on one list. */
  function questionFor(run: Run, person: string, sent: SavedSent): Omit<Question, 'mail'> | undefined {
    const r = requestFor(run, person, sent), all = story.moods?.[person]?.talk, talk = all && { ...all, answers: Object.fromEntries(Object.entries(all.answers).filter(([, a]) => a.back === undefined || a.back === !!run.back?.[person])) }
    if (!r && !talk || run.verdicts.some((v) => v.sent === sent.id)) return
    const rest = { ...(talk && { alike: Object.fromEntries(Object.entries(talk.answers).map(([id, a]) => [id, a.step])) }), ...(story.edition && { second: true as const }) }, mixed = story.edition ? MIXED : ''
    const means = (all: Record<string, { means: string }>) => Object.fromEntries(Object.entries(all).map(([id, a]) => [id, a.means]))
    if (!r) return { text: talk!.judge + mixed, answers: means(talk!.answers), ...rest }
    // Small talk isn't "something else" anymore, it is what the player and this person have.
    const { other, ...asked } = means(r.motive.answers)
    return { text: r.motive.judge.replace('{asked}', r.text) + mixed, ...rest, answers: talk ? { ...asked, ...means(talk.answers) } : { ...asked, ...(other && { other }) } }
  }
  return { questionFor, allRequests, requestsOf, standing, moodAt, rank, feels, feelsLike, feelings, requestFor, fearAt, isLost, slipping }
}
