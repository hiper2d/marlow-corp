// What the player sees of a game: their mail with its badges, the tasks of today, and everything else on the page. Changes nothing.
import { DOMAIN, type Mail, type SentMail, type View, type Work } from '../shared/types.ts'
import { lockOf } from '../shared/machine.ts'
import { bounce, MAILER } from './bounce.ts'
import type { createHelper } from './helper.ts'
import type { createMoods } from './moods.ts'
import type { createRemarks } from './remarks.ts'
import { shuffled } from './tasks/draw.ts'
import type { createTasks } from './tasks/index.ts'
import type { Condition, Progress, Run, SavedMail, SavedSent, State, Story, Waiting } from './types.ts'

type Needs = {
  holds: (run: Run, c: Condition) => boolean
  stateOf: (run: Run) => State
  finished: (run: Run, id: string) => boolean
  canClockOut: (run: Run) => boolean
  isGone: (run: Run, person: string) => boolean
  /** The day somebody else took over the address. */
  replacedOn: (run: Run, person: string) => number | undefined
  /** The trainings that everybody has got by now. */
  given: (run: Run) => string[]
  /** The files somebody speaks from today. None: they don't answer. */
  voices: (run: Run, person: string) => string[]
  /** Puts the player's own words, and the command, into a mail. */
  fill: (run: Run, body: string) => string
  commandOf: (seed: number) => string
  helper: ReturnType<typeof createHelper>['helper']
  remarks: ReturnType<typeof createRemarks>
  /** How far an answer is, from 0 to 1. */
  progress: (run: Run, w: Waiting) => number
  /** Whether that person had anything to answer with on that day. */
  answersOn: (day: number, person: string) => boolean
  /** Milliseconds until an answer may be there. */
  due: (w: Waiting) => number
  /** Whether a model may be asked for it now. */
  open: (w: Waiting) => boolean
  mailsLeft: (run: Run) => number
  hold: number
}

export function createView(story: Story, { moodAt, slipping }: ReturnType<typeof createMoods>, tasks: ReturnType<typeof createTasks>, { holds, stateOf, finished, canClockOut, isGone, replacedOn, given, voices, fill, commandOf, helper, remarks, progress, answersOn, due, open, mailsLeft, hold }: Needs) {
  const { labeled } = tasks, isReplaced = (run: Run, person: string) => replacedOn(run, person) !== undefined

  /** A label of today will cost this person tomorrow. */
  const leaving = (run: Run, person: string) => !run.taken?.[person] && !run.back?.[person] && !!story.states[story.days[run.day + 1]]?.enter?.some((e) => 'take' in e && e.take === person && (!e.when || holds(run, e.when)))

  /** The photo is of whoever wrote that mail. Whoever has taken over always looks happiest, and on the day before one can see that somebody is afraid. */
  function badgeOf(run: Run, person: string, id: string, day = run.day): Mail['badge'] {
    const back = run.back?.[person], since = back?.since ?? replacedOn(run, person), other = since !== undefined && day >= since && !(back && Number(id.slice(1)) > back.mails), afraid = since === undefined ? day === run.day && (slipping(run, person) || leaving(run, person)) : day === since - 1
    const key = other ? `${person}-new` : afraid && story.badges?.[`${person}-scared`] ? `${person}-scared` : person, found = story.badges?.[key], alt = story.badgeTexts?.[key]
    // Drawn by the first set of photos, so that whoever takes over has the same face.
    const photo = Array.isArray(found) ? shuffled(`${run.seed}${person}`, found.map((x, i): [string, string] => [[story.badges![person]].flat()[i] ?? x, x]))[0][1] : found
    if (!photo) return undefined
    return { photo, ...(alt && { alt }), ...(other ? { mood: 4 } : (since === undefined || back) && story.moods?.[person] && { mood: moodAt(run, person) }) }
  }

  function letter(run: Run, employee: string, m: SavedMail): Mail {
    const sent = (id: string) => run.sent.find((s) => s.id === id)!
    if ('bounce' in m) {
      const { to, day } = sent(m.bounce)
      return { id: m.id, read: m.read, from: MAILER.name, address: MAILER.address, answers: sent(m.bounce).body, ...bounce(employee + DOMAIN, to, day) }
    }
    const { from, subject, body } = 'text' in m ? { ...story.mails[m.text], body: fill(run, story.mails[m.text].body) } : { from: m.from, body: m.body, subject: reply(sent(m.re).subject) }
    const { name, address } = isGone(run, from) ? { name: 'Nobody', address: 'no address' } : story.people[from]
    const badge = isGone(run, from) ? undefined : badgeOf(run, from, m.id, 'text' in m && story.lastWords?.includes(m.text) ? (m.day ?? run.day) - 1 : m.day)
    return { id: m.id, read: m.read, from: name, address, subject, body, ...(badge && { badge }), ...('re' in m && { answers: sent(m.re).body }) }
  }

  function sentState(run: Run, s: SavedSent): SentMail['state'] {
    if (run.mail.some((m) => 'bounce' in m && m.bounce === s.id)) return 'Not delivered'
    if (run.mail.some((m) => 're' in m && m.re === s.id)) return 'Answered'
    const waiting = run.waiting.find((w) => w.mail.re === s.id), person = Object.keys(story.people).find((p) => story.people[p].address === s.to)!
    if (waiting && hold && waiting.held !== undefined) return waiting.pauses ? 'Not opened yet' : 'Opened'
    // Somebody who answers mail but has nothing to say has still opened it.
    return (waiting ? progress(run, waiting) >= 0.5 : answersOn(s.day, person)) ? 'Opened' : 'Delivered'
  }

  function training(run: Run): View['training'] {
    if (!run.training) return null
    const { title, slides, questions } = story.trainings[run.training.id], q = questions[run.training.right]
    return {
      title, slides, number: run.training.right + 1, total: questions.length, question: q.text,
      options: Object.entries(q.options).map(([id, text]) => ({ id, text })), hint: run.training.missed ? q.hint : null,
    }
  }

  function courses(run: Run): View['courses'] {
    return [...given(run), ...run.trained ?? []].filter((id) => id !== run.training?.id).map((id) => ({ title: story.trainings[id].title, slides: story.trainings[id].slides }))
  }

  function work(run: Run, employee: string): Work[] {
    return run.sets.map((id, i): Work => {
      const survey = labeled(run, id) ? story.surveys[id] : undefined, asked = survey && !run.surveys[id]
      return {
        number: i + 1, finished: finished(run, id), ...tasks.show(run, id, employee),
        survey: asked ? survey.questions.map(({ id, text, options }) => ({ id, text, options: Object.entries(options).map(([id, text]) => ({ id, text })) })) : null,
        feedback: survey && !asked ? survey.feedback.map(({ from, text, taken }) => {
          const person = from ? story.people[from] : null
          return { from: person?.name ?? null, address: person?.address ?? null, text: taken && isReplaced(run, taken.person) ? taken.text : text }
        }) : null,
      }
    })
  }

  function closing(run: Run): View['closing'] {
    const last = run.clockedOut && story.closing?.[run.day]?.find((x) => !x.when || holds(run, x.when))
    return last ? { photo: last.photo, alt: last.alt, text: last.text } : null
  }

  /** Nobody has to find these. Only once they would answer: in the first version the Helpdesk is silent on day 1. */
  const offices = (run: Run) => (story.offices ?? []).filter((x) => voices(run, x).length).map((x) => story.people[x].address)

  /** The mails that a condition wants read and that lie unread in the inbox. */
  const unread = (run: Run, c: Condition): SavedMail[] => 'all' in c ? c.all.flatMap((x) => unread(run, x)) : 'any' in c ? c.any.flatMap((x) => unread(run, x))
    : 'read' in c ? run.mail.filter((m) => 'text' in m && m.text === c.read && !m.read) : []

  /** Why one can't go home yet. Once the work is done it says which mail, or that it is the training. */
  function missing(run: Run): string {
    const { clockOut, blocked } = stateOf(run)
    if (clockOut.some((c) => holds(run, c))) return 'Your training is not finished.'
    const mails = [...new Set(clockOut.flatMap((c) => unread(run, c)))]
    if (!mails.length || !run.sets.every((id) => finished(run, id))) return blocked
    const { from, subject } = letter(run, '', mails[0]), more = mails.length - 1
    return `You have unread mail: "${subject}" from ${from}${more ? `, and ${more} more` : ''}.`
  }

  /** Built field by field: nothing reaches the client unless it is named here. */
  function view(employee: string, p: Progress): View {
    const { run } = p
    return {
      employee,
      day: run.day,
      clockedOut: run.clockedOut,
      goodbye: run.clockedOut ? story.goodbyes[run.day] ?? '' : '',
      closing: closing(run),
      ...(story.edition && { terminal: lockOf(commandOf(run.seed).slice(-4)) }),
      nextDay: story.days[run.day + 1] !== undefined,
      ending: run.ending,
      easy: run.ending === 'promoted' ? (story.easy ?? []).map(([picture, text]) => ({ picture, alt: story.pictures[picture], text })) : [],
      quality: run.quality,
      mornings: p.mornings.map((m) => m.day),
      clockOutBlocked: canClockOut(run) ? null : missing(run),
      mail: run.mail.map((m) => ({ ...letter(run, employee, m), day: m.day })),
      sent: run.sent.map((s) => ({ id: s.id, to: s.to, subject: s.subject, body: s.body, state: sentState(run, s) })),
      nextMail: run.waiting.length ? Math.max(0, Math.ceil(Math.min(...run.waiting.map(due)) / 1000)) : null,
      writing: hold > 0 && run.waiting.some(open),
      late: hold ? run.waiting.filter((w) => w.pauses).length : 0,
      addresses: [...new Set([...offices(run), ...run.addresses])].filter((a) => !Object.keys(story.gone).some((x) => story.people[x].address === a && isGone(run, x))),
      mailsLeft: mailsLeft(run),
      ...(story.names && { named: run.names?.find((n) => n.sent === run.sent.at(-1)?.id)?.cost ?? 0 }),
      helper: { ...helper(run), ...(remarks.waiting(run) && { thinking: true as const }) },
      screen: run.screen ? { open: run.screen.open, lines: run.screen.lines } : null,
      training: training(run),
      courses: courses(run),
      work: work(run, employee),
    }
  }

  return { view, letter }
}

const reply = (subject: string) => /^re:/i.test(subject) ? subject : `Re: ${subject}`
