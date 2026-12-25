// Everything the client is ever told. Nothing about later days belongs here.
export type Slip = { employee: string; password: string }

export type Mail = { id: string; from: string; address: string; subject: string; body: string; read: boolean; headers?: string; /** What the player had written. */ answers?: string }
/** `to` is a whole address. */
export type SentMail = { id: string; to: string; subject: string; body: string }

export const DOMAIN = '@marlow.corp'
export const MAIL_LIMITS = { address: 40, subject: 80, body: 1500, perDay: 20 }

export type PictureTask = {
  type: 'picture'
  done: number
  total: number
  picture: string
  /** What is honestly in the picture. Shown until there is a real one. */
  alt: string
  options: { id: string; text: string }[]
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

export type View = {
  employee: string
  day: number
  clockedOut: boolean
  /** False when the story isn't written any further than today. */
  nextDay: boolean
  ending: 'fired' | 'promoted' | 'stopped' | null
  quality: number
  /** Days whose morning the player can go back to. */
  mornings: number[]
  mail: Mail[]
  sent: SentMail[]
  /** Addresses the player has seen or reached. */
  addresses: string[]
  /** How many more the player can write today. */
  mailsLeft: number
  /** The next picture of the current set, or null when there is nothing to label. */
  task: PictureTask | null
  /** Comes before the set. */
  training: Training | null
  /** Asked once, when the set is finished. */
  survey: Question[] | null
  /** Shown after the survey. */
  feedback: Comment[] | null
  /** null when the player may clock out, otherwise what the portal says is missing. */
  clockOutBlocked: string | null
}

export type Action =
  | { type: 'readMail'; id: string }
  /** `key` is made up by the client, so that a repeated request sends one mail. `to` has no domain. */
  | { type: 'sendMail'; key: string; to: string; subject: string; body: string }
  | { type: 'pick'; picture: string; description: string }
  /** `number` as in the view, so a repeated request doesn't answer the next question. */
  | { type: 'train'; number: number; option: string }
  /** One option per question, in order. */
  | { type: 'survey'; answers: string[] }
  | { type: 'clockOut' }
  | { type: 'clockIn' }
  | { type: 'goBack'; day: number }
