// The state machine. The story is data (story.ts); this file only knows how to run it.
import { DOMAIN, MAIL_LIMITS, type Action, type Floor, type Mail, type Opened, type SentMail, type View, type Work } from '../shared/types.ts'
import { count, darkRooms, dropNumber, isBusy, isDone, moveSomebody, safeRoom, stepPorter, around, apart, closeIn, type FloorMap } from '../shared/floor.ts'
import { choose, join, SIGNATURE, type Answer } from './answers.ts'
import { bounce, MAILER } from './bounce.ts'
import { answer as machine, isWord } from './terminal.ts'
import type { Question } from './judge.ts'
import { moodFacts, type Content, type CallText, type FloorText, type LightsSet, type LostText, type PairText, type PictureSet, type SentenceText, type SetTask, type TaskSet, type TaskType, type Motive } from './content.ts'

export type Condition =
  | { read: string } // a mail from content/mails, by file name
  | { setDone: string } // the survey included, if the set has one
  | { workDone: true } // all of today's sets
  | { sets: number } // so many of today's sets
  /** Raised by a character's reply. Never the only way out of a state. */
  | { signal: string }
  | { wroteTo: string } // a person
  | { picked: string; as: string[] } // a picture, and descriptions of it
  | { got: string } // a mail from content/mails, read or not
  | { chose: string; as: string[] } // a pair of messages, and which one the player took for a person's
  | { mood: string; from?: string; to?: string } // a person, and how they feel about the player: this or better, this or worse
  | { held: string } // a picture whose label could not be corrected
  | { loose: string } // a picture that has its label, and nothing holds it
  | { not: Condition }
  | { all: Condition[] }
  | { any: Condition[] }

export type Effect =
  | { mail: string; when?: Condition }
  | { oneOf: { when?: Condition; mail: string }[] } // the first mail that fits
  | { drawn: string[] } // one of these mails, another one in every game
  | { assign: string } // a set, by id. Several make several sets for the day.
  /** A set of the type drawn for this slot. The next level the player hasn't finished, but not above `level`. */
  | { draw: string; level: number }
  | { train: string } // a training, by id. It has to be done before the set.
  | { course: string } // a training that is suddenly on the list of finished ones
  /** Something the company minds. Counts as a bad day in tonight's review. */
  | { report: true }
  | { white: true; when?: Condition } // the portal doesn't load, until the player reloads it or types the right word
  | { end: Ending }

export type Ending = 'fired' | 'promoted' | 'stopped'

export type State = {
  day: number
  /** For docs/states.html only: a name, and what this state means to the player. */
  title?: string
  about?: string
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
  /** By day: what the portal says after clocking out. */
  goodbyes: Record<number, string>
  /** Mails for the first and second notice. The third notice is being fired. */
  notices: [string, string]
  /** The first bad night is forgiven if this person feels like this or better. The mail comes in place of the notice. */
  favor?: { person: string; from: string; mail: string }
  /** On this day one wrong label costs nothing and isn't corrected, if this person feels like this or better. */
  mercy?: { person: string; from: string; day: number }
  /** People whose letters are in the machine from the beginning. */
  kept?: string[]
  /** Pictures and their only line, for whoever was promoted. */
  easy?: [string, string][]
  /** Whoever is never written by a model: what they answer is a rule of the game. */
  scripted?: string[]
  /** Task types that can be drawn. */
  pool: TaskType[]
  /** Who answers mail, by day: person to a file in content/answers. The latest one speaks; from earlier ones a person still knows the answers to questions. The rest stay silent. */
  voices: Record<number, Record<string, string>>
  /** How long somebody takes to answer, by day: person to a number of finished tasks. The latest one counts. Whoever isn't named answers at once; empty means that nobody waits. */
  pace: Record<number, Record<string, number>>
  /** Person to the day somebody else took over the address. Nothing the first one would have said is said after that. */
  replaced: Record<string, number>
  /** Only if this is true. The new voice is then `person-new` in `voices`, because the old one may speak on the same day. */
  replacedWhen?: Record<string, Condition>
  /** Person to when they are gone: mail bounces, the address is forgotten, and their old mails are from nobody. */
  gone: Record<string, Condition>
  rules: {
    right: number
    wrong: number
    /** Switched off the light on somebody. */
    startled: number
    /** How much a mail teaches MARLOW. */
    mail: number
    /** A night with a quality score below this brings a notice. */
    noticeBelow: number
    /** Unless this share of the day's pictures was right. */
    goodDay: number
    /** MARLOW knows the player well enough to do without the staff. */
    promotedAt: number
  }
}

/** A text from content/mails, an answer to the sent mail `re`, or the bounce of a sent mail. */
export type SavedMail = { id: string; read: boolean; day?: number } & SavedText
/** `said` are the ids of the scripted answers in it. */
type SavedText = { text: string } | { from: string; re: string; body: string; said: string[] } | { bounce: string }
/** An answer that is chosen but not there yet. `step` and `since` (milliseconds) are when the player wrote. */
export type Waiting = {
  mail: Extract<SavedText, { re: string }>; pace: number; step: number; since: number
  /** A model writes this mail, and `mail` is only what the script would say. Without a model that one is sent after all. The next try is not before this time (milliseconds). */
  held?: number
  /** Somebody is asking a model. `held` is then when they are given up on. */
  asked?: boolean
  /** How often it was handed out, so that a late failure isn't taken for the current one. */
  turn?: number
  /** Models that couldn't, since the last pause. */
  failed?: string[]
  /** How often all of them couldn't. */
  pauses?: number
}
/** Everything a model needs to write one mail. `key` is the key of the player's mail. */
export type Ask = {
  key: string; turn: number; model: string; name: string
  /** Whose prompt: the person, or `person-new` after somebody else took over the address. */
  voice: string
  day: number; met: boolean
  mails: { mine: boolean; text: string }[]
  examples: string[]
  /** What is true today and the character knows. */
  knows: string[]
  /** What the script would say now, found by a few words in the player's mail, so it may miss the point. */
  say: string[]
  /** What has to come across, because it moves the story. */
  moves: string[]
  /** Words that have to be in the mail. */
  must: string[]
  /** How they feel about the player. */
  mood?: string
  /** To be judged before the mail is written, see `judged`. */
  question?: Question
  /** After this one the person is silent for today. */
  last: boolean
  /** All the mail may mention. */
  addresses: string[]
}
export type SavedSent = { id: string; key: string; day: number; to: string; subject: string; body: string }
/** `map` is there once somebody has changed rooms or is gone. `fell` is the room whose number fell. */
export type SavedFloor = { off: number[]; busy: number[]; map?: FloorMap; fell?: number; hint?: number; porter?: number; /** Where the letters go, and how many are there. */ letters?: { rooms: number[]; shown: number } }
export type Verdict = { request: string; answer: string; sent: string; day: number }
export type Pick = { day: number; set: string; picture: string; description: string }

/** Everything that happened to one player so far. A checkpoint is a copy of this. */
export type Run = {
  /** Drawn when somebody is hired, so that a new game looks different. 0 is the game as it is written. */
  seed: number
  day: number
  state: string
  clockedOut: boolean
  ending: Ending | null
  mail: SavedMail[]
  sent: SavedSent[]
  waiting: Waiting[]
  /** Work finished so far, to time the answers. */
  steps: number
  /** Today's sets. */
  sets: string[]
  picks: Pick[]
  /** By floor: rooms the player switched off, and rooms where that woke somebody up. */
  floors: Record<string, SavedFloor>
  /** The training that is open now. `right`: questions answered so far. */
  training: { id: string; right: number; missed: boolean } | null
  /** The answers given, by set. */
  surveys: Record<string, string[]>
  /** By sentence: how the player ended it. */
  endings: Record<string, string>
  /** By pair of messages: which one the player took for a person's. */
  choices: Record<string, string>
  /** By telephone call: the speaker the player gave to each line. */
  calls: Record<string, (1 | 2)[]>
  signals: string[]
  /** What the judge said, mail by mail. `day` is the day of the mail. The moods follow from this, they are never saved. What somebody else was told is here, too, with the signal as `request`. */
  verdicts: Verdict[]
  /** The wrong picture that nobody felt like correcting. */
  spared?: string
  /** Somebody has lost a notice for the player. */
  favor?: true
  /** Lines of the assistant that the player has read. */
  heard: string[]
  addresses: string[]
  /** While the portal isn't there: what is on the screen instead. */
  screen?: { open: boolean; lines: string[]; /** Wrong words on the white page. */ tries?: number }
  quality: number
  /** How well MARLOW knows the player. Never leaves the server. */
  closeness: number
  notices: number
  reported: boolean
}

/** `mornings[n]` is the run as day n + 1 began. */
export type Progress = {
  run: Run
  mornings: Run[]
  /** Slot to task type. Outside the run, so that going back to a morning keeps it. */
  draw: Record<string, TaskType>
  /** Which model writes for whom, by voice. Kept like the draw. */
  models?: Record<string, string>
}

const ADDRESS = /[a-z0-9.]+@marlow\.corp/g
/** How many old answers a model sees, how many models are tried in a row, and how long the mail then waits for the next try (milliseconds). The last one is repeated. */
const EXAMPLES = 10, TRIES = 3, PAUSES = [60_000, 5 * 60_000, 15 * 60_000]

export function createEngine(story: Story, random: () => number = Math.random, clock: () => number = Date.now, /** How long one try of a model may take, in milliseconds. 0: there is no model, and the script answers. */ hold = 0) {
  const moodNames = Object.entries(story.moods ?? {}).flatMap(([x, m]) => moodFacts(x, m))
  const stateOf = (run: Run): State => {
    const state = story.states[run.state]
    if (!state) throw new Error(`no state ${run.state}`)
    return state
  }
  const floorOf = (run: Run, f: FloorText) => {
    const { id } = f, map = layout(f, run.seed)
    const saved: SavedFloor = run.floors[id] ?? { off: [], busy: [] }
    return { off: saved.off, busy: saved.busy, map: saved.map ?? map }
  }
  /** Nothing goes dark by itself on the player's own floor. */
  const darkOf = (f: FloorText, map: FloorMap, off: number[]) => f.closing ? new Set(off) : darkRooms(map, off)
  /** The last word the player ended a sentence with. Short enough for a floor, or another one. */
  function lastWord(run: Run): string {
    const word = Object.values(run.endings).at(-1)?.match(/[a-z]+(?=[^a-z]*$)/i)?.[0].toUpperCase() ?? ''
    return word.length >= 3 && word.length <= 8 ? word : 'STAY'
  }
  /** After every press: the other porter takes a step, and one more letter is there. */
  function follow(run: Run, f: FloorText, room: number) {
    const { off, busy, map } = floorOf(run, f), saved = run.floors[f.id], dark = darkRooms(map, off)
    if (f.porter && dark.size >= f.porter) saved.porter = stepPorter(map, off, busy, saved.porter ?? null, room)
    if (!f.letters) return
    const blank = [...dark].filter((r) => count(map, r) === 0).sort((a, b) => a - b), word = lastWord(run)
    if (saved.letters) saved.letters = { ...saved.letters, shown: Math.min(saved.letters.shown + 1, saved.letters.rooms.length) }
    else if (blank.length >= word.length) saved.letters = { rooms: blank.slice(0, word.length), shown: 1 }
  }
  const floorDone = (run: Run, f: FloorText) => { const { map, off } = floorOf(run, f); return f.closing ? off.length === map.join('').length - 1 : isDone(map, off) }
  /**
   * From level 3 on the tasks use the player's own words: {end:q08|you} is how they ended a sentence, or "you". {mails} is how many mails
   * they wrote, {mine|text} the beginning of the latest one. {again|text} is how they ended the sentence before `id`, if they had used that ending already. One pass, so that braces in the player's words stay what they are.
   */
  const own = (run: Run, text: string, id?: string) => text.replace(/\{(end|mails|mine|again)(?::(\w+))?(?:\|([^}]*))?\}/g, (_, what, of, other) => {
    if (what === 'again') return habit(run, id) ?? other
    if (what === 'end') return run.endings[of]?.replace(/[.!?]+$/, '') || other
    if (what === 'mails') return run.sent.length ? run.sent.length === 1 ? 'The one mail that you wrote' : `The ${run.sent.length} mails that you wrote` : "The mails that you didn't write"
    return /^.{12,130}?(?=[.!?\n]|$)[.!?]*/.exec(run.sent.at(-1)?.body ?? '')?.[0] ?? other
  })
  /** Whoever ends every sentence with the same words is easy to guess. The ending right before this sentence, if it wasn't the first time. Whoever thinks of something new is free again. */
  function habit(run: Run, before?: string): string | undefined {
    const ids = Object.keys(run.endings), said = ids.slice(0, before && ids.includes(before) ? ids.indexOf(before) : ids.length).map((id) => run.endings[id])
    const last = said.pop()
    return last !== undefined && said.some((x) => sameEnding(x, last)) ? last : undefined
  }
  const ownAll = (run: Run, all: Record<string, string>) => Object.fromEntries(Object.entries(all).map(([id, text]) => [id, own(run, text)]))
  const isReplaced = (run: Run, person: string) => story.replaced[person] <= run.day && (!story.replacedWhen?.[person] || holds(run, story.replacedWhen[person]))
  const isGone = (run: Run, person: string) => !!story.gone[person] && holds(run, story.gone[person])
  /** A set as it is in this game. */
  const setOf = (run: Run, id: string): TaskSet => {
    const set = story.sets[id]
    return set.type === 'sentence' ? { ...set, tasks: drawTasks(set, run.seed).map((t) => ({ ...t, guess: own(run, t.guess, t.id) })) }
      : set.type === 'person' ? { ...set, tasks: drawTasks(set, run.seed).map((t) => ({ ...t, options: ownAll(run, t.options) })) } : set.type === 'lost' ? { ...set, tasks: drawTasks(set, run.seed).map((t) => ({ ...t, item: own(run, t.item) })) } : set.type === 'speaking' ? { ...set, tasks: drawTasks(set, run.seed).map((t) => ({ ...t, lines: t.lines.map(([who, line]): [0 | 1 | 2, string] => [who, own(run, line)]) })) } : set
  }
  /** How many pictures or floors of a set are done. */
  function doneIn(run: Run, set: TaskSet): number {
    if (set.type === 'picture') return run.picks.filter((p) => p.set === set.id).length
    if (set.type === 'sentence') return set.tasks.filter((t) => Object.hasOwn(run.endings, t.id)).length
    if (set.type === 'person') return set.tasks.filter((t) => Object.hasOwn(run.choices, t.id)).length
    if (set.type === 'lost') return set.tasks.filter((t) => Object.hasOwn(run.choices, t.id)).length
    if (set.type === 'speaking') return set.tasks.filter((t) => Object.hasOwn(run.calls, t.id)).length
    return set.tasks.filter((f) => floorDone(run, f)).length
  }
  const labeled = (run: Run, id: string) => doneIn(run, setOf(run, id)) >= story.sets[id].tasks.length
  const finished = (run: Run, id: string) => labeled(run, id) && (!story.surveys[id] || !!run.surveys[id])

  function holds(run: Run, c: Condition): boolean {
    if ('read' in c) return run.mail.some((m) => 'text' in m && m.text === c.read && m.read)
    if ('got' in c) return run.mail.some((m) => 'text' in m && m.text === c.got)
    if ('setDone' in c) return finished(run, c.setDone)
    if ('workDone' in c) return run.sets.every((id) => finished(run, id))
    if ('sets' in c) return run.sets.filter((id) => finished(run, id)).length >= c.sets
    if ('signal' in c) return run.signals.includes(c.signal)
    if ('wroteTo' in c) return run.sent.some((s) => s.to === story.people[c.wroteTo].address)
    if ('picked' in c) return run.picks.some((p) => p.picture === c.picked && c.as.includes(p.description))
    if ('chose' in c) return c.as.includes(run.choices[c.chose])
    if ('mood' in c) return (!c.from || feelsLike(run, c.mood, c.from)) && (!c.to || moodAt(run, c.mood) <= rank(c.mood, c.to))
    if ('held' in c) return isHeld(run, c.held)
    if ('loose' in c) return run.picks.some((p) => p.picture === c.loose) && !isHeld(run, c.loose)
    if ('not' in c) return !holds(run, c.not)
    if ('any' in c) return c.any.some((x) => holds(run, x))
    return c.all.every((x) => holds(run, x))
  }

  type Request = Motive['requests'][number] & { motive: Motive }
  const allRequests = (person: string): Request[] => (story.moods?.[person]?.motives ?? []).flatMap((motive) => motive.requests.map((r) => ({ ...r, motive })))
  /** What this person has asked for in this game so far. `text` is the request in words. */
  const requestsOf = (run: Run, person: string): (Request & { text: string })[] => allRequests(person).flatMap((r) => {
    const mail = Object.keys(r.asked).find((m) => holds(run, { got: m }))
    return mail ? [{ ...r, text: r.asked[mail] }] : []
  })
  /** Where the player stands with a request: the last verdict that moved something. Small talk takes nothing back. `times`: how often in a row. */
  function standing(run: Run, r: Request, verdicts = run.verdicts): (Verdict & { times: number }) | undefined {
    const mine = verdicts.filter((v) => v.request === r.id), moved = mine.filter((v) => r.motive.answers[v.answer]?.step), last = moved.at(-1) ?? mine.at(-1)
    return last && { ...last, times: moved.length - 1 - moved.findLastIndex((v) => v.answer !== last.answer) }
  }
  const rank = (person: string, state: string) => {
    const at = story.moods![person].states.findIndex((s) => s.id === state)
    if (at < 0) throw new Error(`${person} is never ${state}`)
    return at
  }
  /** Always counted again from what the player did, day by day, so it can't get lost or run away. Without an answer from the judge nothing moves. */
  function moodAt(run: Run, person: string): number {
    const mood = story.moods![person], { address } = story.people[person], mine = requestsOf(run, person), liked = new Set<string>()
    let at = rank(person, mood.start)
    const move = (by = 0) => { at = Math.max(0, Math.min(mood.states.length - 1, at + by)) }
    for (let day = 1; day <= run.day; day++) {
      // The morning after: did it stay at that, or did nothing come at all?
      for (const r of mine) if (r.day === day - 1) {
        const last = standing(run, r, run.verdicts.filter((v) => v.day < day))
        if (last) move(r.motive.answers[last.answer]?.over)
        else if (!run.sent.some((s) => s.to === address && s.day === r.day)) move(r.motive.silent)
      }
      for (const v of run.verdicts) if (v.day === day) {
        const step = mine.find((r) => r.id === v.request)?.motive.answers[v.answer]?.step ?? mood.also?.find((x) => x.signal === v.request)?.step ?? 0
        if (step > 0 && liked.has(v.request)) continue
        if (step > 0) liked.add(v.request)
        move(step)
      }
    }
    return at
  }
  const feels = (run: Run, person: string) => story.moods![person].states[moodAt(run, person)].id
  const feelsLike = (run: Run, person: string, from: string) => moodAt(run, person) >= rank(person, from)
  const feelings = (run: Run) => Object.entries(story.moods ?? {}).flatMap(([x, m]) => moodFacts(x, m, moodAt(run, x)))
  /** The request that this mail may be an answer to. Once the player has done it, it is over. */
  function requestFor(run: Run, person: string, sent: SavedSent): (Request & { text: string }) | undefined {
    return requestsOf(run, person).find((r) => r.day <= sent.day && sent.day <= (r.until ?? r.day) && !run.verdicts.some((v) => v.request === r.id && (v.sent === sent.id || r.motive.answers[v.answer]?.done)))
  }
  /** The judge has read a mail. Until then the story goes by what the script made of it. */
  function decide(p: Progress, person: string, request: string, answer: string, sent: string): void {
    const { run } = p, r = allRequests(person).find((x) => x.id === request)
    if (!r || !Object.hasOwn(r.motive.answers, answer)) return
    const day = run.sent.find((s) => s.id === sent)?.day ?? run.day
    run.verdicts.push({ request, answer, sent, day })
    const now = standing(run, r)!, { push } = r.motive.answers[now.answer], all = Object.values(r.signals ?? {}), signal = r.signals?.[now.answer]
    const pushed = push && now.times >= push.after ? push.signal : undefined
    if (pushed && !run.signals.includes(pushed)) run.verdicts.push({ request: pushed, answer: '', sent, day })
    run.signals = [...new Set([...run.signals.filter((s) => !all.includes(s)), ...(signal ? [signal] : []), ...(pushed ? [pushed] : [])])]
    if (!run.ending && !run.clockedOut) settle(p)
  }

  function deliver(run: Run, mail: SavedText) {
    // The file name would give things away, so the client sees a number.
    run.mail.push({ id: `m${run.mail.length + 1}`, read: false, day: run.day, ...mail })
  }

  /** What the player wrote in the mail that raised a signal. */
  function wrote(run: Run, name: string): string {
    const judged = Object.keys(story.moods ?? {}).flatMap(allRequests).map((r) => ({ verdict: standing(run, r), r })).find(({ verdict, r }) => verdict && r.signals?.[verdict.answer] === name)?.verdict
    const answers = Object.values(story.answers).flat()
    const mail = [...run.mail, ...run.waiting.map((w) => w.mail)].find((m) => 'said' in m && m.said.some((id) => answers.find((a) => a.id === id)?.signals.includes(name)))
    const id = judged?.sent ?? (mail && 're' in mail ? mail.re : ''), body = run.sent.find((s) => s.id === id)?.body ?? ''
    return /[.!?"')]$/.test(body) ? body : `${body}.`
  }
  /** Whether the label the player gave can't be corrected. In a `single` set only the first one of those holds. */
  function isHeld(run: Run, picture: string): boolean {
    const set = story.sets[run.picks.find((p) => p.picture === picture)?.set ?? '']
    if (set?.type !== 'picture') return false
    const stuck = run.picks.filter((p) => p.set === set.id && set.tasks.find((t) => t.picture === p.picture)?.stays?.includes(p.description)).map((p) => p.picture)
    return set.single ? stuck[0] === picture : stuck.includes(picture)
  }
  /** The descriptions of a picture. One that came back remembers what the player said about it. */
  function texts(run: Run, t: SetTask): Record<string, string> {
    // Asked again: the lines as they were the first time.
    const old = t.from && !t.echo && Object.values(story.sets).flatMap((s) => s.type === 'picture' ? s.tasks : []).find((o) => o.picture === t.from)
    if (old) return texts(run, old)
    const before = t.from && run.picks.find((p) => p.picture === t.from)?.description, echo = before && t.echo?.[before]
    const other = t.instead?.find((x) => holds(run, 'held' in x ? { held: x.held } : { picked: x.picked, as: x.as }))
    return ownAll(run, other ? other.descriptions : echo ? { ...t.descriptions, [t.right[0]]: echo } : t.descriptions)
  }
  /** Which line the player would take, by what they have taken so far. Whoever stays the same is known after two pictures, whoever changes every time is not. */
  function habitOf(run: Run, set: PictureSet, picture: string): string {
    const old = run.picks.filter((p) => p.set !== set.id), good = (from: number, to: number) => old.filter((p) => p.day >= from && p.day <= to).map((p) => isRight(run, p))
    const share = (all: boolean[]) => all.filter(Boolean).length / (all.length || 1)
    const first = old.filter((p) => isHeld(run, p.picture)).length > 1 ? 'c' : share(good(5, 7)) >= .8 ? 'd' : share(good(1, 2)) < .8 ? 'b' : 'a'
    const at = run.picks.findIndex((p) => p.set === set.id && p.picture === picture), today = (at < 0 ? run.picks : run.picks.slice(0, at)).filter((p) => p.set === set.id)
    const weight: Record<string, number> = { [first]: 1.5 }
    today.forEach((p, i) => { weight[p.description] = (weight[p.description] ?? 0) + (i === today.length - 1 ? 1.6 : 1) })
    return Object.keys(weight).sort((a, b) => weight[b] - weight[a])[0]
  }
  const wanted = (run: Run, set: PictureSet, t: SetTask): string[] => set.guesses ? [habitOf(run, set, t.picture)] : set.recalls ? [run.picks.find((p) => p.picture === t.from)?.description ?? 'a'] : t.right
  function isRight(run: Run, p: Pick): boolean {
    const set = story.sets[p.set], task = set?.type === 'picture' && set.tasks.find((t) => t.picture === p.picture)
    return !!task && wanted(run, set as PictureSet, task).includes(p.description)
  }
  /** What it had written down about the last picture, on level 4. */
  function guessed(run: Run, set: TaskSet): Work['guessed'] {
    const picks = run.picks.filter((p) => p.set === set.id), last = picks.at(-1)
    if (set.type !== 'picture' || !set.guesses || !last) return null
    const task = set.tasks.find((t) => t.picture === last.picture)!, id = habitOf(run, set, last.picture)
    return { text: texts(run, task)[id], same: id === last.description, why: set.guesses[id], known: picks.filter((p) => isRight(run, p)).length }
  }
  /** From day 3 on a wrong label is put right in front of the player, so that they can learn what is wanted. */
  function corrected(run: Run, set: TaskSet): Work['corrected'] {
    if (set.type !== 'picture' || !set.corrects) return null
    const pick = run.picks.filter((p) => p.set === set.id).at(-1), task = set.tasks.find((t) => t.picture === pick?.picture)
    if (pick && task && run.spared === pick.picture) return { text: texts(run, task)[pick.description], stuck: false, full: false, left: true }
    return !pick || !task || isRight(run, pick) ? null
      : isHeld(run, pick.picture) ? { text: texts(run, task)[pick.description], stuck: true, full: false } : { text: texts(run, task)[wanted(run, set, task)[0]], stuck: false, full: !!task.stays?.includes(pick.description) }
  }
  function result(run: Run, set: TaskSet): Work['result'] {
    if (set.type !== 'person' || !labeled(run, set.id)) return null
    return { found: set.tasks.filter((t) => run.choices[t.id] === t.right).length, text: set.outro }
  }
  function why(run: Run, set: TaskSet): string | null {
    const last = set.type === 'lost' ? set.tasks[doneIn(run, set) - 1] : undefined
    return last && !last.right.includes(run.choices[last.id]) ? last.why : null
  }
  function picked(run: Run, picture: string): string {
    const pick = run.picks.find((p) => p.picture === picture), set = pick && story.sets[pick.set]
    return set?.type === 'picture' ? texts(run, set.tasks.find((t) => t.picture === picture)!)[pick!.description] : ''
  }
  /** {wrote:signal} and {pick:picture} put the player's own words into a mail. */
  const fill = (run: Run, body: string) => body.replace(/\{(wrote|pick):(\w+)\}/g, (_, what, id) => what === 'wrote' ? wrote(run, id) : picked(run, id))

  function letter(run: Run, employee: string, m: SavedMail): Mail {
    const sent = (id: string) => run.sent.find((s) => s.id === id)!
    if ('bounce' in m) {
      const { to, day } = sent(m.bounce)
      return { id: m.id, read: m.read, from: MAILER.name, address: MAILER.address, answers: sent(m.bounce).body, ...bounce(employee + DOMAIN, to, day) }
    }
    const { from, subject, body } = 'text' in m ? { ...story.mails[m.text], body: fill(run, story.mails[m.text].body) } : { from: m.from, body: m.body, subject: reply(sent(m.re).subject) }
    const { name, address } = isGone(run, from) ? { name: 'Nobody', address: 'no address' } : story.people[from]
    return { id: m.id, read: m.read, from: name, address, subject, body, ...('re' in m && { answers: sent(m.re).body }) }
  }

  // Without work left, an answer comes by itself after a while. The day never depends on it.
  // With no pace in the story, mail that is still on its way in an older save comes in right away.
  const slow = Object.keys(story.pace).length > 0
  const patience = (w: Waiting) => slow ? 20_000 * (w.pace + 1) : 0
  /** How far an answer is, from 0 to 1. */
  const progress = (run: Run, w: Waiting) => w.held !== undefined ? (hold ? 0 : 1) : slow ? Math.max((run.steps - w.step) / w.pace, (clock() - w.since) / patience(w)) : 1
  function arrive(run: Run, all = false) {
    // A mail that a model writes only comes from the model.
    const due = run.waiting.filter((w) => all && !(hold && w.held !== undefined) || progress(run, w) >= 1)
    run.waiting = run.waiting.filter((w) => !due.includes(w))
    for (const w of due) deliver(run, w.mail)
  }
  const latest = <T>(byDay: Record<number, Record<string, T>>, day: number, person: string): T | undefined =>
    Object.keys(byDay).map(Number).filter((d) => d <= day && person in byDay[d]).sort((a, b) => b - a).map((d) => byDay[d][person])[0]
  function sentState(run: Run, s: SavedSent): SentMail['state'] {
    if (run.mail.some((m) => 'bounce' in m && m.bounce === s.id)) return 'Not delivered'
    if (run.mail.some((m) => 're' in m && m.re === s.id)) return 'Answered'
    const waiting = run.waiting.find((w) => w.mail.re === s.id), person = Object.keys(story.people).find((p) => story.people[p].address === s.to)!
    if (waiting && hold && waiting.held !== undefined) return waiting.pauses ? 'Not opened yet' : 'Opened'
    // Somebody who answers mail but has nothing to say has still opened it.
    return (waiting ? progress(run, waiting) >= 0.5 : latest(story.voices, s.day, person)) ? 'Opened' : 'Delivered'
  }

  const sentToday = (run: Run) => run.sent.filter((s) => s.day === run.day)

  function send(run: Run, a: Extract<Action, { type: 'sendMail' }>) {
    if (run.sent.some((s) => s.key === a.key) || sentToday(run).length >= MAIL_LIMITS.perDay) return
    const to = a.to + DOMAIN, id = `s${run.sent.length + 1}`
    run.sent.push({ id, key: a.key, day: run.day, to, subject: a.subject, body: a.body })
    run.closeness += story.rules.mail
    // It reads every mail. The last day has to know that it has seen the word.
    if (isWord(`${a.subject} ${a.body}`)) run.signals = [...new Set([...run.signals, 'wroteWord'])]
    const person = Object.keys(story.people).find((p) => story.people[p].address === to)
    if (!person || isGone(run, person)) return deliver(run, { bounce: id })
    remember(run, [to])
    answer(run, person, run.sent.at(-1)!)
  }

  /** The files a person speaks from today, the oldest first. Whoever took over an address knows nothing from before. */
  function voices(run: Run, person: string): string[] {
    const isNew = isReplaced(run, person), own = isNew && story.replacedWhen?.[person] ? `${person}-new` : person
    return Object.keys(story.voices).map(Number).filter((d) => d <= run.day && !(isNew && d < story.replaced[person])).flatMap((d) => story.voices[d][own] ?? [])
  }

  function answer(run: Run, person: string, sent: SavedSent) {
    const files = voices(run, person).reverse()
    if (!files.length) return
    const [now, ...older] = files.map((f) => story.answers[f]), today = sentToday(run).map((s) => s.id)
    const said = [...run.mail, ...run.waiting.map((w) => w.mail)].flatMap((m) => 'said' in m && m.from === person ? m.said.map((id) => ({ id, today: today.includes(m.re) })) : [])
    const facts = [
      ...run.signals, ...feelings(run), `day${run.day}`,
      ...(run.sent.some((s) => s.to === sent.to && s.day < run.day) ? ['met'] : []),
      ...(run.sets.some((id) => finished(run, id)) ? ['worked'] : []),
      ...run.sets.filter((id) => labeled(run, id)).map((id) => `did_${id}`), ...run.sets.filter((id) => finished(run, id)).map((id) => `done_${id}`),
    ]
    // The subject of a reply is somebody else's words.
    const text = /^re:/i.test(sent.subject) ? sent.body : `${sent.subject}\n${sent.body}`
    // A block that only tells the story what it already knows is over too: one writing sample is enough.
    const over = [now, ...older].flat().filter((a) => a.signals.length > 0 && a.signals.every((s) => run.signals.includes(s)))
    let found = choose(now, text, [...said, ...over].map((s) => s.id), said.filter((s) => s.today).map((s) => s.id), facts, older.flat())
    // Whoever has had enough for today still reads what they asked for.
    if (!found.length && hold && requestFor(run, person, sent)) found = now.filter((a) => a.kind === 'always')
    if (!found.length) return
    const mail = { from: person, re: sent.id, body: join(found), said: found.map((a) => a.id) }, pace = latest(story.pace, run.day, person) ?? 0
    // Chosen now, so the story never depends on when it arrives.
    if (hold && !story.scripted?.includes(person)) run.waiting.push({ mail, pace: 0, step: run.steps, since: clock(), held: clock() })
    else if (pace) run.waiting.push({ mail, pace, step: run.steps, since: clock() })
    else deliver(run, mail)
    run.signals = [...new Set([...run.signals, ...found.flatMap((a) => a.signals)])]
  }

  /** Whether a model may be asked for this mail now. Whoever was asking and never came back is given up on. */
  const open = (w: Waiting) => w.held !== undefined && clock() >= w.held
  /** The next mail a model may write. Nobody else gets it until the try is over. */
  function ask(p: Progress, band: string[]): Ask | null {
    const { run } = p, w = run.ending || run.clockedOut ? undefined : run.waiting.find(open)
    if (!w || !band.length) return null
    // Whoever is gone by now won't answer anymore.
    if (isGone(run, w.mail.from)) { run.waiting = run.waiting.filter((x) => x !== w); return ask(p, band) }
    // Nobody came back from the last try.
    if (w.asked) fail(p, w)
    if (!open(w)) return null
    Object.assign(w, { asked: true, held: clock() + hold, turn: (w.turn ?? 0) + 1 })
    const { from: person, re } = w.mail, sent = run.sent.find((s) => s.id === re)!, isNew = isReplaced(run, person), voice = isNew ? `${person}-new` : person
    p.models ??= {}
    const failed = w.failed ?? []
    if (!band.includes(p.models[voice]) || failed.includes(p.models[voice])) {
      // A replaced person gets another model, if there is one. The voice changes for real.
      const fresh = band.filter((m) => !failed.includes(m)), able = fresh.length ? fresh : band, others = able.filter((m) => !isNew || m !== p.models![person]), left = others.length ? others : able
      p.models[voice] = left[Math.floor(random() * left.length)]
    }
    return brief(p, w)
  }
  /** What the model gets. */
  function brief(p: Progress, w: Waiting): Ask {
    const { run } = p, { from: person, re } = w.mail, sent = run.sent.find((s) => s.id === re)!, isNew = isReplaced(run, person), voice = isNew ? `${person}-new` : person
    const mood = isNew ? undefined : story.moods?.[person], open = mood && requestFor(run, person, sent), here = mood && requestsOf(run, person).find((r) => r.day <= sent.day && sent.day <= (r.until ?? r.day))
    // Nobody has judged this mail (yet), so what the script made of it isn't worth telling.
    const said = here && run.verdicts.findIndex((v) => v.request === here.id && v.sent === re), done = said !== undefined && said >= 0 ? { answer: run.verdicts[said].answer, times: standing(run, here!, run.verdicts.slice(0, said + 1))!.times } : undefined
    const unsure = open || done ? Object.values(here!.signals ?? {}) : [], react = done && here!.motive.answers[done.answer]?.now
    const news = done ? [Array.isArray(react) ? react[Math.min(done.times, react.length) - 1] : react, here!.now?.[done.answer]].filter(Boolean).join(' ') : ''
    // A block that moves the story is no example: a model that likes it would say it when nothing has happened.
    const felt = feelings(run), inMood = (a: Answer) => a.needs.every((n) => !moodNames.includes(n.replace('-', '')) || felt.includes(n.replace('-', '')) !== n.startsWith('-'))
    const known = voices(run, person).slice(-1).flatMap((f) => story.answers[f]).filter((a) => a.kind !== 'always' && !a.signals.length && inMood(a)), all = Object.values(story.answers).flat().filter((a) => w.mail.said.includes(a.id))
    // The mail was for somebody else, who didn't get to answer it.
    const now = isNew && sent.day < story.replaced[person] ? [] : all.filter((a) => inMood(a) && !a.signals.some((s) => unsure.includes(s) || !run.signals.includes(s)))
    // For what the character knows: signals, finished sets, and what became of people. What this mail sets off hasn't happened yet for them.
    const facts = [...felt, ...run.signals.filter((x) => !now.some((a) => a.signals.includes(x))), ...Object.keys(story.sets).filter((id) => finished(run, id)).map((id) => `done_${id}`), ...Object.keys(story.people).filter((x) => fate(run, x) !== 'here').map((x) => `${x}_${fate(run, x)}`)]
    const knows = (story.knows?.[voice] ?? []).filter((f) => f.from <= run.day && run.day <= f.to && f.needs.every((n) => n.startsWith('-') ? !facts.includes(n.slice(1)) : facts.includes(n))).map((f) => f.text)
    if (mood) for (const r of requestsOf(run, person)) knows.push(`${r.day === run.day ? 'Today' : `On day ${r.day}`} ${r.motive.line.replace('{asked}', r.text)} ${r.motive.answers[standing(run, r)?.answer ?? '']?.knows ?? r.motive.open[r.day === run.day ? 0 : 1]}`.trim())
    // The subject of a reply is somebody else's words.
    const whole = /^(re:|\(no subject\)$)/i.test(sent.subject) ? sent.body : `${sent.subject}\n\n${sent.body}`
    const earlier = run.sent.filter((s) => s.to === sent.to && s.id !== re && Number(s.id.slice(1)) < Number(re.slice(1))).slice(-8)
    // Mails the story sent count as said, too.
    const letters = run.mail.filter((m) => 'text' in m && story.mails[m.text].from === person && !(isNew && (story.replacedWhen?.[person] || m.day! < story.replaced[person]))).slice(-2).map((m) => fill(run, story.mails[(m as { text: string }).text].body))
    return {
      key: sent.key, turn: w.turn!, model: p.models![voice], name: story.people[person].name.split(' ')[0], voice, day: run.day, met: earlier.length > 0,
      mails: [
        ...earlier.flatMap((s) => { const back = run.mail.find((m) => 're' in m && m.re === s.id); return [{ mine: true, text: s.body }, ...(back && 'body' in back ? [{ mine: false, text: back.body }] : [])] }),
        { mine: true, text: whole },
      ],
      knows,
      // Only for the voice, so a few from all over the list are enough.
      examples: [...letters, ...known.filter((_, i) => i % Math.ceil(known.length / EXAMPLES) === 0).map((a) => a.body)],
      say: now.filter((a) => a.kind !== 'default' && a.kind !== 'always' && !a.signals.length).map((a) => a.body.replace(SIGNATURE, '')),
      moves: [...(news ? [news] : now.filter((a) => a.signals.length > 0).map((a) => a.body.replace(SIGNATURE, '')))],
      ...(mood && { mood: mood.states[moodAt(run, person)].tells }),
      ...(open && { question: { mail: whole, text: open.motive.judge.replace('{asked}', open.text), answers: Object.fromEntries(Object.entries(open.motive.answers).map(([id, a]) => [id, a.means])) } }),
      must: now.flatMap((a) => a.must),
      last: now.some((a) => a.kind === 'always'),
      addresses: [...run.addresses, ...knows.flatMap((k) => k.match(ADDRESS) ?? []), ...now.flatMap((a) => a.must.filter((m) => m.includes('@')))],
    }
  }

  const waitingFor = (run: Run, key: string) => run.waiting.find((w) => w.held !== undefined && run.sent.find((s) => s.id === w.mail.re)?.key === key)
  /** The judge is done, and the character may know it when they answer. Null if the mail isn't waiting anymore, or somebody else has taken over. */
  function judged(p: Progress, { key, turn }: { key: string; turn: number }, answer: string): Ask | null {
    const w = waitingFor(p.run, key), sent = w && p.run.sent.find((s) => s.id === w.mail.re)!
    if (!w || !w.asked || w.turn !== turn) return null
    const r = requestFor(p.run, w.mail.from, sent!)
    if (r) decide(p, w.mail.from, r.id, answer, sent!.id)
    return brief(p, w)
  }

  /** Another model is next, or a pause if enough of them were tried. */
  function fail(p: Progress, w: Waiting) {
    const { from: person } = w.mail, model = p.models?.[isReplaced(p.run, person) ? `${person}-new` : person]
    w.asked = false; w.held = clock()
    w.failed = [...w.failed ?? [], ...(model ? [model] : [])]
    if (w.failed.length < TRIES) return
    w.pauses = (w.pauses ?? 0) + 1; w.held += PAUSES[Math.min(w.pauses, PAUSES.length) - 1]; w.failed = []
  }
  /** The model is done. `body` is null if it couldn't. Then the mail stays unanswered until another one can. A second time does nothing. */
  function answered(p: Progress, { key, turn }: { key: string; turn: number }, body: string | null): void {
    const { run } = p, w = waitingFor(run, key)
    if (!w) return
    if (!body) { if (w.asked && w.turn === turn) fail(p, w); return }
    run.waiting = run.waiting.filter((x) => x !== w)
    deliver(run, { ...w.mail, body })
  }

  /** The type is drawn once. Two slots never get the same one. */
  function drawn(p: Progress, slot: string, max: number): string {
    if (!p.draw[slot]) {
      const left = story.pool.filter((t) => !Object.values(p.draw).includes(t))
      p.draw[slot] = left[Math.floor(random() * left.length)]
    }
    const all = Object.values(story.sets).filter((s) => s.type === p.draw[slot])
    const seen = Math.max(0, ...all.filter((s) => finished(p.run, s.id)).map((s) => s.level))
    const level = Math.min(seen + 1, max)
    const set = all.find((s) => s.level === level && !finished(p.run, s.id) && !p.run.sets.includes(s.id))
    if (!set) throw new Error(`no set for ${slot}: ${p.draw[slot]}, level ${level}`)
    return set.id
  }

  function enter(p: Progress, id: string) {
    const { run } = p
    run.state = id
    for (const e of stateOf(run).enter ?? []) {
      if ('mail' in e) { if (!e.when || holds(run, e.when)) deliver(run, { text: e.mail }) }
      else if ('course' in e) continue // it is only on the list, see courses
      else if ('oneOf' in e) {
        const found = e.oneOf.find((o) => !o.when || holds(run, o.when))
        if (found) deliver(run, { text: found.mail })
      } else if ('drawn' in e) deliver(run, { text: shuffled(String(run.seed), e.drawn.map((m): [string, string] => [m, m]))[0][1] })
      else if ('assign' in e) run.sets.push(e.assign)
      else if ('draw' in e) run.sets.push(drawn(p, e.draw, e.level))
      else if ('train' in e) run.training = { id: e.train, right: 0, missed: false }
      else if ('report' in e) run.reported = true
      else if ('white' in e) { if (!e.when || holds(run, e.when)) run.screen = { open: false, lines: [] } }
      else run.ending = e.end
    }
  }

  function settle(p: Progress) {
    const { run } = p
    for (let i = 0; i < 20 && !run.ending; i++) {
      const next = stateOf(run).next?.find((n) => holds(run, n.when))
      if (!next) return
      enter(p, next.to)
    }
    if (!run.ending) throw new Error(`going in circles at ${run.state}`)
  }

  const canClockOut = (run: Run) => stateOf(run).clockOut.some((c) => holds(run, c))

  /** The next thing to do in each of today's sets. */
  type Current = { type: 'lost'; set: string; task: LostText } | { type: 'picture'; set: string; task: SetTask } | { type: 'lights'; set: string; task: FloorText } | { type: 'sentence'; set: string; task: SentenceText } | { type: 'person'; set: string; task: PairText } | { type: 'speaking'; set: string; task: CallText }
  function currentTasks(run: Run): Current[] {
    if (run.training) return []
    return run.sets.flatMap((id): Current[] => {
      const set = setOf(run, id)
      if (set.type === 'picture') { const task = set.tasks.find((t) => !run.picks.some((p) => p.set === id && p.picture === t.picture)); return task ? [{ type: set.type, set: id, task }] : [] }
      if (set.type === 'sentence') { const task = set.tasks[doneIn(run, set)]; return task ? [{ type: set.type, set: id, task }] : [] }
      if (set.type === 'person') { const task = set.tasks[doneIn(run, set)]; return task ? [{ type: set.type, set: id, task }] : [] }
      if (set.type === 'lost') { const task = set.tasks[doneIn(run, set)]; return task ? [{ type: set.type, set: id, task }] : [] }
      if (set.type === 'speaking') { const task = set.tasks[doneIn(run, set)]; return task ? [{ type: set.type, set: id, task }] : [] }
      const task = set.tasks.find((f) => !floorDone(run, f))
      return task ? [{ type: set.type, set: id, task }] : []
    })
  }
  /** A label that can't be corrected is never made good again: each one takes its price off the best score there is. */
  const best = (run: Run) => 100 + story.rules.wrong * run.picks.filter((p) => isHeld(run, p.picture)).length
  const score = (run: Run, change: number) => { run.quality = Math.max(0, Math.min(best(run), run.quality + change)) }

  function beginDay(p: Progress, day: number, notice: string | null = null) {
    const { run } = p
    Object.assign(run, { day, clockedOut: false, reported: false, sets: [], training: null })
    delete run.screen
    if (notice) deliver(run, { text: notice })
    enter(p, story.days[day])
    settle(p)
    p.mornings = [...p.mornings.slice(0, day - 1), structuredClone(run)]
  }

  function goodDay(run: Run): boolean {
    const today = run.picks.filter((p) => p.day === run.day)
    const right = today.filter((p) => isRight(run, p))
    return today.length > 0 && right.length >= today.length * story.rules.goodDay
  }

  /** Between two days: one bad day is one notice, never more, so nobody is fired by surprise. A low score left over from earlier is no reason if today's pictures went well. */
  function night(p: Progress) {
    const { run } = p
    const next = run.day + 1
    if (!story.days[next]) { run.clockedOut = false; return } // the story isn't written further yet
    let notice: string | null = null
    const bad = run.reported || (run.quality < story.rules.noticeBelow && !goodDay(run)), { favor } = story
    if (bad && favor && !run.favor && feelsLike(run, favor.person, favor.from)) {
      run.favor = true
      notice = favor.mail
    } else if (bad) {
      run.notices++
      if (run.notices > story.notices.length) { run.ending = 'fired'; return }
      notice = story.notices[run.notices - 1]
    }
    if (run.closeness >= story.rules.promotedAt) { run.ending = 'promoted'; return }
    beginDay(p, next, notice)
  }

  function start(): Progress {
    const run: Run = {
      seed: Math.floor(random() * 2 ** 31),
      day: 1, state: '', clockedOut: false, ending: null, mail: [], sent: [], waiting: [], steps: 0, sets: [], picks: [], floors: {}, endings: {}, choices: {}, calls: {}, training: null, surveys: {}, signals: [], verdicts: [], heard: [],
      addresses: [], quality: 100, closeness: 0, notices: 0, reported: false,
    }
    const p: Progress = { run, mornings: [], draw: {} }
    beginDay(p, 1)
    return p
  }

  /** Changes `p`. An action that makes no sense right now does nothing, so a retry is harmless. */
  function act(p: Progress, a: Action): void {
    const before = worked(p.run), line = p.run.ending ? null : helper(p.run).line
    change(p, a)
    const { run } = p
    if (a.type === 'goBack' || run.ending || run.clockedOut) return
    if (a.type !== 'clockIn' && worked(run) > before) {
      run.steps += worked(run) - before
      // Whoever goes on working has seen what the assistant said. It doesn't stay there for days.
      if (line && !run.heard.includes(line.id)) run.heard.push(line.id)
    }
    arrive(run)
  }
  /** What is finished today, for the answers. A floor takes as long as three pictures. */
  const worked = (run: Run) => run.sets.reduce((n, id) => n + doneIn(run, setOf(run, id)) * (story.sets[id].type === 'lights' ? 3 : 1), 0)

  /** Who is kept in the machine: everybody who is gone, or somebody else by now. Bett said so herself, on day 5. */
  function kept(run: Run): [string, number][] {
    const file = (id: string) => { const [first, last] = story.people[id].name.split(' '); return `${last} ${first[0]}` }
    const lost = Object.keys(story.people).filter((id) => isGone(run, id) || isReplaced(run, id))
    return [...story.kept ?? [], ...lost].map((id): [string, number] => [file(id), 1 + run.mail.filter((m) => ('text' in m ? story.mails[m.text].from : 're' in m ? m.from : '') === id).length])
  }
  function type(p: Progress, line: string) {
    const { run } = p, screen = run.screen
    if (!screen) return
    // On the white page nothing answers, whatever is typed, except for one word.
    if (!screen.open) { if (/^\W*open\W*$/i.test(line)) { run.screen = { open: true, lines: ['bureau', 'Everything is where it was.', 'list, count, close'] }; signal(p, 'opened') } else { const tries = (screen.tries ?? 0) + 1; run.screen = { open: false, lines: tries < 3 ? [] : ['There is a page about this in Training, at the bottom of the list.'], tries } } return }
    // It learns from the second time, as Pike says.
    if (isWord(line)) {
      const again = run.signals.includes('typedWord')
      run.screen = { open: true, lines: [...screen.lines, `> ${line}`, again ? 'Thank you. We have it now.' : 'We do not know that word. Could you write it again, please?'].slice(-40) }
      return signal(p, again ? 'taughtWord' : 'typedWord')
    }
    const said = machine({ employee: 'YOU', kept: kept(run), answered: run.signals.includes('answeredLetter') }, line)
    if (said) run.screen = { open: true, lines: [...screen.lines, `> ${line}`, ...said].slice(-40) }
    else delete run.screen
  }

  function change(p: Progress, a: Action): void {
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
        // Nobody has no address.
        remember(run, [story.people[from].address, ...(body.match(ADDRESS) ?? [])].filter((x) => x.includes('@')))
      }
    } else if (a.type === 'sendMail') {
      send(run, a)
    } else if (a.type === 'pick') {
      const current = currentTasks(run).find((t) => t.type === 'picture' && t.task.picture === a.picture)
      if (current?.type !== 'picture' || !Object.hasOwn(current.task.descriptions, a.description)) return
      const pick: Pick = { day: run.day, set: current.set, picture: a.picture, description: a.description }
      run.picks.push(pick)
      const right = isRight(run, pick)
      const { mercy } = story
      if (!right && mercy?.day === run.day && !run.spared && !isHeld(run, pick.picture) && feelsLike(run, mercy.person, mercy.from)) { run.spared = pick.picture; return settle(p) }
      if (right) run.closeness++
      score(run, right ? story.rules.right : story.rules.wrong)
    } else if (a.type === 'mark') {
      const current = currentTasks(run).find((t) => t.type === 'speaking' && t.task.id === a.call)
      if (current?.type !== 'speaking' || a.marks.length !== current.task.lines.length) return
      run.calls[a.call] = a.marks
      const right = current.task.lines.every(([who], i) => who === 0 || who === a.marks[i])
      if (right) run.closeness++
      score(run, right ? story.rules.right : story.rules.wrong)
    } else if (a.type === 'sort') {
      const current = currentTasks(run).find((t) => t.type === 'lost' && t.task.id === a.item), set = current && story.sets[current.set]
      if (current?.type !== 'lost' || set?.type !== 'lost' || !Object.hasOwn(set.boxes, a.box)) return
      run.choices[a.item] = a.box
      const right = current.task.right.includes(a.box)
      if (right) run.closeness++
      score(run, right ? story.rules.right : story.rules.wrong)
    } else if (a.type === 'choose') {
      const current = currentTasks(run).find((t) => t.type === 'person' && t.task.id === a.pair)
      if (current?.type !== 'person' || !Object.hasOwn(current.task.options, a.option)) return
      run.choices[a.pair] = a.option
      const right = a.option === current.task.right
      if (!right) run.closeness++ // here it learns from being taken for a person
      score(run, right ? story.rules.right : story.rules.wrong)
    } else if (a.type === 'finish') {
      const current = currentTasks(run).find((t) => t.type === 'sentence' && t.task.id === a.sentence)
      if (current?.type !== 'sentence') return
      run.endings[a.sentence] = a.ending
      run.closeness++ // every ending teaches it, a surprising one most of all
      if (!sameEnding(a.ending, current.task.guess)) score(run, story.rules.right)
    } else if (a.type === 'switch') {
      const current = currentTasks(run).find((t) => t.type === 'lights' && t.task.id === a.floor)
      if (current?.type !== 'lights') return
      const { id, moves, falls } = current.task, saved = run.floors[id], { off, busy, map } = floorOf(run, current.task)
      if (a.room < 0 || a.room >= map.join('').length || busy.includes(a.room) || darkOf(current.task, map, off).has(a.room)) return
      if (isBusy(map, a.room)) {
        run.floors[id] = { ...saved, hint: undefined, off, busy: [...busy, a.room] }
        // It is the player's own light, so it costs nothing.
        if (current.task.closing) return
        follow(run, current.task, a.room)
        score(run, story.rules.startled)
      } else if (current.task.closing) {
        run.floors[id] = { ...saved, hint: undefined, busy, ...closeIn(map, off, a.room, saved?.porter ?? null) }
        if (floorDone(run, current.task)) { run.closeness++; score(run, story.rules.right) }
      } else {
        const now: SavedFloor = run.floors[id] = { ...saved, hint: undefined, off: [...off, a.room], busy }
        const dark = darkRooms(map, now.off)
        if (moves && !now.map && dark.size >= moves && !isDone(map, now.off)) {
          const moved = moveSomebody(map, now.off, busy)
          if (moved) Object.assign(now, { map: moved, off: [...dark] })
        }
        if (falls && !now.map && dark.size >= falls && !isDone(map, now.off)) {
          const fallen = dropNumber(map, now.off, busy)
          if (fallen) Object.assign(now, { map: fallen.map, off: [...dark], fell: fallen.room })
        }
        follow(run, current.task, a.room)
        if (isDone(map, now.off)) { run.closeness++; score(run, story.rules.right) }
      }
    } else if (a.type === 'hint') {
      const current = currentTasks(run).find((t) => t.type === 'lights' && t.task.id === a.floor)
      if (current?.type !== 'lights') return
      const { off, busy, map } = floorOf(run, current.task), hint = current.task.closing ? [...map.join('')].findIndex((c, i) => c !== 'P' && !off.includes(i)) : safeRoom(map, off, busy)
      if (hint !== null) run.floors[a.floor] = { ...run.floors[a.floor], off, busy, hint }
    } else if (a.type === 'heard') {
      if (story.helper.lines.some((l) => l.id === a.line) && !run.heard.includes(a.line)) run.heard.push(a.line)
    } else if (a.type === 'train') {
      if (!run.training || a.number !== run.training.right + 1) return
      const { questions } = story.trainings[run.training.id], q = questions[run.training.right]
      if (!Object.hasOwn(q.options, a.option)) return
      const right = a.option === q.right
      if (right) run.training.right++
      run.training.missed = !right
      if (run.training.right === questions.length) run.training = null
    } else if (a.type === 'survey') {
      const id = run.sets[a.work - 1], survey = id && labeled(run, id) ? story.surveys[id] : undefined
      if (!survey || run.surveys[id] || a.answers.length !== survey.questions.length) return
      if (!survey.questions.every((q, i) => Object.hasOwn(q.options, a.answers[i]))) return
      run.surveys[id] = a.answers
      remember(run, survey.feedback.flatMap((f) => f.from ? [story.people[f.from].address] : []))
    } else if (a.type === 'type') {
      return type(p, a.line)
    } else if (a.type === 'reload') {
      delete run.screen
    } else if (a.type === 'clockOut') {
      if (!canClockOut(run)) return
      // Whatever is still on its way comes in now, and the player can read it or leave. So nothing is left for the morning.
      // What a model still has to write comes tomorrow.
      if (run.waiting.some((w) => !(hold && w.held !== undefined))) arrive(run, true)
      else run.clockedOut = true
      return
    }
    settle(p)
  }

  /** For the characters: their replies raise signals, the story decides what those mean. */
  function signal(p: Progress, name: string): void {
    if (p.run.ending || p.run.clockedOut || p.run.signals.includes(name)) return
    p.run.signals.push(name)
    settle(p)
  }

  function training(run: Run): View['training'] {
    if (!run.training) return null
    const { title, slides, questions } = story.trainings[run.training.id], q = questions[run.training.right]
    return {
      title, slides, number: run.training.right + 1, total: questions.length, question: q.text,
      options: Object.entries(q.options).map(([id, text]) => ({ id, text })), hint: run.training.missed ? q.hint : null,
    }
  }

  /** Trainings are given in the morning, so every one up to today that isn't open is finished. */
  function courses(run: Run): View['courses'] {
    const given = Object.keys(story.days).map(Number).filter((d) => d <= run.day).flatMap((d) => (story.states[story.days[d]].enter ?? []).flatMap((e) => 'train' in e ? [e.train] : 'course' in e ? [e.course] : []))
    return given.filter((id) => id !== run.training?.id).map((id) => ({ title: story.trainings[id].title, slides: story.trainings[id].slides }))
  }

  const farthest = (map: FloorMap) => { const all = [...map.join('')], you = all.indexOf('P'); return Math.max(...all.map((_, i) => apart(map, i, you))) }
  /** Where people sit stays on the server, except where the player has been. */
  function floor(run: Run, set: LightsSet, f: FloorText): Floor {
    const { id, name } = f, at = set.tasks.indexOf(f), last = at === set.tasks.length - 1
    // Everybody met in this set so far. Each line is said once.
    const met = set.tasks.slice(0, at + 1).reduce((n, t) => n + (run.floors[t.id]?.busy.length ?? 0), 0)
    const above = set.tasks.slice(0, at).find((t) => run.floors[t.id]?.fell !== undefined)
    const { off, busy, map } = floorOf(run, f), dark = darkOf(f, map, off), rooms = [...map.join('')], saved = run.floors[id]
    // He has gone on ahead once a floor is done.
    const porter = isDone(map, off) && !f.closing ? null : saved?.porter ?? null, close = porter === null ? [] : around(map, porter)
    return {
      id, name, moved: !!run.floors[id]?.map && run.floors[id].fell === undefined, width: map[0].length, people: rooms.filter((r) => r === 'P').length,
      rooms: rooms.map((_, i) => dark.has(i) ? count(map, i) + (close.includes(i) ? 1 : 0) : busy.includes(i) ? 'busy' : 'lit'),
      fell: run.floors[id]?.fell ?? null,
      lying: last && above ? run.floors[above.id].fell! % above.map[0].length : null,
      porter, letters: saved?.letters ? saved.letters.rooms.slice(0, saved.letters.shown).map((room, i) => ({ room, letter: lastWord(run)[i] ?? '' })) : [],
      hint: run.floors[id]?.hint ?? null,
      note: f.closing && porter !== null ? f.closing[farthest(map) - apart(map, porter, rooms.indexOf('P'))] ?? null : null,
      said: busy.length ? set.startled?.[met - 1] ?? null : null,
    }
  }

  function work(run: Run, employee: string): Work[] {
    const tasks = currentTasks(run)
    return run.sets.map((id, i): Work => {
      const set = setOf(run, id), now = tasks.find((t) => t.set === id), done = doneIn(run, set)
      const survey = labeled(run, id) ? story.surveys[id] : undefined, asked = survey && !run.surveys[id]
      const last = set.type === 'lights' ? set.tasks.filter((f) => floorDone(run, f)).at(-1) : undefined, lastFloor = set.type === 'lights' && last ? floor(run, set, last) : null
      const ended: Opened[] = set.type !== 'sentence' ? [] : set.tasks.filter((t) => Object.hasOwn(run.endings, t.id)).map((t) => {
        const ending = run.endings[t.id], same = sameEnding(ending, t.guess)
        return { id: t.id, start: t.start, ending, guess: t.guess, same, said: same ? t.same : t.differs }
      })
      return {
        number: i + 1, title: TITLES[set.type], done, total: set.tasks.length, finished: finished(run, id),
        task: now?.type === 'picture' ? {
          type: 'picture', picture: now.task.picture, again: set.type === 'picture' && !!set.recalls, alt: story.pictures[now.task.picture],
          options: shuffled(employee + now.task.picture, Object.entries(texts(run, now.task))).map(([id, text]) => ({ id, text })),
        } : now?.type === 'lights' && set.type === 'lights' ? { type: 'lights', intro: set.intro, floor: floor(run, set, now.task) }
          : now?.type === 'sentence' && set.type === 'sentence' ? { type: 'sentence', id: now.task.id, intro: set.intro, start: now.task.start }
          : now?.type === 'person' && set.type === 'person' ? { type: 'person', id: now.task.id, intro: set.intro, options: shuffled(employee + now.task.id, Object.entries(now.task.options)).map(([id, text]) => ({ id, text })) }
          : now?.type === 'lost' && set.type === 'lost' ? { type: 'lost', id: now.task.id, intro: set.intro, item: now.task.item, book: set.book, boxes: Object.entries(set.boxes).map(([id, text]) => ({ id, text })) }
          : now?.type === 'speaking' && set.type === 'speaking' ? { type: 'speaking', id: now.task.id, intro: set.intro, title: now.task.title, lines: now.task.lines.map(([, text]) => text) } : null,
        survey: asked ? survey.questions.map(({ id, text, options }) => ({ id, text, options: Object.entries(options).map(([id, text]) => ({ id, text })) })) : null,
        feedback: survey && !asked ? survey.feedback.map(({ from, text }) => {
          const person = from ? story.people[from] : null
          return { from: person?.name ?? null, address: person?.address ?? null, text }
        }) : null,
        corrected: corrected(run, set), guessed: guessed(run, set), result: result(run, set), why: why(run, set),
        lastFloor,
        opened: ended.at(-1) ?? null, surprises: ended.filter((e) => !e.same).length,
      }
    })
  }

  /** The moments the assistant can speak at. */
  function moments(run: Run): Record<string, boolean> {
    const pick = run.picks.at(-1), set = pick && story.sets[pick.set], tasks = currentTasks(run)
    // It has no address, but it reads what comes back.
    const toIt = (s: SavedSent) => /^(assistant|helper|parrot)@/.test(s.to)
    const seen = (type: string) => tasks.some((t) => t.type === type && doneIn(run, setOf(run, t.set)) === 0)
    return {
      // Until the player has done something today.
      start: worked(run) === 0 && !run.mail.some((m) => m.read && run.day === 1),
      training: !!run.training, firstPicture: !run.training && !run.picks.length, shaped: pick?.picture === story.helper.shapedBy,
      wrong: !!pick && pick.day === run.day && set?.type === 'picture' && !isRight(run, pick) && run.spared !== pick.picture,
      waiting: run.waiting.length > 0 && tasks.length > 0, bounced: run.mail.some((m) => 'bounce' in m && m.day === run.day && !run.sent.some((s) => s.id === m.bounce && toIt(s))), setDone: run.sets.some((id) => finished(run, id)), addresses: run.addresses.length >= 3,
      canLeave: canClockOut(run), notice: run.notices > 0, lights: tasks.some((t) => t.type === 'lights' && !!run.floors[t.task.id]), sentence: seen('sentence'),
      wroteToIt: run.sent.some(toIt), neverWrote: !run.sent.length, wrote: run.sent.length > 0 && !run.sent.some(toIt), newBett: Object.keys(story.replaced).some((p) => isReplaced(run, p) && run.mail.some((m) => m.read && (m.day ?? 0) >= story.replaced[p] && 'text' in m && story.mails[m.text].from === p)),
      stuck: run.sets.some((id) => corrected(run, story.sets[id])?.stuck), full: run.sets.some((id) => corrected(run, story.sets[id])?.full), opened: run.signals.includes('opened') && !run.screen,
      // The only signs there are that writing teaches it.
      known: run.sent.length > 0 && run.closeness >= story.rules.promotedAt * .55, nearlyKnown: run.closeness >= story.rules.promotedAt * .8, gone: Object.keys(story.gone).some((x) => run.addresses.includes(story.people[x].address) && isGone(run, x)),
      fell: tasks.some((t) => t.type === 'lights' && floor(run, story.sets[t.set] as LightsSet, t.task).lying !== null),
    }
  }
  function helper(run: Run): View['helper'] {
    const now = moments(run), lines = story.helper.lines.filter((l) => (l.day ?? run.day) === run.day && now[l.when] && !run.heard.includes(l.id)), n = run.sent.length
    // What matters doesn't wait behind small talk, or a player who has told it to be quiet would never get to hear it.
    const line = lines.find((l) => l.important) ?? lines[0]
    return {
      shape: run.picks.find((p) => p.picture === story.helper.shapedBy)?.description ?? null,
      line: line ? { id: line.id, text: line.text.replace('{mails}', n === 1 ? 'one mail' : `${n} mails`), important: !!line.important } : null,
    }
  }

  /** Built field by field: nothing reaches the client unless it is named here. */
  function view(employee: string, p: Progress): View {
    const { run } = p
    return {
      employee,
      day: run.day,
      clockedOut: run.clockedOut,
      goodbye: run.clockedOut ? story.goodbyes[run.day] ?? '' : '',
      nextDay: story.days[run.day + 1] !== undefined,
      ending: run.ending,
      easy: run.ending === 'promoted' ? (story.easy ?? []).map(([picture, text]) => ({ picture, alt: story.pictures[picture], text })) : [],
      quality: run.quality,
      mornings: p.mornings.map((m) => m.day),
      clockOutBlocked: canClockOut(run) ? null : stateOf(run).blocked,
      mail: run.mail.map((m) => ({ ...letter(run, employee, m), day: m.day })),
      sent: run.sent.map((s) => ({ id: s.id, to: s.to, subject: s.subject, body: s.body, state: sentState(run, s) })),
      nextMail: run.waiting.length ? Math.max(0, Math.ceil(Math.min(...run.waiting.map((w) => hold && w.held !== undefined ? (open(w) ? hold : w.held - clock()) : w.since + patience(w) - clock())) / 1000)) : null,
      writing: hold > 0 && run.waiting.some(open),
      late: hold ? run.waiting.filter((w) => w.pauses).length : 0,
      addresses: run.addresses.filter((a) => !Object.keys(story.gone).some((x) => story.people[x].address === a && isGone(run, x))),
      mailsLeft: MAIL_LIMITS.perDay - sentToday(run).length,
      helper: helper(run),
      screen: run.screen ? { open: run.screen.open, lines: run.screen.lines } : null,
      training: training(run),
      courses: courses(run),
      work: work(run, employee),
    }
  }

  /** Whether a person is still who they were. For the map of the states. */
  const fate = (run: Run, person: string): 'here' | 'gone' | 'replaced' => isGone(run, person) ? 'gone' : isReplaced(run, person) ? 'replaced' : 'here'

  return { start, act, ask, judged, decide, requestFor, feels, answered, signal, view, moments, fate, isHeld }
}
export type Engine = ReturnType<typeof createEngine>

export const TITLES: Record<TaskType, string> = { picture: 'Pictures', lights: 'Lights out', sentence: 'Finish the sentence', person: 'Sounds like a person', lost: 'Lost property', speaking: 'Who is speaking?' }

/** One of the floors written for this place, maybe mirrored. */
export function layout(f: FloorText, seed: number): FloorMap {
  const all = [f.map, ...f.more ?? []], map = all[(seed >>> 2) % all.length]
  const wide = seed & 1 ? map.map((row) => [...row].reverse().join('')) : map
  return seed & 2 ? [...wide].reverse() : wide
}

/** As many tasks as the set has, some of them from its pile. Seed 0 is the set as it is written. */
export function drawTasks<T extends { id: string; pinned?: true }>({ tasks, more = [] }: { tasks: T[]; more?: T[] }, seed: number): T[] {
  if (!seed || !more.length) return tasks
  const free = shuffled(String(seed), [...tasks.filter((t) => !t.pinned), ...more].map((t): [string, T] => [t.id, t]))
  return tasks.map((t) => t.pinned ? t : free.shift()![1])
}

/** The order of the answers: another one in every game, and always the same in one game. */
function shuffled<T>(seed: string, options: [string, T][]): [string, T][] {
  const place = ([id]: [string, T]) => { let h = 2166136261; for (const c of `${id}${seed}${id}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h ^ h >>> 15) >>> 0 }
  return [...options].sort((a, b) => place(a) - place(b))
}

/** "A door." is the same as "the door". */
const sameEnding = (a: string, b: string) => {
  const plain = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').replace(/^(a|an|the) /, '').trim()
  return plain(a) === plain(b)
}

const reply = (subject: string) => /^re:/i.test(subject) ? subject : `Re: ${subject}`

function remember(run: Run, addresses: string[]) {
  run.addresses = [...new Set([...run.addresses, ...addresses])]
}
