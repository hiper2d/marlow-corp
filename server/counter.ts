/** Counts things per key in memory, each key for a while. */
export class Counter {
  private readonly hits = new Map<string, { n: number; until: number }>()

  count(key: string, seconds: number, by = 1): number {
    const now = Date.now()
    // Keeps strangers from filling the memory with keys.
    if (this.hits.size > 10_000) for (const [k, h] of this.hits) if (h.until <= now) this.hits.delete(k)
    const old = this.hits.get(key)
    const hit = old && old.until > now ? old : { n: 0, until: now + seconds * 1000 }
    hit.n += by
    this.hits.set(key, hit)
    return hit.n
  }
}
