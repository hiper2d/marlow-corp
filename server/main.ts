import { fileURLToPath } from 'node:url'
import { serve } from '@hono/node-server'
import { createApp } from './app.ts'
import { createEngine } from './engine.ts'
import { RedisStore, redisSettings } from './redis.ts'
import { FileStore } from './store.ts'
import { story } from './story.ts'

const port = Number(process.env.PORT ?? 8787)
const dir = process.env.DATA_DIR ?? fileURLToPath(new URL('../data', import.meta.url))
const redis = redisSettings(process.env)
const store = redis ? new RedisStore(redis.url, redis.token) : new FileStore(dir)
const app = createApp(createEngine(story), store, { origins: process.env.CLIENT_ORIGIN?.split(',') })
serve({ fetch: app.fetch, port }, () => console.log(`server on http://localhost:${port}`))
