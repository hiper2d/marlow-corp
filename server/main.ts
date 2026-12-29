import { fileURLToPath } from 'node:url'
import { serve } from '@hono/node-server'
import { HOLD, writerFor } from './ai.ts'
import { createApp } from './app.ts'
import { createEngine } from './engine.ts'
import { RedisStore, redisSettings } from './redis.ts'
import { FileStore } from './store.ts'
import { next } from './next.ts'
import { story } from './story.ts'

const port = Number(process.env.PORT ?? 8787)
const dir = process.env.DATA_DIR ?? fileURLToPath(new URL('../data', import.meta.url))
const redis = redisSettings(process.env)
const store = redis ? new RedisStore(redis.url, redis.token) : new FileStore(dir)
const writer = await writerFor(process.env, store)
// The test plays as two people at once, on localhost and on 127.0.0.1. They are two visitors for the limits.
const app = createApp(createEngine(story, Math.random, Date.now, writer && HOLD), store, { writer, next: { engine: createEngine(next, Math.random, Date.now, writer && HOLD), open: process.env.MARLOW_NEXT === 'on' }, numbers: process.env.MARLOW_NUMBERS === 'on', debug: process.env.MARLOW_DEBUG === 'on', origins: process.env.CLIENT_ORIGIN?.split(','), visitor: (c) => c.req.header('host') ?? 'local' })
serve({ fetch: app.fetch, port }, () => console.log(`server on http://localhost:${port}`))
