import { mkdir, open, readFile, rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { Counter } from './counter.ts'
import type { Progress } from './engine.ts'
import type { Run } from './types.ts'

/** Raise it when the save's shape changes, and teach parseSave the step from the version before. */
export const SAVE_VERSION = 7

export type Save = {
  version: number
  employee: string
  password: string
  tokens: string[]
  progress: Progress
  /** What this game has already been counted for, see numbers.ts. */
  counted?: string[]
}

type OldRun = { set?: string | null; mail: { file?: string; said?: string[] }[] }

/** Every morning holds all the mails before it, so they would be stored once for each day. A morning only says how many of them are the same as in the game as it is now, and keeps the rest. */
const LISTS = ['mail', 'sent'] as const
type Packed = { same: number; rest: unknown[] }

function pack(morning: Run, now: Run): object {
  return { ...morning, ...Object.fromEntries(LISTS.map((k) => {
    const mine = morning[k], all: unknown[] = now[k], other = mine.findIndex((x, i) => JSON.stringify(x) !== JSON.stringify(all[i])), same = other < 0 ? mine.length : other
    return [k, { same, rest: mine.slice(same) } satisfies Packed]
  })) }
}
function unpack(morning: Run, now: Run, k: typeof LISTS[number]) {
  const { same, rest } = morning[k] as unknown as Packed
  Object.assign(morning, { [k]: [...structuredClone(now[k].slice(0, same)), ...rest] })
}

/** The text that is stored. Only parseSave can read it. */
export function writeSave(save: Save): string {
  const { progress } = save
  return JSON.stringify({ ...save, progress: { ...progress, mornings: progress.mornings.map((m) => pack(m, progress.run)) } })
}

/** Reads a stored save. Older ones are brought up to date here; one that can't be is null. */
export function parseSave(text: string): Save | null {
  const save = JSON.parse(text) as Save
  if (save.version === 1) { // before players could write mails, and before surveys and trainings
    for (const run of [save.progress.run, ...save.progress.mornings]) Object.assign(run, { sent: [], surveys: {}, training: null })
    save.version = 2
  }
  if (save.version === 2) { // before a day could have several sets
    for (const run of [save.progress.run, ...save.progress.mornings] as unknown as OldRun[]) {
      Object.assign(run, { sets: run.set ? [run.set] : [], floors: {}, endings: {}, choices: {}, calls: {} })
      delete run.set
      for (const m of run.mail) if (m.said) { m.said = m.said.map((id) => `${m.file}:${id}`); delete m.file }
    }
    save.progress.draw = {}
    save.version = 3
  }
  if (save.version === 3) { // before answers took a while, before the assistant, and before games were different
    for (const run of [save.progress.run, ...save.progress.mornings]) Object.assign(run, { waiting: [], steps: 0, heard: [], seed: 0 })
    save.version = 4
  }
  if (save.version === 4) { // before people had moods. What they were asked for on earlier days was something else, so it doesn't count
    for (const run of [save.progress.run, ...save.progress.mornings]) {
      const before = run.sent.some((s) => s.day === run.day) ? run.day : run.day - 1
      Object.assign(run, { verdicts: Object.fromEntries(['wendy1', 'wendy2', 'wendy3', 'helpdesk2'].filter((id) => Number(id.at(-1)) <= before).map((id) => [id, { answer: 'before', sent: '', times: 1 }])) })
      const now: Record<string, string> = { forms: 'askchildhood', ticketdinner: 'ticketdone', ticketnone: 'ticketdone' }
      for (const m of run.mail) if ('text' in m) m.text = now[m.text] ?? m.text
    }
    save.version = 5
  }
  if (save.version === 5) { // before every mail counted. Only the last verdict on each request was kept, and how often in a row it came
    for (const run of [save.progress.run, ...save.progress.mornings]) {
      const old = Object.entries(run.verdicts as unknown as Record<string, { answer: string; sent: string; times: number }>)
      run.verdicts = old.flatMap(([request, { answer, sent, times }]) => Array.from({ length: times }, () => ({ request, answer, sent, day: run.sent.find((s) => s.id === sent)?.day ?? Number(request.at(-1)) })))
      if (run.signals.includes('passedOn')) run.verdicts.push({ request: 'passedOn', answer: '', sent: '', day: run.verdicts.findLast((v) => v.request === 'helpdesk2')?.day ?? 2 })
    }
    save.version = 6
  }
  if (save.version === 6) save.version = 7 // before the mornings were packed
  else if (save.version === SAVE_VERSION) for (const m of save.progress.mornings) for (const k of LISTS) unpack(m, save.progress.run, k)
  return save.version === SAVE_VERSION ? save : null
}

export interface Store {
  /** False if that employee number is taken. */
  create(save: Save): Promise<boolean>
  read(employee: string): Promise<Save | null>
  /** Reads, lets `change` edit the save, writes it. `change` may run again on a newer save. Keep model calls out of it. */
  update<T>(employee: string, change: (save: Save) => T): Promise<T | null>
  /** How often this key was counted, this time included. It is forgotten after `seconds`. `by` counts more than one at once, also less than none. */
  count(key: string, seconds: number, by?: number): Promise<number>
  /** One more for each of these names on this date. Kept for `KEEP_NUMBERS` days. */
  tally(date: string, names: string[]): Promise<void>
  tallies(date: string): Promise<Record<string, number>>
}
export const KEEP_NUMBERS = 400

/** One JSON file per employee. */
export class FileStore implements Store {
  private readonly dir: string
  private readonly queue = new Map<string, Promise<unknown>>()
  private readonly counter = new Counter()
  /** Only in memory: on a computer at home there is nobody to count. */
  private readonly numbers: Record<string, Record<string, number>> = {}

  constructor(dir: string) { this.dir = dir }

  async count(key: string, seconds: number, by = 1) { return this.counter.count(key, seconds, by) }

  async tally(date: string, names: string[]) { const all = this.numbers[date] ??= {}; for (const n of names) all[n] = (all[n] ?? 0) + 1 }
  async tallies(date: string) { return { ...this.numbers[date] } }

  /** The number comes from the player, so nothing but six digits may become a path. */
  private path(employee: string): string | null {
    return /^\d{6}$/.test(employee) ? join(this.dir, `${employee}.json`) : null
  }

  async create(save: Save): Promise<boolean> {
    const path = this.path(save.employee)
    if (!path) throw new Error('an employee number has six digits')
    await mkdir(this.dir, { recursive: true })
    try {
      const file = await open(path, 'wx')
      await file.writeFile(writeSave(save))
      await file.close()
      return true
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'EEXIST') return false
      throw e
    }
  }

  async read(employee: string): Promise<Save | null> {
    const path = this.path(employee)
    if (!path) return null
    try {
      return parseSave(await readFile(path, 'utf8'))
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null
      throw e
    }
  }

  update<T>(employee: string, change: (save: Save) => T): Promise<T | null> {
    const work = async () => {
      const save = await this.read(employee)
      if (!save) return null
      const result = change(save)
      // Written beside the save and moved over it, so a crash can't leave half a file.
      const path = this.path(employee)!
      await writeFile(`${path}.tmp`, writeSave(save))
      await rename(`${path}.tmp`, path)
      return result
    }
    const turn = (this.queue.get(employee) ?? Promise.resolve()).then(work, work)
    const settled = turn.catch(() => {}).then(() => {
      if (this.queue.get(employee) === settled) this.queue.delete(employee)
    })
    this.queue.set(employee, settled)
    return turn
  }
}
