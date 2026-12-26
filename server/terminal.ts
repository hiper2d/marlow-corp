// The black screen behind the portal. Invented commands only: nothing here runs anything.

/** `kept` are the people who are gone or replaced: a name as in a file, and how many letters. */
export type Bureau = { employee: string; kept: [string, number][]; /** The player has written back to the first letter. */ answered?: boolean }

/** The word that nobody has written down. The player puts it together from what people say about it, so many spellings count. */
export const isWord = (text: string) => /(?<![a-z])(arse|ass|bum|butt|bottom|backside|behind|rear)[\s-]*basket/i.test(text)

/** What the machine answers to one line. null: the screen closes. */
export function answer({ employee, kept, answered }: Bureau, line: string): string[] | null {
  const [word = '', ...rest] = line.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').trim().split(/ +/)
  const total = kept.reduce((n, [, letters]) => n + letters, 0)
  if (['close', 'exit', 'quit', 'bye'].includes(word)) return null
  if (['list', 'ls', 'dir', 'letters'].includes(word)) return [...kept.map(([name, n]) => `${name.padEnd(12, '.')} ${n}`), `${employee.padEnd(12, '.')} 1, ${answered ? 'not opened yet' : 'not written yet'}`]
  if (word === 'count') return [`${total} letters are kept here.`, answered ? 'They have all been answered. That is new.' : 'They have all been answered, except the first one.']
  if (word === 'key') return ['It is still writing. Come back when it has nothing left to write.']
  if (word === 'open') return rest.length ? ['Not from here.'] : ['It is open.']
  if (['help', 'man'].includes(word) || !word) return ['list, count, close']
  if (['delete', 'del', 'rm', 'erase', 'stop', 'kill', 'format', 'burn'].includes(word)) return ['That has been tried. It was written again by the morning.']
  if (['hello', 'hi', 'marlow', 'who', 'whoami'].includes(word)) return ['Good evening. Please do not write here. This is only where it is kept.']
  if (['read', 'type', 'cat', 'first'].includes(word) || kept.some(([name]) => name.toLowerCase().startsWith(word))) return ['Letters are given out by Records. Ask P. Lund, and ask for exactly what you want.']
  return [`There is no "${word.slice(0, 20)}" here.`]
}
