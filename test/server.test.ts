import assert from 'node:assert/strict'
import { mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import type { Slip, View } from '../shared/types.ts'
import { createApp, parseAction } from '../server/app.ts'
import { createEngine } from '../server/engine.ts'
import { RedisStore, redisSettings } from '../server/redis.ts'
import { FileStore, parseSave, SAVE_VERSION, type Save, type Store } from '../server/store.ts'
import { WORDS } from '../server/words.ts'
import { fakeUpstash } from './fakes.ts'
import { fixture } from './story.fixture.ts'

let dir: string, redis: Awaited<ReturnType<typeof fakeUpstash>>
before(async () => { dir = await mkdtemp(join(tmpdir(), 'marlow-')); redis = await fakeUpstash() })
after(async () => { redis.close(); await rm(dir, { recursive: true }) })
const stores: Record<string, () => Store> = {
  files: () => new FileStore(dir),
  redis: () => new RedisStore(redis.url, redis.token),
}
const restart = (store = stores.files(), visitor = 'me') => createApp(createEngine(fixture()), store, { visitor: () => visitor })
type App = ReturnType<typeof restart>

const post = (app: App, path: string, body: unknown, token = '') => app.request(`/api/${path}`, {
  method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
})
const viewOf = async (app: App, token: string) =>
  await (await app.request('/api/me/view', { headers: { Authorization: `Bearer ${token}` } })).json() as View
async function newPlayer(app: App) {
  const slip = await (await post(app, 'hire', {})).json() as Slip
  const { token } = await (await post(app, 'login', slip)).json() as { token: string }
  return { slip, token }
}

for (const [name, make] of Object.entries(stores)) {
  test(`${name}: a save and a login survive a restart`, async () => {
    const { token } = await newPlayer(restart(make()))
    assert.equal((await post(restart(make()), 'me/action', { type: 'readMail', id: 'm1' }, token)).status, 200)
    assert.equal((await viewOf(restart(make()), token)).mail[0].read, true)
  })

  test(`${name}: two servers at once do not lose each other's changes`, async () => {
    // Files belong to one server. Redis is shared by many.
    const one = make(), shared = () => name === 'files' ? one : make()
    const app = restart(shared()), other = restart(shared()), { token } = await newPlayer(app)
    await Promise.all([
      post(other, 'me/action', { type: 'readMail', id: 'm1' }, token),
      post(app, 'me/action', { type: 'pick', picture: 'onep0', description: 'b' }, token),
      post(app, 'me/action', { type: 'pick', picture: 'onep0', description: 'b' }, token),
    ])
    const view = await viewOf(app, token)
    assert.equal(view.mail[0].read, true)
    assert.equal(view.work[0].done, 1)
  })

  test(`${name}: a taken number is not given out twice, an old save is unknown`, async () => {
    const store = make(), save: Save = { version: SAVE_VERSION, employee: '123456', password: 'x', tokens: [], progress: createEngine(fixture()).start() }
    assert.equal(await store.create(save), true)
    assert.equal(await store.create({ ...save, password: 'y' }), false)
    assert.equal((await store.read('123456'))?.password, 'x')
    await store.update('123456', (s) => { s.version = 0 })
    assert.equal(await store.read('123456'), null)
    assert.equal(await store.update('123456', () => 1), null)
  })

  test(`${name}: counting starts again after a while`, async () => {
    const store = make()
    assert.deepEqual([await store.count('k', 0.05), await store.count('k', 0.05), await store.count('other', 9)], [1, 2, 1])
    await new Promise((r) => setTimeout(r, 80))
    assert.equal(await store.count('k', 9), 1)
  })
}

test('files: no temporary files are left', async () => {
  assert.ok((await readdir(dir)).every((f) => f.endsWith('.json')))
})

test('redis: saves expire, a broken database is an error and not an empty save', async () => {
  const { slip, token } = await newPlayer(restart(stores.redis()))
  const days = (redis.data.get(`marlow:save:${slip.employee}`)!.until - Date.now()) / 86400000
  assert.ok(days > 90 && days < 200)
  await assert.rejects(new RedisStore(redis.url, 'wrong').read(slip.employee))
  const log = console.error
  console.error = () => {}
  const res = await restart(new RedisStore(redis.url, 'wrong')).request('/api/me/view', { headers: { Authorization: `Bearer ${token}` } })
  console.error = log
  assert.equal(res.status, 500) // a 401 would make the browser forget the login
})

test('redis is used only when both settings are there', () => {
  assert.equal(redisSettings({}), null)
  assert.equal(redisSettings({ KV_REST_API_URL: 'u' }), null)
  assert.deepEqual(redisSettings({ KV_REST_API_URL: 'u', KV_REST_API_TOKEN: 't' }), { url: 'u', token: 't' })
})

test('passwords are long, random and easy to type', async () => {
  assert.equal(new Set(WORDS).size, 256)
  assert.ok(WORDS.every((w) => /^[a-z]{3,10}$/.test(w)))
  const app = restart(), slip = await (await post(app, 'hire', {})).json() as Slip
  assert.match(slip.password, /^[a-z]+(-[a-z]+){3}$/)
  assert.equal((await post(app, 'login', { ...slip, password: ` ${slip.password.toUpperCase().replaceAll('-', ' ')} ` })).status, 200)
})

test('nobody can try passwords or print slips without end', async () => {
  const store = new FileStore(dir), { slip } = await newPlayer(restart(store, 'owner'))
  const guess = async (who: string, employee: string) => (await post(restart(store, who), 'login', { employee, password: 'x' })).status
  for (let i = 0; i < 14; i++) assert.equal(await guess(`g${i}`, slip.employee), 401)
  assert.equal(await guess('another', slip.employee), 429)
  for (let i = 0; i < 40; i++) assert.equal(await guess('one', String(200000 + i)), 401)
  assert.equal(await guess('one', '300000'), 429)
  for (let i = 0; i < 20; i++) assert.equal((await post(restart(store, 'printer'), 'hire', {})).status, 200)
  assert.equal((await post(restart(store, 'printer'), 'hire', {})).status, 429)
  assert.equal((await post(restart(store, 'someone else'), 'hire', {})).status, 200)
})

test('one visitor cannot flood the portal', async () => {
  const app = restart()
  for (let i = 0; i < 300; i++) await app.request('/api/health')
  assert.equal((await app.request('/api/health')).status, 429)
})

test('only the own site may use the API', async () => {
  const from = (Origin: string, origins?: string[]) => createApp(createEngine(fixture()), new FileStore(dir), { origins })
    .request('/api/hire', { method: 'POST', headers: { Origin, Host: 'portal.example' } })
  assert.equal((await from('https://portal.example')).status, 200)
  for (const bad of ['https://evil.example', 'null', 'https://portal.example.evil.example']) assert.equal((await from(bad)).status, 403)
  const app = await from('capacitor://localhost', ['capacitor://localhost'])
  assert.equal(app.status, 200)
  assert.equal(app.headers.get('Access-Control-Allow-Origin'), 'capacitor://localhost')
  assert.equal((await from('https://evil.example')).headers.get('Access-Control-Allow-Origin'), null)
})

test('wrong logins are refused, also ones that look like paths', async () => {
  const app = restart(), { slip } = await newPlayer(app)
  for (const bad of [{ ...slip, password: 'x' }, { employee: '../../package', password: 'x' }, { employee: '000000', password: 'x' }, null]) {
    assert.equal((await post(app, 'login', bad)).status, 401)
  }
  for (const token of ['', slip.employee, `${slip.employee}.nope`, '../x.y']) {
    assert.equal((await post(app, 'me/action', { type: 'clockIn' }, token)).status, 401)
  }
})

const mail = { type: 'sendMail', key: 'abcdefgh', to: 'boss.b', subject: 'Hi', body: 'Hello' }

test('nonsense from the client is refused', async () => {
  const app = restart(), { token } = await newPlayer(app)
  for (const bad of [null, 1, [], {}, { type: 'end' }, { type: 'readMail' }, { type: 'readMail', id: 'x'.repeat(99) },
    { type: 'pick', picture: 'p' }, { type: 'goBack', day: '1' }, { type: 'goBack', day: 1.5 }, { type: 'survey' }, { type: 'survey', answers: ['a'] }, { type: 'switch', floor: 'f', room: 1.5 }, { type: 'switch', room: 1 }, { type: 'choose', pair: 'x' }, { type: 'mark', call: 'x', marks: [3] }, { type: 'finish', sentence: 'q', ending: ' ' }, { type: 'finish', sentence: 'q', ending: 'x'.repeat(61) }, { type: 'train', number: '1', option: 'a' }, { type: 'survey', work: 1, answers: [1] },
    { ...mail, to: 'a b' }, { ...mail, to: 'x@example.com' }, { ...mail, to: '' }, { ...mail, to: 'x'.repeat(41) }, { ...mail, body: ' ' },
    { ...mail, body: 'x'.repeat(1501) }, { ...mail, subject: 'x'.repeat(81) }, { ...mail, key: 'x' }, { ...mail, key: 5 }]) {
    assert.equal((await post(app, 'me/action', bad, token)).status, 400, JSON.stringify(bad))
  }
  assert.equal((await post(app, 'me/action', { type: 'x'.repeat(40000) }, token)).status, 413)
  assert.deepEqual(parseAction({ type: 'clockIn', extra: 1 }), { type: 'clockIn' })
})

test('a mail is tidied, and a script in it is only text', () => {
  assert.deepEqual(parseAction({ ...mail, to: ' Boss.B ', subject: ' a\n b ', body: ' <script>\r\nx ' }),
    { ...mail, to: 'boss.b', subject: 'a b', body: '<script>\nx' })
  assert.equal((parseAction({ ...mail, subject: '' }) as typeof mail).subject, '(no subject)')
})

test('a save from before the mails still loads', () => {
  const engine = createEngine(fixture()), progress = engine.start()
  const old = JSON.parse(JSON.stringify({ version: 1, employee: '123456', password: 'teacup42', tokens: [], progress }))
  delete old.progress.draw
  for (const run of [old.progress.run, ...old.progress.mornings]) { run.set = 'one'; delete run.sets; delete run.floors; delete run.endings; delete run.choices; delete run.calls; delete run.sent; delete run.surveys; delete run.training; delete run.waiting; delete run.steps; delete run.heard; delete run.seed }
  const save = parseSave(JSON.stringify(old))!
  assert.equal(save.version, SAVE_VERSION)
  engine.act(save.progress, mail as Parameters<typeof engine.act>[1])
  engine.act(save.progress, { type: 'goBack', day: 1 })
  assert.deepEqual(engine.view('1', save.progress).sent, [])
})

test('a save from before several sets a day still loads, with what was said and picked', () => {
  const engine = createEngine(fixture()), progress = engine.start()
  engine.act(progress, { ...mail, subject: 'parrot' } as Parameters<typeof engine.act>[1])
  engine.act(progress, { type: 'pick', picture: 'onep0', description: 'b' })
  const old = JSON.parse(JSON.stringify({ version: 2, employee: '123456', password: 'x', tokens: [], progress }))
  delete old.progress.draw
  for (const run of [old.progress.run, ...old.progress.mornings]) {
    run.set = run.sets[0]; delete run.sets; delete run.floors; delete run.endings; delete run.choices; delete run.calls; delete run.waiting; delete run.steps; delete run.heard; delete run.seed
    for (const m of run.mail) if (m.said) { m.file = 'boss1'; m.said = m.said.map((id: string) => id.replace('boss1:', '')) }
  }
  progress.run.steps = 0 // nobody counted before, and every game was the same
  for (const run of [progress.run, ...progress.mornings]) Object.assign(run, { seed: 0, heard: [] })
  // They have written today, to somebody who had asked for something else then.
  progress.run.verdicts = [{ request: 'wendy1', answer: 'before', sent: '', day: 1 }]
  assert.deepEqual(parseSave(JSON.stringify(old))!.progress, progress)
})

test('a real failure says that it is not part of the story, and nothing about itself', async () => {
  const { error } = console, broken = { create: async () => { throw new Error('secret-path') }, count: async () => 1 } as unknown as FileStore
  console.error = () => {}
  try {
    const res = await createApp(createEngine(fixture()), broken).request('/api/hire', { method: 'POST', body: '{}', headers: { 'Content-Type': 'application/json' } }), text = await res.text()
    assert.equal(res.status, 500)
    assert.match(text, /not part of the story/); assert.doesNotMatch(text, /secret-path/)
  } finally { console.error = error }
})
