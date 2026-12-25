// Everything the client is ever told. Nothing about later days belongs here.
export type Slip = { employee: string; password: string }

export type Mail = { id: string; from: string; address: string; subject: string; body: string; read: boolean }

export type View = {
  employee: string
  day: number
  clockedOut: boolean
  mail: Mail[]
  /** null when the player may clock out, otherwise what the portal says is missing. */
  clockOutBlocked: string | null
}

export type Action =
  | { type: 'readMail'; id: string }
  | { type: 'clockOut' }
  | { type: 'clockIn' }
