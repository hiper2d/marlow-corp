// Everything the client is ever told. Nothing about later days belongs here.
export type Slip = { employee: string; password: string }

export type Mail = { id: string; from: string; address: string; subject: string; body: string; read: boolean }

export type PictureTask = {
  type: 'picture'
  done: number
  total: number
  picture: string
  /** What is honestly in the picture. Shown until there is a real one. */
  alt: string
  options: { id: string; text: string }[]
}

export type View = {
  employee: string
  day: number
  clockedOut: boolean
  ending: 'fired' | 'promoted' | 'stopped' | null
  quality: number
  /** Days whose morning the player can go back to. */
  mornings: number[]
  mail: Mail[]
  /** The next picture of the current set, or null when there is nothing to label. */
  task: PictureTask | null
  /** null when the player may clock out, otherwise what the portal says is missing. */
  clockOutBlocked: string | null
}

export type Action =
  | { type: 'readMail'; id: string }
  | { type: 'pick'; picture: string; description: string }
  | { type: 'clockOut' }
  | { type: 'clockIn' }
  | { type: 'goBack'; day: number }
