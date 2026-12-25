import assert from 'node:assert/strict'
import { mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import type { Slip, View } from '../shared/types.ts'
import { createApp, parseAction } from '../server/app.ts'
import { createEngine } from '../server/engine.ts'
import { FileStore } from '../server/store.ts'
import { fixture } from './story.fixture.ts'

let dir: string
before(async () => { dir = await mkdtemp(join(tmpdir(), 'marlow-')) })
after(() => rm(dir, { recursive: true }))
const restart = () => createApp(createEngine(fixture()), new FileStore(dir))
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

test('a save and a login survive a restart', async () => {
  const { token } = await newPlayer(restart())
  assert.equal((await post(restart(), 'me/action', { type: 'readMail', id: 'm1' }, token)).status, 200)
  assert.equal((await viewOf(restart(), token)).mail[0].read, true)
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

test('two requests at once do not lose each other', async () => {
  const app = restart(), { token } = await newPlayer(app)
  await Promise.all([
    post(app, 'me/action', { type: 'readMail', id: 'm1' }, token),
    post(app, 'me/action', { type: 'pick', picture: 'onep0', description: 'b' }, token),
    post(app, 'me/action', { type: 'pick', picture: 'onep0', description: 'b' }, token),
  ])
  const view = await viewOf(app, token)
  assert.equal(view.mail[0].read, true)
  assert.equal(view.task?.done, 1)
  assert.ok((await readdir(dir)).every((f) => f.endsWith('.json')), 'no temporary files left')
})

test('nonsense from the client is refused', async () => {
  const app = restart(), { token } = await newPlayer(app)
  for (const bad of [null, 1, [], {}, { type: 'end' }, { type: 'readMail' }, { type: 'readMail', id: 'x'.repeat(99) },
    { type: 'pick', picture: 'p' }, { type: 'goBack', day: '1' }, { type: 'goBack', day: 1.5 }]) {
    assert.equal((await post(app, 'me/action', bad, token)).status, 400, JSON.stringify(bad))
  }
  assert.equal((await post(app, 'me/action', { type: 'x'.repeat(40000) }, token)).status, 413)
  assert.deepEqual(parseAction({ type: 'clockIn', extra: 1 }), { type: 'clockIn' })
})
