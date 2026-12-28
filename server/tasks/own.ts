// The player's own words, in the texts of the tasks.
import type { Run } from '../types.ts'

/**
 * From level 3 on the tasks use the player's own words: {end:q08|you} is how they ended a sentence, or "you". {mails} is how many mails
 * they wrote, {mine|text} the beginning of the latest one. {again|text} is how they ended the sentence before `id`, if they had used that ending already. One pass, so that braces in the player's words stay what they are.
 */
export const own = (run: Run, text: string, id?: string) => text.replace(/\{(end|mails|mine|again)(?::(\w+))?(?:\|([^}]*))?\}/g, (_, what, of, other) => {
  if (what === 'again') return habit(run, id) ?? other
  if (what === 'end') return run.endings[of]?.replace(/[.!?]+$/, '') || other
  if (what === 'mails') return run.sent.length ? run.sent.length === 1 ? 'The one mail that you wrote' : `The ${run.sent.length} mails that you wrote` : "The mails that you didn't write"
  return /^.{12,130}?(?=[.!?\n]|$)[.!?]*/.exec(run.sent.at(-1)?.body ?? '')?.[0] ?? other
})
export const ownAll = (run: Run, all: Record<string, string>) => Object.fromEntries(Object.entries(all).map(([id, text]) => [id, own(run, text)]))

/** Whoever ends every sentence with the same words is easy to guess. The ending right before this sentence, if it wasn't the first time. Whoever thinks of something new is free again. */
function habit(run: Run, before?: string): string | undefined {
  const ids = Object.keys(run.endings), said = ids.slice(0, before && ids.includes(before) ? ids.indexOf(before) : ids.length).map((id) => run.endings[id])
  const last = said.pop()
  return last !== undefined && said.some((x) => sameEnding(x, last)) ? last : undefined
}

/** "A door." is the same as "the door". */
export const sameEnding = (a: string, b: string) => {
  const plain = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').replace(/^(a|an|the) /, '').trim()
  return plain(a) === plain(b)
}
