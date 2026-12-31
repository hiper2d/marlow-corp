// The money. Every paid call in the game goes through pay(): it takes the most the call can cost first and stops at the limit.
import type { Store } from './store.ts'

/** Thrown by a call when nothing was sent or billed. */
export class Unpaid extends Error {}

/** Dollars, for everybody together. No limit per player: without accounts, a new game is a new player. Alex, 2026-12-26. */
export const SPENDING = { perDay: 5 }
const DAY = 24 * 60 * 60, MILLION = 1_000_000

/** `most` and `cost` in dollars. `cost` is null if the provider didn't say. Null means that the call wasn't made, or failed. */
export type Pay = <T extends { cost: number | null }>(who: string, most: number, call: () => Promise<T>) => Promise<T | null>

export function createPurse(store: Store, now: () => number = Date.now, perDay = SPENDING.perDay): Pay {
  return async (who, dollars, call) => {
    // Taken from the limit before the call is made, so calls at the same time can't pass it together.
    const most = Math.ceil(dollars * MILLION)
    if (!(most > 0)) return null // something without a price can't be counted
    const day = new Date(now()).toISOString().slice(0, 10)
    const take = async (n: number) => await store.count(`spent:${day}`, 2 * DAY, n) <= perDay * MILLION
    try {
      if (!await take(most)) { await take(-most); console.log(`${who}: not asked, today's limit is reached`); return null }
      const result = await call()
      if (result.cost !== null) await take(Math.ceil(result.cost * MILLION) - most)
      return result
    } catch (e) {
      // When it isn't clear whether it was billed, it counts as billed. The player's mail doesn't belong into a log.
      console.error(`${who}: ${e instanceof Unpaid ? `refused, ${e.message}` : e instanceof Error ? e.name : 'failed'}`)
      if (e instanceof Unpaid) await take(-most).catch(() => {})
      return null
    }
  }
}
