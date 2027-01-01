// The player's own words, in the texts of the tasks.
import type { Run } from '../types.ts'

/** A sentence that this person really wrote to the player, from the latest answer before today, so that it stays the same all day. Never one with a quote in it: that would be cut off in the middle. Nobody who took over an address counts. */
function said(run: Run, person: string): string | undefined {
  const mails = run.mail.filter((m) => 're' in m && m.from === person && (m.day ?? run.day) < (run.taken?.[person] ?? run.day)).reverse()
  return mails.flatMap((m) => 'body' in m ? m.body.replace(/"[^"\n]*"/g, '"').split('\n').flatMap((line) => line.match(/[^.!?]+[.!?]*/g) ?? []).map((s) => s.trim()) : []).find((s) => s.length >= 20 && s.length <= 110 && !/[@"]/.test(s))
}

/**
 * From level 3 on the tasks use the player's own words: {end:q08|you} is how they ended a sentence, or "you". {mails} is how many mails
 * they wrote, {mine|text} the beginning of the latest one. {said:bett|text} is a sentence that Bett once wrote to them. {again|text} is how they ended the sentence before `id`, if they had used that ending already. One pass, so that braces in the player's words stay what they are.
 */
export const own = (run: Run, text: string, id?: string) => text.replace(/\{(end|mails|mine|again|said)(?::(\w+))?(?:\|([^}]*))?\}/g, (_, what, of, other) => {
  if (what === 'again') return habit(run, id) ?? other
  if (what === 'said') return said(run, of) ?? other
  if (what === 'end') return run.endings[of]?.replace(/[.!?]+$/, '') || other
  if (what === 'mails') return run.sent.length ? run.sent.length === 1 ? 'The one mail that you wrote' : `The ${run.sent.length} mails that you wrote` : "The mails that you didn't write"
  const mine = /^.{12,130}?(?=[.!?\n]|$)[.!?]*/.exec(run.sent.at(-1)?.body ?? '')?.[0]
  return mine && mine.split('"').length % 2 ? mine : other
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
