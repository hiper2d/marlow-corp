// What a story is made of, and what a save holds. Only types; engine.ts does the work.
import type { FloorMap } from '../shared/floor.ts'
import type { Question } from './judge.ts'
import type { Content, Favors, TaskType, Whisper } from './content.ts'

export type Condition =
  | { read: string } // a mail from content/mails, by file name
  | { setDone: string } // the survey included, if the set has one
  | { workDone: true } // all of today's sets
  | { sets: number } // so many of today's sets
  /** Raised by a character's reply. Never the only way out of a state. */
  | { signal: string }
  | { wroteTo: string; today?: string[] } // a person. `today`: in a mail of today with one of these words in it
  | { picked: string; as: string[] } // a picture, and descriptions of it
  | { got: string } // a mail from content/mails, read or not
  | { trained: string } // a training that not everybody gets, and it is finished
  | { chose: string; as: string[] } // a pair of messages, and which one the player took for a person's
  | { said: string; as: string[] } // a person, and how the judge took a mail to them on an earlier day
  | { mood: string; from?: string; to?: string; yesterday?: true } // a person, and how they feel about the player: this or better, this or worse. `yesterday`: on the evening before, because the best feelings are gone in the morning
  | { held: string } // a picture whose label could not be corrected
  | { loose: string } // a picture that has its label, and nothing holds it
  | { taken: string } // a person who was taken, by their fear or by a label: somebody else answers now
  | { routed: string } // a train took this person's track today
  | { named: string; from: number } // a person, and how many times the player has taken a line that says their name
  | { scoreBelow: number } // the quality score, in percent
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
  | { free: string; when?: Condition } // somebody who was replaced is back
  | { take: string; when?: Condition } // a label has cost somebody: from this morning on somebody else writes from their address. Only in the first state of a day, before its mails
  | { train: string; when?: Condition } // a training, by id. It has to be done before the set.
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
  edition?: 2
  /** Voice to the name of the prompt and the facts that it has in this version. */
  as?: Record<string, string>
  /** Who has a life of their own (content/next/prompts/alive.txt): they make up their private life and keep to it, and get no scripted notes, except for words that the player needs. With the models that fit their voice, the best first. */
  alive?: Record<string, string[]>
  /** From this day on the assistant also says things of its own, if there is a model (remarks.ts). */
  remarks?: { from: number }
  /** Day number to the state it starts in. */
  days: Record<number, string>
  states: Record<string, State>
  /** By day: what the portal says after clocking out. */
  goodbyes: Record<number, string>
  /** By day: a photo under it, and the line that the form has for it. The first that fits. */
  closing?: Record<number, { when?: Condition; photo: string; alt: string; text: string }[]>
  /** Mails for the first and second notice. The third notice is being fired. */
  notices: [string, string]
  /** The first bad night is forgiven if this person feels like this or better. The mail comes in place of the notice. */
  favor?: { person: string; from: string; mail: string }
  /** On this day one wrong label costs nothing and isn't corrected, if this person feels like this or better. If they feel like `grudge` or worse, they say what each correction costs them. */
  /** People whose address every player has from the start. */
  offices?: string[]
  mercy?: { person: string; from: string; grudge: string; day: number }
  /** Person to the photo on their badge. `person-scared` is for the day before they are taken, `person-new` is what it shows once somebody else writes as them. Of several photos every game has one. */
  badges?: Record<string, string | string[]>
  /** What one sees on them, by the same keys, for whoever can't see the photo. */
  badgeTexts?: Record<string, string>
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
  /** Person to the first day of their automatic reply: from then on nobody writes for them, and it comes once a day. */
  away?: Record<string, number>
  /** No mail may name somebody who works here, except the one it is for. `notice`: the mail that comes at once, the first time. `people`: everybody who counts, with the name that people use. `capital`: names that are also words. `known`: words by which one can tell who is meant without the name. */
  names?: { notice: string; training: string; people: Record<string, string>; capital: string[]; known: Record<string, string[]> }
  /** Person to the day somebody else took over the address. Nothing the first one would have said is said after that. */
  replaced: Record<string, number>
  /** Mails that came on the day somebody was replaced and are still from the first one. They keep the old photo. */
  lastWords?: string[]
  /** Only if this is true. The new voice is then `person-new` in `voices`, because the old one may speak on the same day. */
  replacedWhen?: Record<string, Condition>
  /** Person to when they are gone: mail bounces, the address is forgotten, and their old mails are from nobody. */
  gone: Record<string, Condition>
  /** What somebody who was taken over does when they are asked for help: always, at once, and not well. */
  impostor?: Favors
  /** For somebody in particular, whose stand-in does it differently. */
  impostors?: Record<string, Favors>
  whispers?: Whisper[]
  /** What the portal adds when it corrects a label that said this person's name, for the first time, the second and so on. So one can see that it did something. */
  stirs?: Record<string, string[]>
  rules: {
    right: number
    wrong: number
    /** Switched off the light on somebody. */
    startled: number
    /** How much a mail teaches MARLOW. */
    mail: number
    /** How many mails the player can write in a day. Without it MAIL_LIMITS.perDay. */
    mails?: number
    /** How much more, if somebody else has taken over the address. */
    taught?: number
    /** What a colleague's name in a mail costs, once a day at most, and never before the player has been told. */
    named?: number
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
export type SavedText = { text: string } | { from: string; re: string; body: string; said: string[] } | { bounce: string }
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
  /** What has passed between the two, day by day. Only in the second version. */
  days?: string
  mails: { mine: boolean; text: string }[]
  examples: string[]
  /** What is true today and the character knows. */
  knows: string[]
  /** What has changed in how they feel about the player, with this very mail. */
  turned?: string
  /** Somebody with a life of their own. `letters`: mails they wrote first. `lands`: how the player's mail feels to them. `still`: no question this time, or every mail ends with one. */
  alive?: { letters: string[]; lands?: string; still: boolean }
  /** What the script would say now, found by a few words in the player's mail, so it may miss the point. */
  say: string[]
  /** What has to come across, because it moves the story. */
  moves: string[]
  /** Words that have to be in the mail. */
  must: string[]
  /** The line that this mail gives away, and the other three. */
  hint?: { line: string; others: string[] }
  /** How they feel about the player. */
  mood?: string
  /** To be judged before the mail is written, see `judged`. */
  question?: Question
  /** What the player asks for. Judged at the same time. */
  wish?: Question
  /** After this one the person is silent for today. */
  last: boolean
  /** All the mail may mention. */
  addresses: string[]
}
export type SavedSent = { id: string; key: string; day: number; to: string; subject: string; body: string }
/** `map` is there once somebody has changed rooms or is gone. `fell` is the room whose number fell. */
export type SavedFloor = { off: number[]; busy: number[]; map?: FloorMap; fell?: number; hint?: number; porter?: number; /** Where the letters go, and how many are there. */ letters?: { rooms: number[]; shown: number } }
export type Verdict = { request: string; answer: string; sent: string; day: number }
/** What the player asked somebody for in a mail, and what came of it. `none`: nothing was asked for. `what`: see `Favors`. */
export type Wish = { person: string; wish: string; sent: string; day: number; outcome: 'none' | 'given' | 'nothing' | 'why' | 'spent' | 'cold'; what?: string; /** For a hint: the picture it is about. */ picture?: string }
export type Pick = { day: number; set: string; picture: string; description: string; /** What the player really said, if somebody has put the label right for them. The people in the picture go by this, the score by the label. */ was?: string }
/** What the player said about a picture, whatever the paper says by now. */
export const saidIn = (p: Pick) => p.was ?? p.description

/** `ref`: the mail, the answer or the picture it is about. `step`: how much was done by then. `asked`: when a model was asked. Without `text` there is nothing to read yet, or never will be (`failed`). */
export type Remark = { id: string; key: string; day: number; step: number; about: 'mail' | 'answer' | 'label'; ref: string; asked?: number; text?: string; failed?: true }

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
  /** Mails with a colleague's name in them: when, to whom, and what it cost. */
  names?: { day: number; to: string; cost: number; sent: string }[]
  /** Finished trainings that not everybody gets. */
  trained?: string[]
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
  /** Only in games of the second version. */
  wishes?: Wish[]
  /** Who was taken over, by their fear or by a label (`take`), and on which morning. Saved, so that nobody changes in the middle of a day. How far the others are is worked out, see `fearAt` in moods.ts. */
  taken?: Record<string, number>
  /** Who came back: the morning on which they were replaced, and how many mails there were when they returned. Nobody takes them again. */
  back?: Record<string, { since: number; mails: number }>
  /** The wrong picture that nobody felt like correcting. */
  spared?: string
  /** Somebody has lost a notice for the player. */
  favor?: true
  /** Whose track the train took, and when. */
  routed?: { person: string; day: number }[]
  /** What the assistant said of its own, or wanted to. */
  remarks?: Remark[]
  /** Lines of the assistant that the player has read, its own ones too. */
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
  /** Missing: the first version of the game. A game stays in the version it began in. */
  edition?: 2
  run: Run
  mornings: Run[]
  /** Slot to task type. Outside the run, so that going back to a morning keeps it. */
  draw: Record<string, TaskType>
  /** Which model writes for whom, by voice. Kept like the draw. */
  models?: Record<string, string>
}
