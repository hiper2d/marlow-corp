// What did the player do in this mail? A decision model picks one of a few fixed answers. What the answer means, the game decides (engine.ts).
import type { Pay } from './purse.ts'

/** `answers`: what may be answered, and when it fits. */
export type Question = {
  mail: string; text: string; answers: Record<string, string>
  /** Answers that do the same to somebody, by group. "Kind" with 0.4 and "flirts" with 0.3 are 0.7 for a step up. */
  alike?: Record<string, number>
  /** If the decision models aren't sure, a cheap chat model may be asked the same. */
  second?: true
}
export type Decider = {
  name: string
  /** The most a question with so many letters can cost, in dollars. */
  most: (letters: number) => number
  /** `confidence` from 0 to 1. `answer` is null if it declined. Throws `Unpaid` when nothing was sent or billed. */
  decide: (q: Question) => Promise<{ answer: string | null; confidence: number; /** How likely each answer is, if the model says so. */ chances?: Record<string, number>; cost: number | null }>
}
/** Null: nobody knows, and nothing changes. */
export type Judge = (q: Question) => Promise<string | null>

/** Below this it was only guessing. */
const SURE = 0.6
/** After this long nobody is asked anymore: the mail itself still has to be written in time (models.ts). */
const LATE = 3_500

type Said = Awaited<ReturnType<Decider['decide']>>
/** The answer and how sure it is. Answers that are alike count together, and the likeliest of them is picked. */
function best(q: Question, said: Said): { answer: string; confidence: number } | null {
  const { answer, confidence, chances } = said
  if (!answer || !Object.hasOwn(q.answers, answer)) return null
  if (confidence >= SURE || !q.alike || !chances) return { answer, confidence }
  const sums = new Map<number, { answer: string; top: number; confidence: number }>()
  for (const [a, group] of Object.entries(q.alike)) {
    const n = chances[a] ?? 0, s = sums.get(group)
    sums.set(group, { answer: s && s.top >= n ? s.answer : a, top: Math.max(s?.top ?? 0, n), confidence: (s?.confidence ?? 0) + n })
  }
  const first = [...sums.values()].sort((a, b) => b.confidence - a.confidence)[0]
  return first && first.confidence >= SURE ? first : { answer, confidence }
}

/** The first one is asked, the others only if it can't answer or isn't sure. `second` comes last, and only for questions that allow it. */
export function createJudge(deciders: Decider[], pay: Pay, second?: Decider, clock: () => number = Date.now): Judge {
  return async (q) => {
    const began = clock()
    const letters = q.mail.length + q.text.length + Object.entries(q.answers).flat().join('').length
    for (const d of [...deciders, ...(second && q.second ? [second] : [])]) {
      if (d === second && clock() - began > LATE) { console.log(`judge: ${d.name}: not asked, too late`); break }
      const said = await pay(`judge: ${d.name}`, d.most(letters), () => d.decide(q))
      const found = said && best(q, said)
      if (found && found.confidence >= SURE) return found.answer
      // Without a verdict nothing moves, so it should be possible to find out why. Never the mail itself.
      if (said) console.log(`judge: ${d.name}: ${said.answer ? `not sure (${said.answer}, ${said.confidence.toFixed(2)})` : 'no answer'}`)
    }
    return null
  }
}
