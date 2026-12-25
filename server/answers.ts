// Scripted answers to a player's mail. Later a model may answer instead; these stay as the backup.

/** `words`: what the mail must mention. `long`: any mail that looks like a writing sample. `first`: only to somebody new. */
export type Answer = { id: string; kind: 'words' | 'long' | 'first' | 'default' | 'always'; words: RegExp[]; signals: string[]; body: string }

const LONG = 80

/** Blocks of "# word, other word* !signal" and a text. See content/README.md. */
export function parseAnswers(file: string, raw: string): Answer[] {
  const [before, ...blocks] = `\n${raw}`.split('\n# ')
  if (before.trim()) throw new Error(`answers ${file}: text before the first #`)
  const seen = new Set<string>()
  const answers = blocks.map((block, i): Answer => {
    const [head, ...body] = block.split('\n')
    const [list, ...signals] = head.split('!').map((s) => s.trim())
    const kind = list === 'long' || list === 'first' || list === 'default' || list === 'always' ? list : 'words'
    // The id is saved with the player, so it must survive new blocks: the first word, or a count for defaults.
    const id = kind === 'default' ? `default${blocks.slice(0, i).filter((b) => b.startsWith('default')).length + 1}` : list.split(',')[0]
    if (!list || !body.join('').trim() || seen.has(id)) throw new Error(`answers ${file}: block "${head}" is empty or there twice`)
    seen.add(id)
    const words = kind !== 'words' ? [] : list.split(',').map((w) =>
      new RegExp(`(?<![\\w'])${w.trim().replace(/[.?+()[\]\\]/g, '\\$&').replace(/\*/g, '\\w*')}(?!\\w)`, 'i'))
    return { id, kind, words, signals, body: body.join('\n').trim() }
  })
  if (answers.at(-1)?.kind !== 'always') throw new Error(`answers ${file}: must end with "# always"`)
  return answers
}

// The last lines without punctuation: a name, maybe a department.
const SIGNATURE = /\n\n[A-Z][A-Za-z ]*(\n[A-Z][A-Za-z ]*)?$/

/** One mail out of several answers, signed once. */
export const join = (answers: Answer[]) =>
  answers.map((a, i) => i < answers.length - 1 ? a.body.replace(SIGNATURE, '') : a.body).join('\n\n')

/**
 * Everything is said once. `used` are ids said before; `today` is what was said today. An empty list is silence.
 * People ask two things in one mail, so a second topic is answered if it takes up enough of the mail.
 */
export function choose(answers: Answer[], text: string, used: string[], today: string[]): Answer[] {
  const plain = text.replace(/\u2019/g, "'")
  const free = answers.filter((a) => a.kind !== 'always' && !used.includes(a.id))
  if (plain.length >= LONG) {
    const long = free.find((a) => a.kind === 'long')
    if (long) return [long]
  }
  const hits = (a: Answer) => a.words.filter((w) => w.test(plain)).length
  const topics = free.filter((a) => hits(a) > 0 && a.id !== 'hello').sort((a, b) => hits(b) - hits(a)).slice(0, 2)
  // A word in passing is not a second question.
  if (topics.length) return topics.filter((a) => hits(a) * 2 >= hits(topics[0]))
  const other = free.find((a) => hits(a) > 0) ?? (used.length ? undefined : free.find((a) => a.kind === 'first'))
    ?? free.find((a) => a.kind === 'default') ?? answers.find((a) => a.kind === 'always' && !today.includes(a.id))
  return other ? [other] : []
}
