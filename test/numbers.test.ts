import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import type { Slip, View } from '../shared/types.ts'
import { createApp } from '../server/app.ts'
import { createEngine } from '../server/engine.ts'
import { table, today } from '../server/numbers.ts'
import { RedisStore } from '../server/redis.ts'
import { FileStore, type Store } from '../server/store.ts'
import { fakeUpstash } from './fakes.ts'
import { fixture } from './story.fixture.ts'

let dir: string, redis: Awaited<ReturnType<typeof fakeUpstash>>
before(async () => { dir = await mkdtemp(join(tmpdir(), 'marlow-')); redis = await fakeUpstash() })
after(async () => { redis.close(); await rm(dir, { recursive: true }) })

/** Hires somebody. The rest are their moves. */
async function player(store: Store, numbers?: boolean) {
  const app = createApp(createEngine(fixture()), store, { numbers })
  const post = async (path: string, body: unknown, token = '') => (await app.request(`/api/${path}`, { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` } })).json()
  const slip = await post('hire', {}) as Slip, { token } = await post('login', slip) as { token: string }
  return { app, slip, act: (action: unknown) => post('me/action', action, token) as Promise<View> }
}
const write = (key: string, body: string) => ({ type: 'sendMail', key, to: 'nobody.n', subject: 'x', body })

for (const name of ['files', 'redis']) test(`${name}: each game counts once, and only counts are kept`, async () => {
  const store = name === 'files' ? new FileStore(dir) : new RedisStore(redis.url, redis.token), one = await player(store, true), two = await player(store, true)
  for (const { act } of [one, two]) await act({ type: 'look' })
  await one.act({ type: 'pick', picture: 'onep0', description: 'b' })
  await one.act(write('first-mail', 'my secret')); await one.act(write('second-mail', 'my other secret'))
  await one.act({ type: 'goBack', day: 1 })
  const view = await one.act({ type: 'pick', picture: 'onep0', description: 'b' })
  assert.equal(view.work[0].done, 1)
  const all = await store.tallies(today())
  assert.deepEqual(all, { hired: 2, 'day 1: begun': 2, 'day 1: Pictures, begun': 1, 'day 1: wrote a mail': 1 })
  assert.ok(!JSON.stringify(all).includes(one.slip.employee))
  assert.deepEqual(await store.tallies('2020-01-01'), {})
})

test('nothing is counted unless it is switched on, and the server says which', async () => {
  const store = new FileStore(dir), off = await player(store)
  await off.act({ type: 'look' })
  assert.deepEqual(await store.tallies(today()), {})
  assert.equal((await store.read(off.slip.employee))!.counted, undefined)
  assert.equal((await (await off.app.request('/api/health')).json()).numbers, false)
  assert.equal((await (await (await player(store, true)).app.request('/api/health')).json()).numbers, true)
})

test('a database that fails to count costs the player nothing', async (t) => {
  t.mock.method(console, 'error', () => {})
  const store = new FileStore(dir); store.tally = async () => { throw new Error('down') }
  assert.equal((await (await player(store, true)).act({ type: 'pick', picture: 'onep0', description: 'b' })).work[0].done, 1)
})

test('the table adds up the days and goes in the order of the game', () => {
  assert.equal(table([{ 'day 10: begun': 1, 'day 2: finished': 1, 'day 2: begun': 3 }, { 'day 2: begun': 2, 'day 2: ended, fired': 1, 'day 2: Pictures, begun': 4 }]),
    ['     5  day 2: begun', '     4  day 2: Pictures, begun', '     1  day 2: finished', '     1  day 2: ended, fired', '     1  day 10: begun'].join('\n'))
  assert.equal(table([{}]), 'Nothing was counted.')
})
