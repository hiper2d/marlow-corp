// How many games get how far. Only counts, never who: what is counted comes from the view, so it can't hold more than the player's own screen says.
// Off unless MARLOW_NUMBERS is "on". Read with tools/numbers.ts.
import { MAIL_LIMITS, type View } from '../shared/types.ts'
import type { Save, Store } from './store.ts'

/** Everything this game has reached by now, in words. */
export function reached(v: View): string[] {
  const day = `day ${v.day}`
  return [
    `${day}: begun`,
    ...v.work.flatMap((w) => [...(w.done > 0 ? [`${day}: ${w.title}, begun`] : []), ...(w.finished ? [`${day}: ${w.title}, finished`] : [])]),
    ...(v.mailsLeft < MAIL_LIMITS.perDay ? [`${day}: wrote a mail`] : []),
    ...(v.clockedOut ? [`${day}: finished`] : []),
    ...(v.ending ? [`${day}: ended, ${v.ending}`] : []),
  ]
}

/** What is new since the last time. Each game counts once for each thing, also after going back to a morning. */
export function news(save: Save, v: View): string[] {
  const found = reached(v).filter((x) => !save.counted?.includes(x))
  if (found.length) save.counted = [...save.counted ?? [], ...found]
  return found
}

export const today = (now = Date.now()) => new Date(now).toISOString().slice(0, 10)

/** Counting may fail. The game goes on. */
export async function tally(store: Store, names: string[]): Promise<void> {
  if (names.length) await store.tally(today(), names).catch((e) => console.error('numbers:', String(e)))
}

/** For people: each day of the game, and how many games got to each point. */
export function table(days: Record<string, number>[]): string {
  const all: Record<string, number> = {}
  for (const d of days) for (const [name, n] of Object.entries(d)) all[name] = (all[name] ?? 0) + n
  const order = (name: string) => [Number(/^day (\d+)/.exec(name)?.[1] ?? 0), name.endsWith(': begun') ? 0 : name.endsWith(': finished') ? 2 : name.includes(': ended') ? 3 : 1]
  const names = Object.keys(all).sort((a, b) => order(a)[0] - order(b)[0] || order(a)[1] - order(b)[1] || (a < b ? -1 : 1))
  return names.map((name) => `${String(all[name]).padStart(6)}  ${name}`).join('\n') || 'Nothing was counted.'
}
