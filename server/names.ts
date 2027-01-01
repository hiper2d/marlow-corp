// A colleague's name in a mail to another one. A plain search for words: no model, and a name that is spelled right is never missed.
import type { SavedSent, Story } from './types.ts'

/** Quotes shorter than this are the player's own words. */
const QUOTE = 12
const flat = (s: string) => s.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s+/g, ' ').trim()

export function createNames({ names }: Story) {
  /** "Bett", "Bett's" and "betts". Names that are words, too, only with a capital. */
  const wordOf = (n: string) => names!.capital.includes(n) ? `(?:${n}|${n.toUpperCase()})` : n.replace(/[a-z]/gi, (c) => `[${c.toLowerCase()}${c.toUpperCase()}]`)
  const of = (person: string) => `(?:${names!.people[person].split(' ').map(wordOf).join('|')})`

  /** Without what somebody else wrote: lines that were quoted or pasted, and lines in quotation marks. */
  function own(body: string, seen: string): string {
    let pasted = false
    return body.split('\n').filter((line) => {
      const text = flat(line)
      if (!text) return true
      pasted = text.startsWith('>') || seen.includes(text) && (text.length >= QUOTE || pasted)
      return !pasted
    }).join('\n').replace(/"([^"\n]+)"/g, (all, said) => said.length >= QUOTE && seen.includes(flat(said).replace(/[.,!?]$/, '')) ? '' : all)
  }

  /** Whether the mail names somebody who works here, besides the one it is for. `seen`: every mail and line that the player has got. */
  return function namesSomebody(to: string, { subject, body }: Pick<SavedSent, 'subject' | 'body'>, seen: () => string[]): boolean {
    const others = names ? Object.keys(names.people).filter((x) => x !== to) : []
    if (!others.length) return false
    const any = `(?:${others.map(of).join('|')})`, found = new RegExp(`\\b${any}(?:'?[sS])?\\b`)
    const tidy = (s: string) => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"')
    const text = (b: string) => (/^(re|fwd?):/i.test(subject) ? b : `${subject}\n${b}`)
      // Somebody may have the same name as a colleague. Their own is always fine: "I'm Martin", or under the mail.
      .replace(new RegExp(`\\b([Mm]y name(?: is|'s)|[Cc]all me|I'?m|I am) ${any}\\b(?!')`, 'g'), '$1')
      .replace(new RegExp(`(\\S[^\\S\\n]*\\n\\s*\\n|,[^\\S\\n]*\\n)[^\\S\\n]*${any}\\.?\\s*$`), '$1')
    if (!found.test(text(tidy(body)))) return false
    return found.test(text(own(tidy(body), flat(seen().join('\n')))))
  }
}
