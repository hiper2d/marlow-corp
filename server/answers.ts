// Scripted answers to a player's mail. Later a model may answer instead; these stay as the backup.

/** `words`: what the mail must mention. `long`: any mail that looks like a writing sample. */
export type Answer = { id: string; kind: 'words' | 'long' | 'default' | 'always'; words: RegExp[]; signals: string[]; body: string }

const LONG = 80

/** Blocks of "# word, other word* !signal" and a text. See content/README.md. */
export function parseAnswers(file: string, raw: string): Answer[] {
  const [before, ...blocks] = `\n${raw}`.split('\n# ')
  if (before.trim()) throw new Error(`answers ${file}: text before the first #`)
  const seen = new Set<string>()
  const answers = blocks.map((block, i): Answer => {
    const [head, ...body] = block.split('\n')
    const [list, ...signals] = head.split('!').map((s) => s.trim())
    const kind = list === 'long' || list === 'default' || list === 'always' ? list : 'words'
    // The id is saved with the player, so it must survive new blocks: the first word, or a count for defaults.
    const id = kind === 'default' ? `default${blocks.slice(0, i).filter((b) => b.startsWith('default')).length + 1}` : list.split(',')[0]
    if (!list || !body.join('').trim() || seen.has(id)) throw new Error(`answers ${file}: block "${head}" is empty or there twice`)
    seen.add(id)
    const words = kind !== 'words' ? [] : list.split(',').map((w) =>
      new RegExp(`(?<![\\w'])${w.trim().replace(/[.?+()[\]\\]/g, '\\$&').replace(/\*/g, '\\w*')}(?![\\w'])`, 'i'))
    return { id, kind, words, signals, body: body.join('\n').trim() }
  })
  if (answers.at(-1)?.kind !== 'always') throw new Error(`answers ${file}: must end with "# always"`)
  return answers
}

/** Everything is said once. `used` are ids said before; `today` is what was said today. Null is silence. */
export function choose(answers: Answer[], text: string, used: string[], today: string[]): Answer | null {
  const plain = text.replace(/\u2019/g, "'")
  const free = answers.filter((a) => a.kind !== 'always' && !used.includes(a.id))
  if (plain.length >= LONG) {
    const long = free.find((a) => a.kind === 'long')
    if (long) return long
  }
  let best: Answer | null = null, most = 0
  for (const a of free) {
    const n = a.words.filter((w) => w.test(plain)).length
    if (n > most) { best = a; most = n }
  }
  return best ?? free.find((a) => a.kind === 'default') ?? answers.find((a) => a.kind === 'always' && !today.includes(a.id)) ?? null
}
