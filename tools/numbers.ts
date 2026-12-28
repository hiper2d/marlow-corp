// npm run numbers            how far the games of the last 30 days got
// npm run numbers -- 7       of the last 7 days
// Needs the database's settings, KV_REST_API_URL and KV_REST_API_TOKEN. It only reads.
import { table, today } from '../server/numbers.ts'
import { RedisStore, redisSettings } from '../server/redis.ts'

const settings = redisSettings(process.env), days = Math.min(400, Math.max(1, Number(process.argv[2] ?? 30) || 30))
if (!settings) { console.error('KV_REST_API_URL and KV_REST_API_TOKEN are not set.'); process.exit(1) }
const store = new RedisStore(settings.url, settings.token), DAY = 24 * 60 * 60 * 1000
console.log(`The last ${days} days (UTC). Each game counts once in each line.\n`)
console.log(table(await Promise.all(Array.from({ length: days }, (_, i) => store.tallies(today(Date.now() - i * DAY))))))
