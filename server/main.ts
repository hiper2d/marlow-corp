import { fileURLToPath } from 'node:url'
import { serve } from '@hono/node-server'
import { createApp } from './app.ts'
import { createEngine } from './engine.ts'
import { FileStore } from './store.ts'
import { story } from './story.ts'

const port = Number(process.env.PORT ?? 8787)
const dir = process.env.DATA_DIR ?? fileURLToPath(new URL('../data', import.meta.url))
const app = createApp(createEngine(story), new FileStore(dir))
serve({ fetch: app.fetch, port }, () => console.log(`server on http://localhost:${port}`))
