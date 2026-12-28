// The function on Vercel. tools/build.mjs bundles it. Files written there are lost, so without a database it stays shut.
import { createHmac } from 'node:crypto'
import { getRequestListener } from '@hono/node-server'
import { Hono } from 'hono'
import { HOLD, writerFor } from './ai.ts'
import { createApp } from './app.ts'
import { createEngine } from './engine.ts'
import { RedisStore, redisSettings } from './redis.ts'
import { next } from './next.ts'
import { story } from './story.ts'

function closed() {
  const app = new Hono()
  app.get('/api/health', (c) => c.json({ ok: true, database: false }))
  app.all('*', (c) => c.json({ error: 'The portal is not open yet. Please come back later.' }, 503))
  return app
}

const settings = redisSettings(process.env)
const store = settings && new RedisStore(settings.url, settings.token), writer = store ? await writerFor(process.env, store) : undefined
const app = settings && store
  ? createApp(createEngine(story, Math.random, Date.now, writer && HOLD), store, {
    writer,
    next: { engine: createEngine(next, Math.random, Date.now, writer && HOLD), open: process.env.MARLOW_NEXT === 'on' },
    numbers: process.env.MARLOW_NUMBERS === 'on',
    origins: process.env.CLIENT_ORIGIN?.split(','),
    // Vercel sets this header itself. An address is personal, so only a keyed hash of it is ever counted.
    visitor: (c) => createHmac('sha256', settings.token).update(c.req.header('x-real-ip') ?? '').digest('base64url').slice(0, 16),
  })
  : closed()

export default getRequestListener(app.fetch)
