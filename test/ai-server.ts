// server/main.ts with a fake writer, for `node test/play.mjs --ai`. No model is ever asked.
// It says what the script would say and fails every third time. FAKE_AI=down always fails.
import { serve } from '@hono/node-server'
import { HOLD } from '../server/ai.ts'
import { createApp } from '../server/app.ts'
import { createEngine } from '../server/engine.ts'
import { FileStore } from '../server/store.ts'
import { story } from '../server/story.ts'
import { check, type Writer } from '../server/writer.ts'

let n = 0
const writer: Writer = {
  band: ['fake-a', 'fake-b', 'fake-c', 'fake-d'],
  async write(_, ask) {
    await new Promise((ok) => setTimeout(ok, 50))
    if (process.env.FAKE_AI === 'down' || ++n % 3 === 0) return null
    return check([...ask.moves, ...ask.say].join('\n\n') || 'I read your mail twice.', ask)
  },
}
const app = createApp(createEngine(story, Math.random, Date.now, HOLD), new FileStore(process.env.DATA_DIR!), { writer, visitor: (c) => c.req.header('host') ?? 'local' })
serve({ fetch: app.fetch, port: Number(process.env.PORT) })
