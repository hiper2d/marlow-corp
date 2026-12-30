// Mails that a model still has to write: who is asked next, what the judge said, and what happens if nobody can.
// The player's mail is saved already, so nothing is lost here. It only waits.
import type { createBrief } from './brief.ts'
import type { createFavors } from './favors.ts'
import { talkOf, type createMoods } from './moods.ts'
import type { Ask, Progress, Run, SavedText, Story, Waiting } from './types.ts'

/** How many models are tried in a row, and how long the mail then waits for the next try (milliseconds). The last one is repeated. */
const TRIES = 3, PAUSES = [60_000, 5 * 60_000, 15 * 60_000]

type Needs = {
  brief: ReturnType<typeof createBrief>
  /** The judge has read an answer to a request. */
  decide: (p: Progress, person: string, request: string, answer: string, sent: string) => void
  deliver: (run: Run, mail: SavedText) => void
  isGone: (run: Run, person: string) => boolean
  /** Whether somebody else answers from this address. */
  isReplaced: (run: Run, person: string) => boolean
}

export function createPost(story: Story, { moodAt, requestFor }: ReturnType<typeof createMoods>, favors: ReturnType<typeof createFavors>, { brief, decide, deliver, isGone, isReplaced }: Needs, { random, clock, hold }: { random: () => number; clock: () => number; /** How long one try of a model may take, in milliseconds. */ hold: number }) {
  /** Whether a model may be asked for this mail now. Whoever was asking and never came back is given up on. */
  const open = (w: Waiting) => w.held !== undefined && clock() >= w.held
  /** The next mail a model may write. Nobody else gets it until the try is over. */
  function ask(p: Progress, band: string[]): Ask | null {
    const { run } = p, w = run.ending || run.clockedOut ? undefined : run.waiting.find(open)
    if (!w || !band.length) return null
    // Whoever is gone by now won't answer anymore.
    if (isGone(run, w.mail.from)) { run.waiting = run.waiting.filter((x) => x !== w); return ask(p, band) }
    // Nobody came back from the last try.
    if (w.asked) fail(p, w)
    if (!open(w)) return null
    Object.assign(w, { asked: true, held: clock() + hold, turn: (w.turn ?? 0) + 1 })
    const { from: person } = w.mail, isNew = isReplaced(run, person), voice = isNew ? `${person}-new` : person
    p.models ??= {}
    const failed = w.failed ?? [], fit = (story.alive?.[voice] ?? []).filter((m) => band.includes(m)), best = fit.find((m) => !failed.includes(m))
    if (fit.includes(p.models[voice]) && !failed.includes(p.models[voice])) { /* keeps the one that has their voice */ }
    else if (best) p.models[voice] = best
    else if (!band.includes(p.models[voice]) || failed.includes(p.models[voice])) {
      // A replaced person gets another model, if there is one. The voice changes for real.
      const fresh = band.filter((m) => !failed.includes(m)), able = fresh.length ? fresh : band, others = able.filter((m) => !isNew || m !== p.models![person]), left = others.length ? others : able
      p.models[voice] = left[Math.floor(random() * left.length)]
    }
    return brief(p, w)
  }
  const waitingFor = (run: Run, key: string) => run.waiting.find((w) => w.held !== undefined && run.sent.find((s) => s.id === w.mail.re)?.key === key)
  /** The judge is done, and the character may know it when they answer. Null if the mail isn't waiting anymore, or somebody else has taken over. */
  function judged(p: Progress, { key, turn }: { key: string; turn: number }, answer: string | null, wish: string | null = null): Ask | null {
    const w = waitingFor(p.run, key), sent = w && p.run.sent.find((s) => s.id === w.mail.re)!
    if (!w || !w.asked || w.turn !== turn) return null
    const { run } = p, { from: person } = w.mail, mood = isReplaced(run, person) ? undefined : story.moods?.[person], r = requestFor(run, person, sent!), before = mood ? moodAt(run, person) : 0
    if (answer && r && Object.hasOwn(r.motive.answers, answer)) decide(p, person, r.id, answer, sent!.id)
    else if (answer && mood?.talk && Object.hasOwn(mood.talk.answers, answer) && !run.verdicts.some((v) => v.sent === sent!.id)) run.verdicts.push({ request: talkOf(person), answer, sent: sent!.id, day: sent!.day })
    if (wish && !run.ending && !run.clockedOut) favors.decide(run, person, sent!, wish, before)
    return brief(p, w)
  }

  /** Another model is next, or a pause if enough of them were tried. */
  function fail(p: Progress, w: Waiting) {
    const { from: person } = w.mail, model = p.models?.[isReplaced(p.run, person) ? `${person}-new` : person]
    w.asked = false; w.held = clock()
    w.failed = [...w.failed ?? [], ...(model ? [model] : [])]
    if (w.failed.length < TRIES) return
    w.pauses = (w.pauses ?? 0) + 1; w.held += PAUSES[Math.min(w.pauses, PAUSES.length) - 1]; w.failed = []
  }
  /** The model is done. `body` is null if it couldn't. Then the mail stays unanswered until another one can. A second time does nothing. */
  function answered(p: Progress, { key, turn }: { key: string; turn: number }, body: string | null): void {
    const { run } = p, w = waitingFor(run, key)
    if (!w) return
    if (!body) { if (w.asked && w.turn === turn) fail(p, w); return }
    run.waiting = run.waiting.filter((x) => x !== w)
    deliver(run, { ...w.mail, body })
  }

  return { open, ask, judged, answered }
}
