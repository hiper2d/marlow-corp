// What did the player do in this mail? A decision model picks one of a few fixed answers. What the answer means, the game decides (engine.ts).
import type { Pay } from './purse.ts'

/** `answers`: what may be answered, and when it fits. */
export type Question = { mail: string; text: string; answers: Record<string, string> }
export type Decider = {
  name: string
  /** The most a question with so many letters can cost, in dollars. */
  most: (letters: number) => number
  /** `confidence` from 0 to 1. `answer` is null if it declined. Throws `Unpaid` when nothing was sent or billed. */
  decide: (q: Question) => Promise<{ answer: string | null; confidence: number; cost: number | null }>
}
/** Null: nobody knows, and nothing changes. */
export type Judge = (q: Question) => Promise<string | null>

/** Below this it was only guessing. */
const SURE = 0.6

/** The first one is asked, the others only if it can't answer or isn't sure. */
export function createJudge(deciders: Decider[], pay: Pay): Judge {
  return async (q) => {
    const letters = q.mail.length + q.text.length + Object.entries(q.answers).flat().join('').length
    for (const d of deciders) {
      const said = await pay(`judge: ${d.name}`, d.most(letters), () => d.decide(q))
      if (said?.answer && Object.hasOwn(q.answers, said.answer) && said.confidence >= SURE) return said.answer
      // Without a verdict nothing moves, so it should be possible to find out why. Never the mail itself.
      if (said) console.log(`judge: ${d.name}: ${said.answer ? `not sure (${said.answer}, ${said.confidence.toFixed(2)})` : 'no answer'}`)
    }
    return null
  }
}
