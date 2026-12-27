// Scripted answers to a player's mail. Later a model may answer instead; these stay as the backup.

/**
 * `words`: what the mail must mention. `long`: a long mail that mentions one of its words outside of a question, so a writing sample. `first`: only if nothing in this file was said yet.
 * `needs`: what must be true, or must not be with a minus in front: a signal, or one of the facts in engine.ts.
 * `id` is unique across files and saved with the player.
 */
export type Answer = { id: string; file: string; kind: 'words' | 'long' | 'first' | 'default' | 'always'; words: RegExp[]; needs: string[]; signals: string[]; /** Words the player needs, so they have to be in the mail whoever writes it. Addresses always are. */ must: string[]; body: string }

const LONG = 80
/** A greeting longer than this is a question with manners. */
const GREETING = 40

/** Blocks of "# word, other word* ?needed ?-notwanted !signal = words that must be said; more words" and a text. See content/README.md. */
export function parseAnswers(file: string, raw: string): Answer[] {
  const [before, ...blocks] = `\n${raw}`.split('\n# ')
  if (before.trim()) throw new Error(`answers ${file}: text before the first #`)
  const seen = new Set<string>()
  const answers = blocks.map((block, i): Answer => {
    const [full, ...body] = block.split('\n'), [head, needed = ''] = full.split(' = ')
    const must = [...needed.split(';').map((s) => s.trim()).filter(Boolean), ...body.join('\n').match(/[a-z0-9.]+@marlow\.corp/g) ?? []]
    if (must.some((m) => !body.join('\n').includes(m))) throw new Error(`answers ${file}: "${full}" asks for words that are not in it`)
    const [list] = head.split(/[?!]/).map((s) => s.trim())
    const needs = [...head.matchAll(/\?(-?\w+)/g)].map((m) => m[1]), signals = [...head.matchAll(/!(\w+)/g)].map((m) => m[1])
    const kind = /^long(,|$)/.test(list) ? 'long' : list === 'first' || list === 'default' || list === 'always' ? list : 'words'
    // The id is saved with the player, so it must survive new blocks: the first word, or a count for defaults.
    const name = kind === 'default' ? `default${blocks.slice(0, i).filter((b) => b.startsWith('default')).length + 1}` : list.split(',')[0]
    // The same word may be there twice, with different needs.
    const id = `${file}:${kind === 'default' ? name : [name, ...needs].join('?')}`
    if (!list || !body.join('').trim() || seen.has(id)) throw new Error(`answers ${file}: block "${head}" is empty or there twice`)
    seen.add(id)
    const words = kind !== 'words' && kind !== 'long' ? [] : list.split(',').slice(kind === 'long' ? 1 : 0).map((w) =>
      new RegExp(`(?<![\\w'])${w.trim().replace(/[.?+()[\]\\]/g, '\\$&').replace(/\*/g, '\\w*')}(?!\\w)`, 'i'))
    return { id, file, kind, words, needs, signals, must, body: body.join('\n').trim() }
  })
  if (answers.at(-1)?.kind !== 'always') throw new Error(`answers ${file}: must end with "# always"`)
  return answers
}

// The last lines without punctuation: a name, maybe a department.
export const SIGNATURE = /\n\n[A-Z][A-Za-z ]*(\n[A-Z][A-Za-z ]*)?$/

/** One mail out of several answers, signed once. */
export const join = (answers: Answer[]) =>
  answers.map((a, i) => i < answers.length - 1 ? a.body.replace(SIGNATURE, '') : a.body).join('\n\n')

/** Without the file's name, for tests and for telling a greeting. */
export const shortId = (a: Answer) => a.id.slice(a.file.length + 1)

/**
 * Everything is said once. `used` are ids said before; `today` is what was said today; `facts` is what is true now.
 * An empty list is silence. `older` are earlier files of the same person: what they still know, if asked.
 * People ask two things in one mail, so a second topic is answered if it takes up enough of the mail.
 */
export function choose(answers: Answer[], text: string, used: string[], today: string[], facts: string[] = [], older: Answer[] = []): Answer[] {
  const plain = text.replace(/\u2019/g, "'")
  const fits = (a: Answer) => a.needs.every((n) => n.startsWith('-') ? !facts.includes(n.slice(1)) : facts.includes(n))
  const free = [...answers, ...older.filter((a) => a.kind === 'words')].filter((a) => a.kind !== 'always' && !used.includes(a.id) && fits(a))
  if (plain.length >= LONG) {
    const told = plain.replace(/[^.!?\n]+\?/g, ' ')
    const long = free.find((a) => a.kind === 'long' && (!a.words.length || a.words.some((w) => w.test(told))))
    // A sample may have a question in it. Only what is asked counts, and one word isn't enough: a sample is about anything.
    const asked = (plain.match(/[^.!?\n]+\?/g) ?? []).join(' '), also = asked && free.find((a) => a.kind === 'words' && answers.includes(a) && a.words.filter((w) => w.test(asked)).length > 1 && !a.signals.length)
    if (long) return also ? [long, also] : [long]
  }
  const hits = (a: Answer) => a.words.filter((w) => w.test(plain)).length
  const isHello = (a: Answer) => shortId(a).startsWith('hello')
  const about = free.filter((a) => a.kind === 'words' && hits(a) > 0 && !isHello(a)), fresh = about.filter((a) => answers.includes(a))
  // What they say about something today replaces what they said about it before.
  const topics = (fresh.length ? fresh : about).sort((a, b) => hits(b) - hits(a)).slice(0, 2)
  // A word in passing is not a second question.
  if (topics.length) return topics.filter((a) => hits(a) * 2 >= hits(topics[0]))
  const met = answers.some((a) => used.includes(a.id))
  const greeting = plain.length <= GREETING ? free.find((a) => a.kind !== 'long' && hits(a) > 0 && (answers.includes(a) || !facts.includes('met'))) : undefined
  const other = greeting ?? (met ? undefined : free.find((a) => a.kind === 'first'))
    ?? free.find((a) => a.kind === 'default') ?? answers.find((a) => a.kind === 'always' && !today.includes(a.id))
  return other ? [other] : []
}
