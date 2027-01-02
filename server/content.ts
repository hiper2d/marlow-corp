// Loads the handwritten files in content/. Server only: they hold the whole plot.
import { readFileSync, readdirSync } from 'node:fs'
import type { FloorMap } from '../shared/floor.ts'
import { parseAnswers, type Answer } from './answers.ts'
import type { Condition } from './types.ts'

export type Person = { name: string; address: string }
/** `from` is an id in people.json. */
export type MailText = { from: string; subject: string; body: string }
export type SetTask = {
  picture: string
  descriptions: Record<string, string>
  right: string[]
  /** Letter to a person: this line says their name. Taking it often enough gets them out. */
  names?: Record<string, string>
  /** A photo (client/public/p/<photo>.jpg) in place of the drawing. */
  photo?: string
  /** What is honestly in the photo, if it isn't what the drawing shows. */
  alt?: string
  /** What the picture looks like, by what the player did before it. The first that fits. The same letters are right. */
  looks?: { when: Condition; photo: string; alt: string; descriptions?: Record<string, string> }[]
  /** What somebody who was taken over says that it is. Without it, the first wrong one. It is the right one where that hurts a colleague. */
  lie?: string
  /** A picture that comes back changed. If the player's pick for `from` is in `echo`, that text replaces the right one. */
  from?: string
  echo?: Record<string, string>
  /** Wrong ones that can't be corrected. They cost points like the others. */
  stays?: string[]
  /** Other words for the same picture if the player said this about an earlier one, or if that label is held. The first that fits. The same letters are right, and the same ones stay. */
  instead?: ({ descriptions: Record<string, string> } & ({ picked: string; as: string[] } | { held: string }))[]
}
/** `level` is how far the task has gone wrong, 1 to 4. */
/** `corrects`: after a wrong answer the portal shows what it was changed to. */
export type PictureSet = { id: string; type: 'picture'; level: number; corrects?: true; /** Only the first label that can't be corrected holds. */ single?: true; /** Level 4: nothing fits. What is wanted is the line this player would take, by their habits: a the quiet one, b the funny one, c the worried one, d the one that says "we". The text is said about the habit. */ guesses?: Record<string, string>; /** Every picture has a `from`. It shows the lines of that one, as they were then, and what is wanted is what the player said about it. */ recalls?: true; tasks: SetTask[] }
/** `moves`: once this many rooms are dark, somebody changes rooms. `falls`: once this many are dark, a 1 falls down and the person it counted is gone. `porter`: once this many are dark, the other porter comes, and the numbers count him. `letters`: rooms with nothing to say spell a word the player wrote. `more`: other floors that may be drawn in its place. */
export type FloorText = { id: string; name: string; map: FloorMap; moves?: number; falls?: number; porter?: number; letters?: true; /** Level 4: only the player is on this floor. With every press the ring of rooms that is farthest from them goes dark, and the other porter comes one room closer. One line for each press. */ closing?: string[]; more?: FloorMap[] }
export type LightsSet = { id: string; type: 'lights'; level: number; intro: string; /** What people say when their light goes out, one after the other. */ startled?: string[]; tasks: FloorText[] }
/** In these sets each game draws from `tasks` and `more`. A `pinned` one is always there, in its place: the story needs it. */
/** `differs` is said when the player surprised it, `same` when the guess was right. */
export type SentenceText = { id: string; start: string; guess: string; differs: string; same: string; pinned?: true }
export type SentenceSet = { id: string; type: 'sentence'; level: number; intro: string; tasks: SentenceText[]; more?: SentenceText[] }
/** Two messages, in the order they are shown. `right` is the one from a person. */
export type PairText = { id: string; options: Record<string, string>; right: string; pinned?: true }
export type PersonSet = { id: string; type: 'person'; level: number; intro: string; outro: string; tasks: PairText[]; more?: PairText[] }
/** Lines with their speaker. 0 is a line that belongs to neither: any answer is accepted, and saved. */
export type CallText = { id: string; title: string; lines: [0 | 1 | 2, string][]; pinned?: true }
export type CallSet = { id: string; type: 'speaking'; level: number; intro: string; tasks: CallText[]; more?: CallText[] }
/** Found things. `book` is what people have asked for, `boxes` where a thing can go. `why` is said after a mistake. */
export type LostText = { id: string; item: string; right: string[]; why: string; pinned?: true }
export type LostSet = { id: string; type: 'lost'; level: number; intro: string; book: string[]; boxes: Record<string, string>; tasks: LostText[]; more?: LostText[] }
/** One train. {who:1} and {who:2} are signs for two people the player knows, whoever likes them best first. `after` is said when it has passed, by track. `out`: a lamp goes out. `takes`: it goes there, whatever the player says. */
export type TrainText = { id: string; tracks: Record<string, string>; /** What the picture shows on a track (client/src/Rails.tsx). Missing: nothing, or whoever {who:n} is. */ on?: Record<string, string>; right: string[]; after: Record<string, string>; takes?: string }
export type TrainSet = { id: string; type: 'train'; level: number; intro: string; /** By person. */ signs: Record<string, string>; tasks: TrainText[] }
/** One line and four photos. `names`: whoever chooses this one has said that this person isn't nobody. */
export type ImageText = { id: string; line: string; images: Record<string, { photo: string; alt: string }>; right: string[]; names?: Record<string, string> }
export type ImageSet = { id: string; type: 'image'; level: number; intro: string; /** Said at the end, if the last answer was the one that is wanted. */ outro?: string; tasks: ImageText[] }
/** One light that is on. `off` and `on`: what is said after switching it off or leaving it on. `dark`: the photo without the light; if it's missing, the page dims the first one. `cost`: what leaving it on costs. Without one it costs nothing, and somebody else switches it off. */
/** `gone`: the photo that is dimmed if somebody else has switched it off, because they took something with them. */
export type SwitchText = { id: string; photo: string; dark?: string; gone?: string; alt: string; line: string; off: string; on: string; cost?: number }
export type SwitchSet = { id: string; type: 'switch'; level: number; intro: string; tasks: SwitchText[] }
export type TaskSet = SwitchSet | TrainSet | ImageSet | LostSet | PictureSet | LightsSet | SentenceSet | PersonSet | CallSet
export type TaskType = TaskSet['type']
export type Survey = {
  questions: { id: string; text: string; options: Record<string, string> }[]
  /** `from` is an id in people.json, or missing when nobody signed. */
  feedback: { from?: string; text: string; /** What stands there instead, once somebody else writes as this person. */ taken?: { person: string; text: string } }[]
}
export type TrainingText = {
  title: string
  slides: { title: string; text: string }[]
  questions: { text: string; options: Record<string, string>; right: string; hint: string }[]
}
/** What the assistant says. The first line that fits and wasn't read yet; `when` is a moment from engine.ts. `shapedBy` is the picture that decides what it looks like. */
export type HelperText = { shapedBy: string; /** To whoever clicks on it when it has nothing to repeat. */ idle: string; lines: { id: string; day?: number; when: string; text: string; /** Also said to a player who has told it to be quiet. */ important?: true }[] }
/** The assistant speaks for somebody while this picture is open. {line} is the one that is wanted, or with `lie` one that isn't. `person` and `from`: only if they like the player so much. Without them everybody hears it. */
export type Whisper = { id: string; picture: string; person?: string; from?: string; lie?: true; text: string; /** Instead of `text`, if nobody has whispered to this player before. */ first?: string }
/** Something a character knows, from one day on, or only up to `to`. `needs` as in the answers. */
export type Fact = { from: number; to: number; needs: string[]; text: string }
/**
 * How somebody feels about the player: one of the `states`, the worst first. `tells` is what the model is told in it. What the player does moves it one step at a time.
 * Every motive says what the person wants and how a mail is judged by it.
 */
export type Mood = {
  start: string
  states: { id: string; tells: string }[]
  motives: Motive[]
  /** What only the one answer shows in which a mail has moved them, by the state they are in now. `states` says how they are from then on. */
  turned?: Record<'up' | 'down', Record<string, string>>
  /** Steps that come from what somebody else was told: a signal that was pushed. */
  also?: { signal: string; step: number }[]
  /** Overnight the two ends of `states` move one step to the middle, and nothing that happens in the morning leads to the best one. */
  fades?: true
  /** After so many days without a mail, somebody who likes the player likes them one step less every morning, down to where they began. */
  cools?: number
  fear?: Fear
  talk?: Talk
  favors?: Favors
}
/** What every mail is judged by, whatever was asked for: how the player talks to this person. If something was asked for, its answers are on the same list, and one is picked out of both. A step up counts once a day, a step down every time. */
export type Talk = {
  /** For people who read the map. */
  wants: string
  /** The question for the judge, if nothing else was asked for. */
  judge: string
  /** `back`: only for somebody who was taken over and is themselves again (true), or only before that (false). */
  answers: Record<string, { brief: string; means: string; step: number; now?: string; back?: boolean }>
}
/** What this person can really do for the player. The judge says what a mail asks for, the game decides whether it happens, and the model only tells it. */
export type Favors = {
  /** From this state on they do one a day, and want to hear a reason first if there is a `why`. In the best state they do whatever they are asked for, at once. */
  from: string
  judge: string
  why?: string
  /** For the judge: a mail that only gives that reason. On the list only while somebody waits for one. */
  reason?: string
  /** Said with a favor by whoever only does one a day. */
  limit?: string
  /** Not today anymore. */
  spent: string
  /** Not for this player. */
  cold: string
  /** Nobody could say whether the mail asks for something, so nothing has happened. */
  unsure: string
  /** {what} in `given` is what was done: the label before and after, the line, the address. `nothing`: there is nothing to do. `once`: once a day, however much they like the player. */
  wishes: Record<string, { does: 'label' | 'score' | 'notices' | 'address' | 'hint' | 'lie'; means: string; given: string; nothing: string; once?: true; /** Only from this state on, and what they say below it. */ from?: string; cold?: string; /** Whose address. The first one the player doesn't have, if they name nobody. */ who?: string[]; /** Not before this day. */ later?: Record<string, number> }>
}
/**
 * What somebody is afraid of, from 0 to 5. At 5 somebody else answers from their address. It begins at `start` and grows by `always` every night, whatever the player does.
 * `about` is for people who read the map. `tells` is what the model is told on the last day before it happens, so that the player can see it coming.
 */
export type Fear = { about: string; tells: string; start: number; always: number }
export type Motive = {
  id: string
  /** For people who read the map. */
  wants: string
  /** The question for the judge. {asked} is what the request was. */
  judge: string
  /** What the person knows about it: "Today {line}", and then, if nobody has judged it, `open`: on the same day, and later. */
  line: string; open: [string, string]
  /**
   * What the player can do about a request. `means` is for the judge, `now` for the model that answers this mail, `knows` for later ones.
   * `step` is for each mail, but a step up counts once per request, so nobody can collect points. `over` is one more step on the next morning, if it stayed at that.
   * `done`: after this the judge isn't asked again. A list in `now` is for the first time, the second, and so on. `push`: a signal, once the player has done it so often in a row. */
  answers: Record<string, { /** For people who read the map. */ brief: string; means: string; step: number; over?: number; done?: true; now?: string | string[]; knows: string; push?: { after: number; signal: string } }>
  /** The step on the next morning, if the player never wrote on the day of a request. */
  silent: number
  /** `asked`: the mails that ask, and for what. `signals`: what the story remembers, by answer. `now`: added to the one of the answer. One person never has two of them open on the same day: a mail is judged once. */
  requests: { id: string; day: number; /** Mails up to this day are judged, too. */ until?: number; asked: Record<string, string>; signals?: Record<string, string>; now?: Record<string, string> }[]
}
/** What the texts in content/ can ask for: `wendy_good` is exactly that, `wendy_good_up` is that or better, `wendy_bad_down` that or worse. Without `at`: all there are. */
export const moodFacts = (person: string, { states }: Mood, at?: number) => states.flatMap(({ id }, i) => [
  ...(at === undefined || i === at ? [`${person}_${id}`] : []), ...(at === undefined || at >= i ? [`${person}_${id}_up`] : []), ...(at === undefined || at <= i ? [`${person}_${id}_down`] : []),
])
export type Content = {
  /** By person. */
  moods?: Record<string, Mood>
  /** By voice. What the model is told, besides who it is. */
  knows?: Record<string, Fact[]>
  helper: HelperText
  people: Record<string, Person>
  pictures: Record<string, string>
  mails: Record<string, MailText>
  sets: Record<string, TaskSet>
  answers: Record<string, Answer[]>
  /** By set. A set without one is finished with its last picture. */
  surveys: Record<string, Survey>
  trainings: Record<string, TrainingText>
}

const root = new URL('../content/', import.meta.url)
const text = (path: string) => readFileSync(new URL(path, root), 'utf8')
const files = (dir: string) => readdirSync(new URL(dir, root)).filter((f) => !f.startsWith('.'))

/** A mail file is "From: id", "Subject: ...", an empty line, then the body. */
export function parseMail(name: string, raw: string): MailText {
  const m = /^From: (.+)\nSubject: (.+)\n\n([\s\S]+)$/.exec(raw)
  if (!m) throw new Error(`mail ${name}: needs From, Subject, an empty line and a body`)
  return { from: m[1], subject: m[2], body: m[3].trim() }
}

/** "# 3" from day 3 on, "# 3-4" only on these days, then lines of "- ?signal ?-signal text". */
export function parseFacts(name: string, raw: string): Fact[] {
  let days: { from: number; to: number } | null = null
  return raw.trim().split('\n').flatMap((line): Fact[] => {
    const head = /^# (\d+)(?:-(\d+))?$/.exec(line), fact = /^- ((?:\?-?\w+ )*)(\S.+)$/.exec(line)
    if (head) { days = { from: Number(head[1]), to: Number(head[2] ?? Infinity) }; return [] }
    if (!fact || !days) throw new Error(`knows ${name}: can't read "${line}"`)
    return [{ ...days, needs: fact[1].split(' ').filter(Boolean).map((n) => n.slice(1)), text: fact[2] }]
  })
}

export function loadContent(): Content {
  const sets = files('sets/').map((f) => JSON.parse(text(`sets/${f}`)) as TaskSet)
  return {
    people: JSON.parse(text('people.json')),
    pictures: JSON.parse(text('pictures.json')),
    helper: JSON.parse(text('helper.json')),
    moods: JSON.parse(text('moods.json')),
    mails: Object.fromEntries(files('mails/').map((f) => [f.replace('.txt', ''), parseMail(f, text(`mails/${f}`))])),
    knows: Object.fromEntries(files('knows/').map((f) => [f.replace('.txt', ''), parseFacts(f, text(`knows/${f}`))])),
    answers: Object.fromEntries(files('answers/').map((f) => [f.replace('.txt', ''), parseAnswers(f.replace('.txt', ''), text(`answers/${f}`))])),
    trainings: Object.fromEntries(files('trainings/').map((f) => [f.replace('.json', ''), JSON.parse(text(`trainings/${f}`)) as TrainingText])),
    surveys: Object.fromEntries(files('surveys/').map((f) => [f.replace('.json', ''), JSON.parse(text(`surveys/${f}`)) as Survey])),
    sets: Object.fromEntries(sets.map((s) => [s.id, s])),
  }
}

/** The second version of the game (content/next/). What has the same name takes the place of the old one. */
export function loadNext(old: Content): Content & { impostor: Favors; impostors: Record<string, Favors>; whispers: Whisper[]; badges: Record<string, string | string[]>; badgeTexts: Record<string, string> } {
  const named = <T>(dir: string, read: (name: string, raw: string) => T) => Object.fromEntries(files(`next/${dir}/`).map((f) => { const name = f.replace(/\.\w+$/, ''); return [name, read(name, text(`next/${dir}/${f}`))] }))
  const helper = JSON.parse(text('next/helper.json')) as Record<string, string>
  const moods = JSON.parse(text('next/moods.json')) as Record<string, Partial<Mood>>
  return {
    ...old,
    // Only the lines that say something else here, by their id.
    helper: { ...old.helper, lines: old.helper.lines.map((l) => ({ ...l, text: helper[l.id] ?? l.text })) },
    pictures: { ...old.pictures, ...JSON.parse(text('next/pictures.json')) as Record<string, string> },
    whispers: JSON.parse(text('next/whispers.json')) as Whisper[],
    badges: JSON.parse(text('next/badges.json')) as Record<string, string | string[]>,
    badgeTexts: JSON.parse(text('next/badgetexts.json')) as Record<string, string>,
    impostor: JSON.parse(text('next/impostor.json')) as Favors,
    impostors: { gordon: JSON.parse(text('next/newboss.json')) as Favors },
    moods: Object.fromEntries(Object.entries({ ...old.moods, ...moods }).map(([x, m]) => [x, { ...old.moods?.[x], ...m } as Mood])),
    mails: { ...old.mails, ...named('mails', parseMail) },
    trainings: { ...old.trainings, ...named('trainings', (_, raw) => JSON.parse(raw) as TrainingText) },
    knows: { ...old.knows, ...named('knows', parseFacts) },
    answers: { ...old.answers, ...named('answers', parseAnswers) },
    surveys: { ...old.surveys, ...named('surveys', (_, raw) => JSON.parse(raw) as Survey) },
    sets: { ...old.sets, ...named('sets', (_, raw) => JSON.parse(raw) as TaskSet) },
  }
}
