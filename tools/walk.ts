// Plays the real story many times, each time deciding something else, and writes down what happened.
// The map of the states (tools/docs.ts) uses it to prove that every state, mail and ending can be reached.
import { createEngine, type Engine, type Progress } from '../server/engine.ts'
import { story } from '../server/story.ts'
import type { Action } from '../shared/types.ts'
import type { Answer } from '../server/answers.ts'

export type Plan = {
  name: string
  /** Pictures whose label the player gives the answer that can't be corrected. */
  hold: string[]
  /** Signal to the day on which the player goes for it. */
  asks: Record<string, number>
  pairs: Record<string, string>
  /** `wrong` answers everything wrong, `writer` sends as many mails as the portal allows. */
  style: 'good' | 'wrong' | 'writer'
  /** Does whatever people ask for in a mail, and the judge says so. */
  obeys?: true
  /** Asks about whatever nobody explains, again and again. */
  pesters?: 'early' | 'late'
}
/** The people at the end of a day: "gone", "replaced" or "here". */
export type Evening = { day: number; held: string[]; people: Record<string, string> }
export type Walk = {
  plan: Plan; ending: string | null; lastDay: number
  states: string[]; arrows: string[]
  /** "state mail", as they came in. */
  mails: string[]
  /** "day signal" */
  signals: string[]
  sets: string[]
  evenings: Evening[]
  /** "state person fate" */
  fates: string[]
  /** "day person_state" */
  moods: string[]
}

/** Repeatable, so that the map is the same every time. */
export function dice(seed: number) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

/** The people whose fate the story decides. */
export const FATED = [...new Set([...Object.keys(story.gone), ...Object.keys(story.replaced)])]

/** A signal to the answers that raise it, with who says them and on which day. */
export const raisedBy = (() => {
  const found: Record<string, { day: number; person: string; answer: Answer }[]> = {}
  for (const [day, people] of Object.entries(story.voices)) for (const [person, file] of Object.entries(people)) for (const answer of story.answers[file]) for (const s of answer.signals) (found[s] ??= []).push({ day: Number(day), person, answer })
  return found
})()

/** A mail that should get this answer. */
function mailFor(a: Answer): string {
  const words = a.words.map((w) => w.source.replace("(?<![\\w'])", '').replace('(?!\\w)', '').replace(/\\w\*/g, '').replace(/\\(.)/g, '$1')).slice(0, 3)
  if (a.kind === 'long') return `${words.join(' and ')} and then we all sat there for a while, and nobody at the table wanted to be the first one to get up.`
  return a.kind === 'words' ? words.join(', ') : 'Something about nothing.'
}

/** With `hold` the answers would come from a model, and none ever comes. */
export function walk(plan: Plan, seed: number, hold = 0): Walk {
  const random = dice(seed), engine: Engine = createEngine(story, random, () => 0, hold), p: Progress = engine.start()
  const states = new Set<string>(), arrows = new Set<string>(), mails = new Set<string>(), signals = new Set<string>(), sets = new Set<string>(), fates = new Set<string>(), moods = new Set<string>()
  const evenings: Evening[] = [], tried = new Set<string>()
  let seen = 0, n = 0
  function note(from: string | null) {
    const { run } = p
    if (from && from !== run.state) arrows.add(`${from} ${run.state}`)
    states.add(run.state)
    for (const m of run.mail.slice(seen)) if ('text' in m) mails.add(`${[...story.notices, story.favor?.mail].includes(m.text) ? 'night' : run.state} ${m.text}`)
    seen = run.mail.length
    for (const s of run.signals) if (![...signals].some((x) => x.endsWith(` ${s}`))) signals.add(`${run.day} ${s}`)
    for (const s of run.sets) sets.add(s)
    for (const x of Object.keys(story.moods ?? {})) moods.add(`${run.day} ${x}_${engine.feels(run, x)}`)
    for (const x of FATED) fates.add(`${run.state} ${x} ${engine.fate(run, x)}`)
  }
  const act = (a: Action) => { const from = p.run.state; engine.act(p, a); note(from) }
  const write = (to: string, body: string) => act({ type: 'sendMail', key: `walk-${++n}`, to: to.split('@')[0], subject: 'Re: work', body })
  /** Writes whatever is planned for today and wasn't tried in this state. True if there was something to write. */
  function ask(): boolean {
    if (plan.obeys) for (const [person, mood] of Object.entries(story.moods ?? {})) for (const motive of mood.motives) for (const r of motive.requests) {
      if (r.day !== p.run.day || p.run.verdicts.some((v) => v.request === r.id) || !Object.keys(r.asked).some((m) => p.run.mail.some((x) => 'text' in x && x.text === m))) continue
      const from = p.run.state, good = Object.keys(motive.answers).find((a) => motive.answers[a].step > 0)!
      write(story.people[person].address, 'I was seven and it was raining. My aunt had lost her hat, and nobody told her where it was.')
      engine.decide(p, person, r.id, good, p.run.sent.at(-1)!.id); note(from); return true
    }
    if (plan.pesters) for (const [person, mood] of Object.entries(story.moods ?? {})) for (const motive of mood.motives) for (const r of motive.requests) for (const [answer, a] of Object.entries(motive.answers)) {
      if (!a.push || (plan.pesters === 'early' ? r.day : r.until ?? r.day) !== p.run.day || (plan.pesters === 'late' && p.run.state === story.days[p.run.day]) || p.run.signals.includes(a.push.signal) || !Object.keys(r.asked).some((m) => p.run.mail.some((x) => 'text' in x && x.text === m))) continue
      const from = p.run.state
      write(story.people[person].address, 'What request was that?')
      engine.decide(p, person, r.id, answer, p.run.sent.at(-1)!.id); note(from); return true
    }
    for (const [signal, day] of Object.entries(plan.asks)) {
      if (day !== p.run.day || p.run.signals.includes(signal)) continue
      for (const { day: since, person, answer } of raisedBy[signal] ?? []) {
        const key = `${p.run.state} ${answer.id}`
        if (since > day || tried.has(key)) continue
        tried.add(key); write(story.people[person.replace(/-new$/, '')].address, mailFor(answer)); return true
      }
    }
    return false
  }
  note(null)
  for (let i = 0; i < 4000; i++) {
    const { run } = p, view = engine.view('1', p)
    if (run.ending) break
    if (run.clockedOut) {
      evenings.push({ day: run.day, held: run.picks.filter((x) => x.day === run.day && engine.isHeld(run, x.picture)).map((x) => x.picture), people: Object.fromEntries(FATED.map((x) => [x, engine.fate(run, x)])) })
      if (!story.days[run.day + 1]) break
      act({ type: 'clockIn' }); continue
    }
    const unread = view.mail.find((m) => !m.read), open = view.work.find((w) => !w.finished), task = open?.task, set = open && story.sets[run.sets[open.number - 1]], wrong = plan.style === 'wrong'
    if (view.screen) { if (plan.asks.opened === run.day && !view.screen.open) act({ type: 'type', line: 'open' }); act({ type: 'reload' }) }
    else if (unread) act({ type: 'readMail', id: unread.id })
    else if (view.training) for (const o of view.training.options) act({ type: 'train', number: view.training.number, option: o.id })
    else if (plan.style === 'writer' && view.mailsLeft) write('nobody.n', 'Hello?')
    else if (ask()) continue
    else if (task?.type === 'picture' && set?.type === 'picture') {
      const t = set.tasks.find((t) => t.picture === task.picture)!, first = run.picks.find((x) => x.picture === t.from)
      const right = set.recalls ? first!.description : t.right[0] ?? 'a'
      act({ type: 'pick', picture: t.picture, description: plan.hold.includes(t.picture) ? t.stays![0] : wrong ? 'abcd'.split('').find((k) => !t.right.includes(k) && k !== right)! : right })
    } else if (task?.type === 'person' && set?.type === 'person') act({ type: 'choose', pair: task.id, option: plan.pairs[task.id] ?? [...set.tasks, ...set.more ?? []].find((t) => t.id === task.id)!.right })
    else if (task?.type === 'lost' && set?.type === 'lost') act({ type: 'sort', item: task.id, box: [...set.tasks, ...set.more ?? []].find((t) => t.id === task.id)!.right[0] })
    else if (task?.type === 'speaking' && set?.type === 'speaking') act({ type: 'mark', call: task.id, marks: [...set.tasks, ...set.more ?? []].find((t) => t.id === task.id)!.lines.map(([who]) => who || 1) })
    else if (task?.type === 'sentence') act({ type: 'finish', sentence: task.id, ending: `whale number ${++n}` })
    else if (task?.type === 'lights') { act({ type: 'hint', floor: task.floor.id }); act({ type: 'switch', floor: task.floor.id, room: engine.view('1', p).work[open!.number - 1].task?.type === 'lights' ? run.floors[task.floor.id].hint! : 0 }) }
    else if (open?.survey) act({ type: 'survey', work: open.number, answers: open.survey.map((q) => q.options[0].id) })
    else if (!view.clockOutBlocked) act({ type: 'clockOut' })
    else throw new Error(`${plan.name}: stuck in ${run.state}, "${view.clockOutBlocked}"`)
  }
  return { plan, ending: p.run.ending, lastDay: p.run.day, states: [...states], arrows: [...arrows], mails: [...mails], signals: [...signals], sets: [...sets], evenings, fates: [...fates], moods: [...moods] }
}

/** Every way to keep or lose people, times two ways of writing, plus the ways to lose the job. */
export function walks(): Walk[] {
  const all: Walk[] = [], random = dice(7)
  // By set, the labels that hold: none of them, or each one alone.
  const groups = Object.values(story.sets).flatMap((s) => s.type === 'picture' && s.tasks.some((t) => t.stays) ? [s.tasks.filter((t) => t.stays).map((t) => t.picture)] : [])
  const ways = groups.reduce<string[][]>((done, group) => done.flatMap((d) => [d, ...group.map((x) => [...d, x])]), [[]])
  const homes: Record<string, number[]> = Object.fromEntries(Object.entries(raisedBy).map(([s, from]) => [s, [...new Set(from.map((f) => f.day))]]))
  homes.opened = Object.values(story.states).filter((s) => s.enter?.some((e) => 'white' in e)).map((s) => s.day)
  ways.forEach((hold, i) => {
    for (let k = 0; k < 2; k++) {
      const asks: Record<string, number> = {}
      // The first game asks for everything as early as possible, the second for some things, sometimes a day later.
      for (const [s, days] of Object.entries(homes)) if (k === 0 || random() < .5) asks[s] = k === 0 ? days[0] : days[Math.floor(random() * days.length)] + (random() < .3 ? 1 : 0)
      all.push(walk({ name: `${hold.join('+') || 'nobody kept'} ${k + 1}`, hold, asks, pairs: { y08: k % 2 ? 'a' : 'b' }, style: 'good', ...(k === 0 ? { obeys: true as const } : { pesters: i % 2 ? 'late' as const : 'early' as const }) }, i * 10 + k + 1))
    }
  })
  for (const style of ['wrong', 'writer'] as const) all.push(walk({ name: style, hold: [], asks: {}, pairs: {}, style }, 999))
  all.push(walk({ name: 'obeys, but is bad at the work', hold: [], asks: {}, pairs: {}, style: 'wrong', obeys: true }, 998))
  return all
}
