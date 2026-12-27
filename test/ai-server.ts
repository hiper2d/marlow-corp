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
/** By a few words, which is often wrong. For test plays: FAKE_JUDGE=refused,asked always takes the first of these that is on the list. */
const judge: Writer['judge'] = async ({ mail, answers }) => process.env.FAKE_AI === 'down' ? null : process.env.FAKE_JUDGE?.split(',').find((a) => a in answers) ?? (answers.asked ? /\b(whatever|never mind|fine|don't care)\b/i.test(mail) ? 'whatever' : /\b(request|approved|rejected|it was|what was)\b/i.test(mail) ? 'asked' : 'other' : /^\W*(no\b|i won't|i refuse)|rather not|private/i.test(mail) ? 'refused' : mail.length < 40 || /\?\s*$/.test(mail) ? 'other' : 'did')
const writer: Writer = {
  judge,
  band: ['fake-a', 'fake-b', 'fake-c', 'fake-d'],
  async write(ask) {
    await new Promise((ok) => setTimeout(ok, 50))
    if (process.env.FAKE_AI === 'down' || ++n % 3 === 0) return null
    // After a verdict the notes are about the player, and nobody would send those.
    if (ask.moves.some((m) => /the player/i.test(m))) return check(ask.voice === 'helpdesk' ? (ask.moves.join().includes('in progress') ? "I've passed that on to Wendy. It's in progress now." : "It was the one you made. It's closed.") : "Thank you! It's in your file. We'll find you a chair!", ask)
    return check([...ask.moves, ...ask.say].join('\n\n') || 'I read your mail twice.', ask)
  },
}
const app = createApp(createEngine(story, Math.random, Date.now, HOLD), new FileStore(process.env.DATA_DIR!), { writer, visitor: (c) => c.req.header('host') ?? 'local' })
serve({ fetch: app.fetch, port: Number(process.env.PORT) })
