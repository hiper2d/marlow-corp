// The state machine. The story is data (story.ts); this file only knows how to run it.
import type { Action, View } from '../shared/types.ts'
import type { Content } from './content.ts'

export type Condition =
  | { read: string } // a mail from content/mails, by file name
  | { setDone: string }
  /** Raised by a character's reply. Never the only way out of a state. */
  | { signal: string }
  | { all: Condition[] }

export type Effect =
  | { mail: string }
  | { assign: string } // a set, by id
  /** Something the company minds. Counts as a bad day in tonight's review. */
  | { report: true }
  | { end: Ending }

export type Ending = 'fired' | 'promoted' | 'stopped'

export type State = {
  day: number
  enter?: Effect[]
  /** The first one whose condition holds is taken. */
  next?: { when: Condition; to: string }[]
  /** Any one of these lets the player end the day. An empty list means nothing does: the state must lead on. */
  clockOut: Condition[]
  /** What the portal says until then. */
  blocked: string
}

export type Story = Content & {
  /** Day number to the state it starts in. */
  days: Record<number, string>
  states: Record<string, State>
  /** Mails for the first and second notice. The third notice is being fired. */
  notices: [string, string]
  rules: {
    right: number
    wrong: number
    /** A night with a quality score below this brings a notice. */
    noticeBelow: number
    /** MARLOW knows the player well enough to do without the staff. */
    promotedAt: number
  }
}

export type SavedMail = { id: string; text: string; read: boolean }
export type Pick = { day: number; set: string; picture: string; description: string }

/** Everything that happened to one player so far. A checkpoint is a copy of this. */
export type Run = {
  day: number
  state: string
  clockedOut: boolean
  ending: Ending | null
  mail: SavedMail[]
  set: string | null
  picks: Pick[]
  signals: string[]
  addresses: string[]
  quality: number
  /** How well MARLOW knows the player. Never leaves the server. */
  closeness: number
  notices: number
  reported: boolean
}

/** `mornings[n]` is the run as day n + 1 began. */
export type Progress = { run: Run; mornings: Run[] }

const ADDRESS = /[a-z.]+@marlow\.corp/g

export function createEngine(story: Story) {
  const stateOf = (run: Run): State => {
    const state = story.states[run.state]
    if (!state) throw new Error(`no state ${run.state}`)
    return state
  }
  const picksIn = (run: Run, set: string) => run.picks.filter((p) => p.set === set).length

  function holds(run: Run, c: Condition): boolean {
    if ('read' in c) return run.mail.some((m) => m.text === c.read && m.read)
    if ('setDone' in c) return picksIn(run, c.setDone) >= story.sets[c.setDone].tasks.length
    if ('signal' in c) return run.signals.includes(c.signal)
    return c.all.every((x) => holds(run, x))
  }

  function deliver(run: Run, text: string) {
    // The file name would give things away, so the client sees a number.
    run.mail.push({ id: `m${run.mail.length + 1}`, text, read: false })
  }

  function enter(run: Run, id: string) {
    run.state = id
    for (const e of stateOf(run).enter ?? []) {
      if ('mail' in e) deliver(run, e.mail)
      else if ('assign' in e) run.set = e.assign
      else if ('report' in e) run.reported = true
      else run.ending = e.end
    }
  }

  function settle(run: Run) {
    for (let i = 0; i < 20 && !run.ending; i++) {
      const next = stateOf(run).next?.find((n) => holds(run, n.when))
      if (!next) return
      enter(run, next.to)
    }
    if (!run.ending) throw new Error(`going in circles at ${run.state}`)
  }

  const canClockOut = (run: Run) => stateOf(run).clockOut.some((c) => holds(run, c))

  function currentTask(run: Run) {
    if (!run.set) return null
    const { tasks } = story.sets[run.set]
    const done = picksIn(run, run.set)
    return done < tasks.length ? { task: tasks[done], done, total: tasks.length } : null
  }

  function beginDay(p: Progress, day: number) {
    const { run } = p
    Object.assign(run, { day, clockedOut: false, reported: false, set: null })
    enter(run, story.days[day])
    settle(run)
    p.mornings = [...p.mornings.slice(0, day - 1), structuredClone(run)]
  }

  /** Between two days: one bad day is one notice, never more, so nobody is fired by surprise. */
  function night(p: Progress) {
    const { run } = p
    const next = run.day + 1
    if (!story.days[next]) { run.clockedOut = false; return } // the story isn't written further yet
    let notice: string | null = null
    if (run.reported || run.quality < story.rules.noticeBelow) {
      run.notices++
      if (run.notices > story.notices.length) { run.ending = 'fired'; return }
      notice = story.notices[run.notices - 1]
    }
    if (run.closeness >= story.rules.promotedAt) { run.ending = 'promoted'; return }
    if (notice) deliver(run, notice)
    beginDay(p, next)
  }

  function start(): Progress {
    const run: Run = {
      day: 1, state: '', clockedOut: false, ending: null, mail: [], set: null, picks: [], signals: [],
      addresses: [], quality: 100, closeness: 0, notices: 0, reported: false,
    }
    const p: Progress = { run, mornings: [] }
    beginDay(p, 1)
    return p
  }

  /** Changes `p`. An action that makes no sense right now does nothing, so a retry is harmless. */
  function act(p: Progress, a: Action): void {
    if (a.type === 'goBack') {
      const morning = p.mornings[a.day - 1]
      if (!morning) return
      p.run = structuredClone(morning)
      p.mornings = p.mornings.slice(0, a.day)
      return
    }
    const { run } = p
    if (run.ending) return
    if (a.type === 'clockIn') {
      if (run.clockedOut) night(p)
      return
    }
    if (run.clockedOut) return

    if (a.type === 'readMail') {
      const mail = run.mail.find((m) => m.id === a.id)
      if (!mail || mail.read) return
      mail.read = true
      const { from, body } = story.mails[mail.text]
      remember(run, [story.people[from].address, ...(body.match(ADDRESS) ?? [])])
    } else if (a.type === 'pick') {
      const current = currentTask(run)
      if (!current || current.task.picture !== a.picture || !Object.hasOwn(current.task.descriptions, a.description)) return
      run.picks.push({ day: run.day, set: run.set!, picture: a.picture, description: a.description })
      const right = current.task.right.includes(a.description)
      if (right) run.closeness++
      run.quality = Math.max(0, Math.min(100, run.quality + (right ? story.rules.right : story.rules.wrong)))
    } else if (a.type === 'clockOut') {
      if (canClockOut(run)) run.clockedOut = true
      return
    }
    settle(run)
  }

  /** For the characters: their replies raise signals, the story decides what those mean. */
  function signal(p: Progress, name: string): void {
    if (p.run.ending || p.run.clockedOut || p.run.signals.includes(name)) return
    p.run.signals.push(name)
    settle(p.run)
  }

  /** Built field by field: nothing reaches the client unless it is named here. */
  function view(employee: string, p: Progress): View {
    const { run } = p
    const current = currentTask(run)
    return {
      employee,
      day: run.day,
      clockedOut: run.clockedOut,
      ending: run.ending,
      quality: run.quality,
      mornings: p.mornings.map((m) => m.day),
      clockOutBlocked: canClockOut(run) ? null : stateOf(run).blocked,
      mail: run.mail.map(({ id, text, read }) => {
        const { from, subject, body } = story.mails[text]
        return { id, from: story.people[from].name, address: story.people[from].address, subject, body, read }
      }),
      task: current && {
        type: 'picture',
        done: current.done,
        total: current.total,
        picture: current.task.picture,
        alt: story.pictures[current.task.picture],
        options: Object.entries(current.task.descriptions).map(([id, text]) => ({ id, text })),
      },
    }
  }

  return { start, act, signal, view }
}
export type Engine = ReturnType<typeof createEngine>

function remember(run: Run, addresses: string[]) {
  run.addresses = [...new Set([...run.addresses, ...addresses])]
}
