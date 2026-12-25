import { randomInt, randomUUID } from 'node:crypto'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import type { Action, Slip } from '../shared/types.ts'
import { act, newSave, viewOf, type Save } from './game.ts'

// In memory for now: a server restart forgets everyone. The storage interface is task 3.
const saves = new Map<string, Save>()
const tokens = new Map<string, string>()

const WORDS = ['teacup', 'stapler', 'pencil', 'raincoat', 'biscuit', 'lampshade', 'envelope', 'doormat']

export const app = new Hono<{ Variables: { save: Save } }>()

app.use('/api/*', cors({ origin: process.env.CLIENT_ORIGIN?.split(',') ?? '*' }))

/** The starting slip. The portal makes up the login so nobody types a real password. */
app.post('/api/hire', (c) => {
  let employee: string
  do employee = String(randomInt(100000, 1000000)); while (saves.has(employee))
  const slip: Slip = { employee, password: `${WORDS[randomInt(WORDS.length)]}${randomInt(10, 100)}` }
  saves.set(employee, newSave(slip.employee, slip.password))
  return c.json(slip)
})

app.post('/api/login', async (c) => {
  const { employee, password } = await c.req.json<Slip>().catch(() => ({ employee: '', password: '' }))
  const save = saves.get(String(employee).trim())
  if (!save || save.password !== String(password).trim().toLowerCase()) {
    return c.json({ error: 'Employee number or password not recognized.' }, 401)
  }
  const token = randomUUID()
  tokens.set(token, save.employee)
  return c.json({ token })
})

app.use('/api/me/*', async (c, next) => {
  const token = c.req.header('Authorization')?.replace(/^Bearer /, '') ?? ''
  const save = saves.get(tokens.get(token) ?? '')
  if (!save) return c.json({ error: 'Please log in again.' }, 401)
  c.set('save', save)
  await next()
})

app.get('/api/me/view', (c) => c.json(viewOf(c.get('save'))))

app.post('/api/me/action', async (c) => {
  const action = await c.req.json<Action>().catch(() => null)
  if (!action) return c.json({ error: 'The portal did not understand that.' }, 400)
  act(c.get('save'), action)
  return c.json(viewOf(c.get('save')))
})
