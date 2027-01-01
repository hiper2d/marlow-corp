import type { Action, Slip, View } from '../../shared/types.ts'

// Empty means "same origin". A wrapped phone app sets VITE_API_URL at build time.
const BASE = import.meta.env.VITE_API_URL ?? ''
const KEY = 'marlow-token', TERMINAL = 'marlow-terminal'

/** Said plainly, so that nobody takes it for a part of the story. */
const OFFLINE = "The game can't be reached. This is not part of the story. Please check your connection and try again."

export class LoggedOut extends Error {}

async function call<T>(path: string, body?: unknown): Promise<T> {
  const token = localStorage.getItem(KEY)
  let res: Response
  try {
    res = await fetch(`${BASE}/api/${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new Error(OFFLINE)
  }
  const data = await res.json().catch(() => ({}))
  if (res.status === 401) throw new LoggedOut(data.error)
  if (!res.ok) throw new Error(data.error ?? OFFLINE)
  return data
}

export const hasToken = () => localStorage.getItem(KEY) !== null
/** The number this device plays as. It is the first part of the token. */
export const employee = () => localStorage.getItem(KEY)?.split('.')[0] ?? null
export const logOut = () => { localStorage.removeItem(KEY); localStorage.removeItem(TERMINAL) }
/** Whether the game on this device has a terminal mode. The desktop is in front of the portal, so it only knows what the last visit told it. */
export const terminalLock = () => localStorage.getItem(TERMINAL)
/** With ?next in the address the second version of the game begins, if this server has it switched on. */
export const hire = () => call<Slip>('hire', { next: new URLSearchParams(location.search).has('next') })
export const getView = () => call<View>('me/view').then((v) => { if (v.terminal) localStorage.setItem(TERMINAL, v.terminal); else localStorage.removeItem(TERMINAL); return v })
export const send = (a: Action) => call<View>('me/action', a)
/** Lets somebody finish the mail they are writing. */
export const getAnswer = () => call<View>('me/answer', {})
/** Lets the assistant say something of its own. */
export const getRemark = () => call<View>('me/remark', {})
/** What this server does, for the Policies page. `next`: a computer at home where every new game is the second version. */
export const serverDoes = () => call<{ ai?: boolean; numbers?: boolean; next?: boolean }>('health').then((h) => ({ ai: h.ai === true, numbers: h.numbers === true, next: h.next === true }))
export async function logIn(slip: Slip): Promise<View> {
  const { token } = await call<{ token: string }>('login', slip)
  localStorage.setItem(KEY, token)
  return getView()
}
