import { KEEP_NUMBERS, parseSave, writeSave, type Save, type Store } from './store.ts'

/** Saves nobody touched for this long disappear. Every change starts the time again. */
const KEEP_SECONDS = 180 * 24 * 60 * 60
const TRIES = 12

// The save is only written if it is still the one we read: two servers may work on it at once.
const SWAP = `if redis.call('GET', KEYS[1]) ~= ARGV[1] then return 0 end
redis.call('SET', KEYS[1], ARGV[2], 'EX', ARGV[3]) return 1`
const COUNT = `local n = redis.call('INCRBY', KEYS[1], ARGV[2])
if n == tonumber(ARGV[2]) then redis.call('EXPIRE', KEYS[1], ARGV[1]) end return n`
const TALLY = `for i = 2, #ARGV do redis.call('HINCRBY', KEYS[1], ARGV[i], 1) end
redis.call('EXPIRE', KEYS[1], ARGV[1]) return 1`

/** Upstash Redis over its REST API. */
export class RedisStore implements Store {
  private readonly url: string
  private readonly token: string

  constructor(url: string, token: string) { this.url = url; this.token = token }

  private async run(...command: (string | number)[]): Promise<unknown> {
    const res = await fetch(this.url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(command),
      signal: AbortSignal.timeout(5000),
    })
    const data = await res.json().catch(() => ({})) as { result?: unknown; error?: string }
    // Only the command's name: the rest is somebody's save.
    if (!res.ok || data.error) throw new Error(`redis ${command[0]}: ${res.status} ${data.error ?? ''}`)
    return data.result
  }

  /** The number comes from the player, so nothing but six digits may become a key. */
  private key(employee: string): string | null {
    return /^\d{6}$/.test(employee) ? `marlow:save:${employee}` : null
  }

  private async raw(employee: string): Promise<{ key: string; text: string; save: Save } | null> {
    const key = this.key(employee)
    const text = key && await this.run('GET', key)
    if (typeof text !== 'string') return null
    const save = parseSave(text)
    return save && { key: key!, text, save }
  }

  async create(save: Save): Promise<boolean> {
    const key = this.key(save.employee)
    if (!key) throw new Error('an employee number has six digits')
    return await this.run('SET', key, writeSave(save), 'EX', KEEP_SECONDS, 'NX') === 'OK'
  }

  async read(employee: string): Promise<Save | null> {
    return (await this.raw(employee))?.save ?? null
  }

  async update<T>(employee: string, change: (save: Save) => T): Promise<T | null> {
    for (let i = 0; i < TRIES; i++) {
      const found = await this.raw(employee)
      if (!found) return null
      const result = change(found.save)
      const text = writeSave(found.save)
      if (text === found.text || await this.run('EVAL', SWAP, 1, found.key, found.text, text, KEEP_SECONDS) === 1) return result
      await new Promise((r) => setTimeout(r, Math.random() * 40 * (i + 1)))
    }
    throw new Error('the save kept changing')
  }

  async count(key: string, seconds: number, by = 1): Promise<number> {
    return Number(await this.run('EVAL', COUNT, 1, `marlow:count:${key}`, seconds, by))
  }

  async tally(date: string, names: string[]): Promise<void> {
    await this.run('EVAL', TALLY, 1, `marlow:numbers:${date}`, KEEP_NUMBERS * 24 * 60 * 60, ...names)
  }
  async tallies(date: string): Promise<Record<string, number>> {
    // Names and numbers in turn.
    const all = await this.run('HGETALL', `marlow:numbers:${date}`) as string[] | null
    return Object.fromEntries((all ?? []).flatMap((x, i, a) => i % 2 ? [] : [[x, Number(a[i + 1])]]))
  }
}

/** The database's settings, under either of the two names Vercel gives them, or null. */
export function redisSettings(env: NodeJS.ProcessEnv): { url: string; token: string } | null {
  const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL
  const token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN
  return url && token ? { url, token } : null
}
