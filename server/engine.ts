// The state machine. The story is data (story.ts); this file only knows how to run it.
import { DOMAIN, MAIL_LIMITS, type Action, type Mail, type View } from '../shared/types.ts'
import { choose, join } from './answers.ts'
import { bounce, MAILER } from './bounce.ts'
import type { Content } from './content.ts'

export type Condition =
  | { read: string } // a mail from content/mails, by file name
  | { setDone: string } // the survey included, if the set has one
  /** Raised by a character's reply. Never the only way out of a state. */
  | { signal: string }
  | { all: Condition[] }

export type Effect =
  | { mail: string }
  | { assign: string } // a set, by id
  | { train: string } // a training, by id. It has to be done before the set.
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
  /** Who answers mail, by day: person to a file in content/answers. It holds until a later day names another. The rest stay silent. */
  voices: Record<number, Record<string, string>>
  rules: {
    right: number
    wrong: number
    /** How much a mail teaches MARLOW. */
    mail: number
    /** A night with a quality score below this brings a notice. */
    noticeBelow: number
    /** MARLOW knows the player well enough to do without the staff. */
    promotedAt: number
  }
}

/** A text from content/mails, an answer to the sent mail `re`, or the bounce of a sent mail. */
export type SavedMail = { id: string; read: boolean } & SavedText
/** `said` are the ids of the scripted answers in `file`. */
type SavedText = { text: string } | { from: string; re: string; body: string; file: string; said: string[] } | { bounce: string }
export type SavedSent = { id: string; key: string; day: number; to: string; subject: string; body: string }
export type Pick = { day: number; set: string; picture: string; description: string }

/** Everything that happened to one player so far. A checkpoint is a copy of this. */
export type Run = {
  day: number
  state: string
  clockedOut: boolean
  ending: Ending | null
  mail: SavedMail[]
  sent: SavedSent[]
  set: string | null
  picks: Pick[]
  /** The training that is open now. `right`: questions answered so far. */
  training: { id: string; right: number; missed: boolean } | null
  /** The answers given, by set. */
  surveys: Record<string, string[]>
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

  const labeled = (run: Run, set: string) => picksIn(run, set) >= story.sets[set].tasks.length
  /** The survey of today's set, once its pictures are done. */
  const surveyOf = (run: Run) => run.set && labeled(run, run.set) ? story.surveys[run.set] : undefined

  function holds(run: Run, c: Condition): boolean {
    if ('read' in c) return run.mail.some((m) => 'text' in m && m.text === c.read && m.read)
    if ('setDone' in c) return labeled(run, c.setDone) && (!story.surveys[c.setDone] || !!run.surveys[c.setDone])
    if ('signal' in c) return run.signals.includes(c.signal)
    return c.all.every((x) => holds(run, x))
  }

  function deliver(run: Run, mail: SavedText) {
    // The file name would give things away, so the client sees a number.
    run.mail.push({ id: `m${run.mail.length + 1}`, read: false, ...mail })
  }

  function letter(run: Run, employee: string, m: SavedMail): Mail {
    const sent = (id: string) => run.sent.find((s) => s.id === id)!
    if ('bounce' in m) {
      const { to, day } = sent(m.bounce)
      return { id: m.id, read: m.read, from: MAILER.name, address: MAILER.address, answers: sent(m.bounce).body, ...bounce(employee + DOMAIN, to, day) }
    }
    const { from, subject, body } = 'text' in m ? story.mails[m.text] : { from: m.from, body: m.body, subject: reply(sent(m.re).subject) }
    const { name, address } = story.people[from]
    return { id: m.id, read: m.read, from: name, address, subject, body, ...('re' in m && { answers: sent(m.re).body }) }
  }

  const sentToday = (run: Run) => run.sent.filter((s) => s.day === run.day)

  function send(run: Run, a: Extract<Action, { type: 'sendMail' }>) {
    if (run.sent.some((s) => s.key === a.key) || sentToday(run).length >= MAIL_LIMITS.perDay) return
    const to = a.to + DOMAIN, id = `s${run.sent.length + 1}`
    run.sent.push({ id, key: a.key, day: run.day, to, subject: a.subject, body: a.body })
    run.closeness += story.rules.mail
    const person = Object.keys(story.people).find((p) => story.people[p].address === to)
    if (!person) return deliver(run, { bounce: id })
    remember(run, [to])
    answer(run, person, run.sent.at(-1)!)
  }

  function answer(run: Run, person: string, sent: SavedSent) {
    const day = Object.keys(story.voices).map(Number).filter((d) => d <= run.day && story.voices[d][person]).at(-1)
    if (day === undefined) return
    const file = story.voices[day][person], today = sentToday(run).map((s) => s.id)
    const said = run.mail.flatMap((m) => 'said' in m && m.file === file ? m.said.map((id) => ({ id, today: today.includes(m.re) })) : [])
    // The subject of a reply is somebody else's words.
    const text = /^re:/i.test(sent.subject) ? sent.body : `${sent.subject}\n${sent.body}`
    // A block that only tells the story what it already knows is over too: one writing sample is enough.
    const over = story.answers[file].filter((a) => a.signals.length > 0 && a.signals.every((s) => run.signals.includes(s)))
    const found = choose(story.answers[file], text, [...said, ...over].map((s) => s.id), said.filter((s) => s.today).map((s) => s.id))
    if (!found.length) return
    deliver(run, { from: person, re: sent.id, body: join(found), file, said: found.map((a) => a.id) })
    run.signals = [...new Set([...run.signals, ...found.flatMap((a) => a.signals)])]
  }

  function enter(run: Run, id: string) {
    run.state = id
    for (const e of stateOf(run).enter ?? []) {
      if ('mail' in e) deliver(run, { text: e.mail })
      else if ('assign' in e) run.set = e.assign
      else if ('train' in e) run.training = { id: e.train, right: 0, missed: false }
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
    if (!run.set || run.training) return null
    const { tasks } = story.sets[run.set]
    const done = picksIn(run, run.set)
    return done < tasks.length ? { task: tasks[done], done, total: tasks.length } : null
  }

  function beginDay(p: Progress, day: number) {
    const { run } = p
    Object.assign(run, { day, clockedOut: false, reported: false, set: null, training: null })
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
    if (notice) deliver(run, { text: notice })
    beginDay(p, next)
  }

  function start(): Progress {
    const run: Run = {
      day: 1, state: '', clockedOut: false, ending: null, mail: [], sent: [], set: null, picks: [], training: null, surveys: {}, signals: [],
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
      // A bounce names an address that doesn't work, so it teaches none.
      if (!('bounce' in mail)) {
        const { from, body } = 'text' in mail ? story.mails[mail.text] : mail
        remember(run, [story.people[from].address, ...(body.match(ADDRESS) ?? [])])
      }
    } else if (a.type === 'sendMail') {
      send(run, a)
    } else if (a.type === 'pick') {
      const current = currentTask(run)
      if (!current || current.task.picture !== a.picture || !Object.hasOwn(current.task.descriptions, a.description)) return
      run.picks.push({ day: run.day, set: run.set!, picture: a.picture, description: a.description })
      const right = current.task.right.includes(a.description)
      if (right) run.closeness++
      run.quality = Math.max(0, Math.min(100, run.quality + (right ? story.rules.right : story.rules.wrong)))
    } else if (a.type === 'train') {
      if (!run.training || a.number !== run.training.right + 1) return
      const { questions } = story.trainings[run.training.id], q = questions[run.training.right]
      if (!Object.hasOwn(q.options, a.option)) return
      const right = a.option === q.right
      if (right) run.training.right++
      run.training.missed = !right
      if (run.training.right === questions.length) run.training = null
    } else if (a.type === 'survey') {
      const survey = surveyOf(run)
      if (!survey || run.surveys[run.set!] || a.answers.length !== survey.questions.length) return
      if (!survey.questions.every((q, i) => Object.hasOwn(q.options, a.answers[i]))) return
      run.surveys[run.set!] = a.answers
      remember(run, survey.feedback.flatMap((f) => f.from ? [story.people[f.from].address] : []))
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

  function training(run: Run): View['training'] {
    if (!run.training) return null
    const { title, slides, questions } = story.trainings[run.training.id], q = questions[run.training.right]
    return {
      title, slides, number: run.training.right + 1, total: questions.length, question: q.text,
      options: Object.entries(q.options).map(([id, text]) => ({ id, text })), hint: run.training.missed ? q.hint : null,
    }
  }

  /** Built field by field: nothing reaches the client unless it is named here. */
  function view(employee: string, p: Progress): View {
    const { run } = p
    const current = currentTask(run), survey = surveyOf(run), asked = survey && !run.surveys[run.set!]
    return {
      employee,
      day: run.day,
      clockedOut: run.clockedOut,
      nextDay: story.days[run.day + 1] !== undefined,
      ending: run.ending,
      quality: run.quality,
      mornings: p.mornings.map((m) => m.day),
      clockOutBlocked: canClockOut(run) ? null : stateOf(run).blocked,
      mail: run.mail.map((m) => letter(run, employee, m)),
      sent: run.sent.map(({ id, to, subject, body }) => ({ id, to, subject, body })),
      addresses: run.addresses,
      mailsLeft: MAIL_LIMITS.perDay - sentToday(run).length,
      training: training(run),
      survey: asked ? survey.questions.map(({ id, text, options }) => ({ id, text, options: Object.entries(options).map(([id, text]) => ({ id, text })) })) : null,
      feedback: survey && !asked ? survey.feedback.map(({ from, text }) => {
        const person = from ? story.people[from] : null
        return { from: person?.name ?? null, address: person?.address ?? null, text }
      }) : null,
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

const reply = (subject: string) => /^re:/i.test(subject) ? subject : `Re: ${subject}`

function remember(run: Run, addresses: string[]) {
  run.addresses = [...new Set([...run.addresses, ...addresses])]
}
