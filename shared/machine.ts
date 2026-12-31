// The computer in front of the portal, restarted in terminal mode. It is part of the game: an invented machine with four files, and nothing here runs anything.
export const LINE_MAX = 60

export const HELLO = ['Marlow Computing BIOS 2.10', 'Operator ...... found', '', 'Terminal mode. Type help if you need any.', '']

const FILES = new Map(Object.entries({
  'portal.exe': ['That is not a text.'],
  'pictures.txt': ['One line each. The other three come at night.'],
  'cellar.txt': ['Machines on the list ......... 11', 'Machines in the cellar ....... 12', 'I have counted twice. The twelfth is warm.', 'D.P.'],
  'readme.txt': ['If you are looking for the address, it is not in a file.', 'I would not leave it in a file. Ask somebody.', 'D.P.'],
}))

/** What the browser knows about the way to the machine: enough to recognize it, and nothing one could read by accident. */
export const lockOf = (number: string) => [...`marlow-${number}`].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261).toString(36)

/** Whoever has the number may type it without the name. A wrong one is told so: the right one is a find. */
function call(about: string, lock: string): string[] {
  const number = /^(?:marlow)?[\s-]*(\d{4})$/.exec(about)?.[1]
  return [`Calling ${about.slice(0, 30)} ...`, ...(number && lockOf(number) === lock ? ['It is ringing. The machine is in use.', 'No route. Try again after work.'] : ['There is no machine with that name.'])]
}

/** What the machine says to one line. null: back to the desktop. `lock` belongs to the game on this device. */
export function terminal(line: string, lock = ''): string[] | null {
  const [word = '', ...rest] = line.toLowerCase().trim().split(/\s+/), about = rest.join(' ')
  if (['exit', 'win', 'quit', 'close', 'desktop', 'portal', 'portal.exe'].includes(word)) return null
  if (['help', '?', 'man', ''].includes(word)) return ['connect   to another machine', 'dir       what is here', 'type      read a file', 'win       back to the desktop']
  if (['dir', 'ls', 'list'].includes(word)) return [...FILES.keys(), `${FILES.size} files, and one that is in use.`]
  if (['type', 'cat', 'read', 'open', 'more'].includes(word)) return !about ? ['Which file?'] : FILES.get(about) ?? FILES.get(`${about}.txt`) ?? ['There is no such file. There was one.']
  if (word === 'connect') return about ? call(about, lock) : ['Connect to what?']
  if (['del', 'delete', 'rm', 'erase', 'format', 'deltree'].includes(word)) return ['Not from here.']
  if (['hello', 'hi', 'who', 'whoami'].includes(word)) return ['Operator ...... found']
  return ['Bad command or file name']
}
