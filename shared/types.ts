// Everything the client is ever told. Nothing about later days belongs here.
export type Slip = { employee: string; password: string }

export type Mail = { id: string; from: string; address: string; subject: string; body: string; read: boolean; /** When it came in. Older saves don't know. */ day?: number; headers?: string; /** What the player had written. */ answers?: string; /** Their badge, and how they feel about the player. */ badge?: Badge }
/** `photo` is a file in client/public/b. `mood`: 0 (very bad) to 4 (very good). Missing for whoever has no feelings about it. */
export type Badge = { photo: string; /** What one sees on it. */ alt?: string; mood?: number }
/** `to` is a whole address. */
export type SentMail = { id: string; to: string; subject: string; body: string; state: 'Not delivered' | 'Delivered' | 'Not opened yet' | 'Opened' | 'Answered' }

export const DOMAIN = '@marlow.corp'
export const ENDING_LIMIT = 60
export const LINE_LIMIT = 40
export const MAIL_LIMITS = { address: 40, subject: 80, body: 1500, perDay: 20 }

export type PictureTask = {
  /** It wants to hear again what the player said the first time. */
  again: boolean
  type: 'picture'
  picture: string
  /** The file of the photo. Missing: it is a drawing with the name of the picture. */
  photo?: string
  /** What is honestly in the picture. Shown until there is a real one. */
  alt: string
  options: { id: string; text: string }[]
}

/** One floor of an office building at night. */
export type Floor = {
  id: string
  name: string
  /** A number has changed since the player read it. */
  moved: boolean
  width: number
  /** 'lit', 'busy' when the player has seen somebody there, or a dark room's number: how many of the rooms around it have somebody in them. */
  rooms: ('lit' | 'busy' | number)[]
  /** How many people are on it. */
  people: number
  /** The room a number has fallen out of. */
  fell: number | null
  /** The column where that number lies, on the lowest floor. */
  lying: number | null
  /** The dark room where the other porter is. Its number can't be read, and the ones around it count him. */
  porter: number | null
  /** Letters in rooms that have nothing else to say. */
  letters: { room: number; letter: string }[]
  /** A room the assistant says is empty. */
  hint: number | null
  /** On the player's own floor: what the portal says instead of its usual line. */
  note: string | null
  /** What the person said whom the player startled last. */
  said: string | null
}
export type LightsTask = { type: 'lights'; intro: string; floor: Floor }

/** The player types the ending. What was guessed is not sent before that. */
export type SentenceTask = { type: 'sentence'; id: string; intro: string; start: string }
/** Two messages, one is from a person. */
export type PersonTask = { type: 'person'; id: string; intro: string; options: { id: string; text: string }[] }
/** A telephone call. The first two lines are given: speaker 1, speaker 2. */
export type CallTask = { type: 'speaking'; id: string; intro: string; title: string; lines: string[] }
/** Something was found. The book is the same for the whole set. */
export type LostTask = { type: 'lost'; id: string; intro: string; item: string; book: string[]; boxes: { id: string; text: string }[] }
/** Two tracks, and what is on them. */
export type ImageTask = { type: 'image'; id: string; intro: string; line: string; images: { id: string; photo: string; alt: string }[] }
export type TrainTask = { type: 'train'; id: string; intro: string; tracks: { id: string; text: string; /** What the picture shows there: a thing, or the id of somebody the player knows. */ on?: string }[] }
/** One light that is on, somewhere in the building. */
export type SwitchTask = { type: 'switch'; id: string; intro: string; photo: string; alt: string; line: string; /** The panel next to it, the highest floor first. */ floors: { name: string; lit: boolean; here: boolean }[] }
export type Opened = { id: string; start: string; ending: string; guess: string; same: boolean; said: string }

/** One set of today's work. The player picks the order. */
export type Work = {
  /** 1, 2, ... today. */
  number: number
  title: string
  done: number
  total: number
  /** Nothing is left to do here, the survey included. */
  finished: boolean
  task: PictureTask | LightsTask | SentenceTask | PersonTask | CallTask | LostTask | TrainTask | ImageTask | SwitchTask | null
  /** Asked once, when everything is labeled. */
  survey: Question[] | null
  /** Shown after the survey. */
  feedback: Comment[] | null
  /** The last label was not the one that was wanted. This is what it says now, or, if it is `stuck`, still. */
  corrected: { text: string; stuck: boolean; /** It would have held, but another one does already. */ full: boolean; /** Nobody felt like correcting it, and it costs nothing. */ left?: true; /** Somebody had to correct it and minds: 1 for the first time, 2 for later ones. */ sigh?: 1 | 2; /** The label said the name of somebody in the picture, and this is what it did. */ moved?: string } | null
  /** What became of each label so far, where the portal corrects them: it stands, it was changed, or it could not be. */
  marks: ('kept' | 'changed' | 'stuck')[] | null
  /** On level 4: which line it had written down before the player took one, what it thinks of them, and how often it was right so far. */
  guessed: { text: string; same: boolean; why: string; known: number } | null
  /** After the message pairs: how many people the player recognized. */
  result: { found: number; text: string } | null
  /** What became of the last train. */
  report: string | null
  /** Why the last found thing should have gone somewhere else. */
  why: string | null
  /** The room of the last round, as the player left it. `dimmed`: the page has to make the photo dark. */
  room: { text: string; dark: boolean; photo: string; alt: string; dimmed: boolean } | null
  /** The photo that the last wrong choice was changed to. */
  changed: { line: string; photo: string; alt: string; /** The other photo would have said that somebody is there, and this is what it did. */ moved?: string } | null
  /** The last floor the player finished. */
  lastFloor: Floor | null
  /** The last sentence the player finished, with the guess. */
  opened: Opened | null
  /** How many guesses were wrong so far. */
  surprises: number
}

export type Question = { id: string; text: string; options: { id: string; text: string }[] }
/** What somebody wrote about a set. Most people leave no name. */
export type Comment = { from: string | null; address: string | null; text: string }

export type Training = {
  title: string
  slides: { title: string; text: string }[]
  /** The next question, after the slides. */
  number: number
  total: number
  question: string
  options: { id: string; text: string }[]
  /** Said after a wrong answer, until the right one. */
  hint: string | null
}

/** A finished training, to read again. */
export type Course = { title: string; slides: Training['slides'] }

/** One step of a character's attitude and what caused it. `by`: what it was worth. `from` and `to`: the states, 0 is the worst. */
export type AttitudeStep = { day: number; why: string; by: number; from: number; to: number; /** The player's mail that did it. */ sent?: string }
/** For the debug page. */
export type Attitude = {
  name: string
  /** From 0, the worst, to `top`. null: somebody else answers from this address. */
  mood: number | null; top: number; start: number
  /** `mail`: what the player wrote. `wish`: what they asked for in it, and what came of that. */
  steps: (AttitudeStep & { mail?: string; wish?: string })[]
}

export type View = {
  employee: string
  day: number
  clockedOut: boolean
  /** What the portal says after clocking out. */
  goodbye: string
  /** And what it shows. */
  closing: { photo: string; alt: string; text: string } | null
  /** False when the story isn't written any further than today. */
  nextDay: boolean
  ending: 'fired' | 'promoted' | 'stopped' | null
  /** After being promoted: pictures with only one line, the last one for ever. */
  easy: { picture: string; alt: string; text: string }[]
  quality: number
  /** Days whose morning the player can go back to. */
  mornings: number[]
  mail: Mail[]
  sent: SentMail[]
  /** Addresses the player has seen or reached. */
  addresses: string[]
  /** How many more the player can write today. */
  mailsLeft: number
  /** Points that a colleague's name in the last mail has cost. Gone with the next mail, or it looks like a new fine every time. */
  named?: number
  /** Seconds until an answer comes in by itself. Finished work can bring it sooner. null: none is on its way. */
  nextMail: number | null
  /** Somebody is about to write an answer. The client asks for it at api/me/answer. */
  writing: boolean
  /** Mails whose answer takes much longer than it should. */
  late: number
  /** The assistant. `shape` is the description the player gave of one picture. */
  helper: { shape: string | null; line: { id: string; text: string; /** Is said even if the player wants it quiet. */ important: boolean } | null; /** What it says to whoever clicks on it when there is nothing new: the last line once more, if that still helps. */ again: string; /** It would like to say something of its own. The client asks for it at api/me/remark. */ thinking?: true }
  /** Today's sets. None can be worked on while there is a training. */
  work: Work[]
  /** The portal hasn't loaded. White until the player has typed the right word, then what the machine behind it says. */
  screen: { open: boolean; lines: string[] } | null
  training: Training | null
  /** Trainings the player has finished. */
  courses: Course[]
  /** null when the player may clock out, otherwise what the portal says is missing. */
  clockOutBlocked: string | null
  /** The computer in front of the portal can be restarted in terminal mode. Only in the second version. Recognizes the right number (`lockOf` in machine.ts). */
  terminal?: string
  /** Only on a computer that was started with MARLOW_DEBUG, never on the website. */
  attitudes?: Attitude[]
  /** The same. Which version of the game this save belongs to. */
  edition?: 1 | 2
}

export type Action =
  | { type: 'readMail'; id: string }
  /** `key` is made up by the client, so that a repeated request sends one mail. `to` has no domain. */
  | { type: 'sendMail'; key: string; to: string; subject: string; body: string }
  | { type: 'pick'; picture: string; description: string }
  /** `number` as in the view, so a repeated request doesn't answer the next question. */
  | { type: 'train'; number: number; option: string }
  /** One option per question, in order. `work` is the set's number today. */
  | { type: 'survey'; work: number; answers: string[] }
  | { type: 'choose'; pair: string; option: string }
  /** Put a found thing into a box. */
  | { type: 'sort'; item: string; box: string }
  /** Send the train down a track. */
  | { type: 'route'; train: string; track: string }
  /** One speaker per line. */
  | { type: 'mark'; call: string; marks: (1 | 2)[] }
  | { type: 'finish'; sentence: string; ending: string }
  /** Switch off the light in a room. */
  | { type: 'switch'; floor: string; room: number }
  /** Changes nothing itself, but mail that is due comes in. */
  | { type: 'look' }
  /** Ask for an empty room. */
  | { type: 'hint'; floor: string }
  /** The player has read what the assistant said. */
  | { type: 'heard'; line: string }
  /** Something typed while the portal isn't there. */
  | { type: 'type'; line: string }
  /** Bring the portal back. */
  | { type: 'reload' }
  | { type: 'clockOut' }
  | { type: 'clockIn' }
  | { type: 'goBack'; day: number }
