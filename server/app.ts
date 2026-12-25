import { randomInt, randomUUID } from 'node:crypto'
import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { cors } from 'hono/cors'
import type { Action, Slip } from '../shared/types.ts'
import type { Engine } from './engine.ts'
import { SAVE_VERSION, type Store } from './store.ts'

const WORDS = ['teacup', 'stapler', 'pencil', 'raincoat', 'biscuit', 'lampshade', 'envelope', 'doormat']
const MAX_LOGINS = 5

/** Checks what the client sent and keeps only the fields we know. */
export function parseAction(x: unknown): Action | null {
  if (typeof x !== 'object' || x === null) return null
  const a = x as Record<string, unknown>
  const short = (v: unknown): v is string => typeof v === 'string' && v.length > 0 && v.length <= 20
  switch (a.type) {
    case 'clockIn': case 'clockOut': return { type: a.type }
    case 'readMail': return short(a.id) ? { type: 'readMail', id: a.id } : null
    case 'pick':
      return short(a.picture) && short(a.description) ? { type: 'pick', picture: a.picture, description: a.description } : null
    case 'goBack': return Number.isSafeInteger(a.day) ? { type: 'goBack', day: a.day as number } : null
    default: return null
  }
}

export function createApp(engine: Engine, store: Store) {
  const app = new Hono<{ Variables: { employee: string } }>()

  app.use('/api/*', cors({ origin: process.env.CLIENT_ORIGIN?.split(',') ?? '*' }))
  app.use('/api/*', bodyLimit({
    maxSize: 32 * 1024,
    onError: (c) => c.json({ error: 'That is too long for the portal.' }, 413),
  }))
  app.onError((e, c) => {
    console.error(e)
    return c.json({ error: 'The portal is having a problem. Please try again.' }, 500)
  })

  /** The starting slip. The portal makes up the login so nobody types a real password. */
  app.post('/api/hire', async (c) => {
    const password = `${WORDS[randomInt(WORDS.length)]}${randomInt(10, 100)}`
    for (;;) {
      const slip: Slip = { employee: String(randomInt(100000, 1000000)), password }
      if (await store.create({ version: SAVE_VERSION, ...slip, tokens: [], progress: engine.start() })) return c.json(slip)
    }
  })

  app.post('/api/login', async (c) => {
    const sent = await c.req.json().catch(() => null) as Partial<Slip> | null
    const employee = String(sent?.employee ?? '').trim(), password = String(sent?.password ?? '').trim().toLowerCase()
    // The number is part of the token, so a token leads straight to its save.
    const token = `${employee}.${randomUUID()}`
    const ok = await store.update(employee, (save) => {
      if (save.password !== password) return false
      save.tokens = [...save.tokens, token].slice(-MAX_LOGINS)
      return true
    })
    return ok ? c.json({ token }) : c.json({ error: 'Employee number or password not recognized.' }, 401)
  })

  app.use('/api/me/*', async (c, next) => {
    const token = c.req.header('Authorization')?.replace(/^Bearer /, '') ?? ''
    const save = await store.read(token.split('.')[0])
    if (!save?.tokens.includes(token)) return c.json({ error: 'Please log in again.' }, 401)
    c.set('employee', save.employee)
    await next()
  })

  app.get('/api/me/view', async (c) => {
    const save = await store.read(c.get('employee'))
    return c.json(engine.view(save!.employee, save!.progress))
  })

  app.post('/api/me/action', async (c) => {
    const action = parseAction(await c.req.json().catch(() => null))
    if (!action) return c.json({ error: 'The portal did not understand that.' }, 400)
    return c.json(await store.update(c.get('employee'), (save) => {
      engine.act(save.progress, action)
      return engine.view(save.employee, save.progress)
    }))
  })

  return app
}
