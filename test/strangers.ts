// node test/strangers.ts [day] [how many] [friends]: a place for test plays of the second version. Starts the game with the fake writer and
// prints logins for employees who have done the days before and have written a few mails. With `friends` Wendy likes them very much and Colm has told Bett about them. Runs until it is stopped.
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { HOLD } from '../server/ai.ts'
import { createEngine } from '../server/engine.ts'
import { next } from '../server/next.ts'
import { FileStore, SAVE_VERSION } from '../server/store.ts'
import { workDay } from './bot.ts'

const day = Number(process.argv[2] ?? 4), many = Number(process.argv[3] ?? 2), PORT = Number(process.env.STRANGERS_PORT ?? 5470), dir = mkdtempSync(join(tmpdir(), 'marlow-strangers-'))
/** What they wrote on which day, how it was taken, and what came back. */
const MAILS: [number, string, string, string, string][] = [
  [1, 'bett', 'I counted five people at that dinner as well.', 'sees', 'five!! thank you. i asked two people and they said six and went back to there desk\n\nlook at the chair when it comes back\n\nBett'],
  [2, 'helpdesk', 'What do you do down there when nobody writes?', 'friend', 'I brew beer behind the second rack. It is warm there. Batch six was a mistake, batch seven is a different mistake.\n\nNev'],
  [2, 'ruta', 'Which one could you hear?', 'believes', 'The one with the kettle. It clicks before it boils, and it never boils. You are the first one who asked.\n\nRuta'],
  [3, 'bett', 'Is that your cardigan in the picture?', 'sees', 'its mine and its on MY chair. nobody has been in my kitchen. i checked the door twice\n\nBett'],
]
const FRIENDS: typeof MAILS = [
  [1, 'wendy', 'How was your evening? I hope the soup was good.', 'warm', "It was lovely, thank you! Nobody has asked me that on a form or off it.\n\nWendy Aldous\nHuman Resources"],
  [2, 'wendy', 'I had to think of you at breakfast. What is on your radio?', 'flirts', "Of me! I've put the form down for a moment. It's the station with the slow songs. I sing along when nobody can hear it.\n\nWendy"],
  [2, 'colm', 'No, I do not believe that it is for a computer. They are hiding something.', 'agrees', "I KNEW it. We should compare notes. Have you ever seen a picture of a beach here?\n\nColm"],
  [3, 'wendy', 'Toast is right. Did you dream of anything nice?', 'flirts', "Of a harbor! One piece was missing, and you came and brought it. Isn't that silly?\n\nWendy"],
]
if (process.argv[4] === 'friends') MAILS.push(...FRIENDS)
const store = new FileStore(dir), pictures = Object.values(next.sets).flatMap((s) => s.type === 'picture' ? s.tasks : [])
for (let i = 1; i <= many; i++) {
  const engine = createEngine(next, Math.random, Date.now, HOLD), p = engine.start()
  const careful: typeof engine.act = (p, a) => engine.act(p, a.type === 'pick' ? { ...a, description: pictures.find((t) => t.picture === a.picture)!.right[0] } : a)
  while (p.run.day < day) {
    for (const [d, person, body, verdict, answer] of MAILS) if (d === p.run.day) {
      engine.act(p, { type: 'sendMail', key: `stranger-${d}-${person}`, to: next.people[person].address.split('@')[0], subject: 'Hello', body })
      const ask = engine.ask(p, ['nobody'])!
      engine.answered(p, engine.judged(p, ask, verdict, 'none') ?? ask, answer)
    }
    if (!workDay({ ...engine, act: careful }, p, () => 'a')) throw new Error(`day ${p.run.day} could not be prepared`)
    engine.act(p, { type: 'clockIn' })
  }
  const employee = String(700000 + i), password = `stranger-${i}`
  await store.create({ version: SAVE_VERSION, employee, password, tokens: [], progress: p })
  console.log(`http://127.0.0.1:${PORT}/?next employee ${employee} password ${password}`)
}
const servers = [['test/ai-server.ts'], ['node_modules/vite/bin/vite.js', 'client']].map((args) => spawn(process.execPath, args, { cwd: new URL('..', import.meta.url).pathname, env: { ...process.env, DATA_DIR: dir, PORT: String(PORT + 3000), CLIENT_PORT: String(PORT) }, stdio: ['ignore', 'ignore', 'inherit'] }))
const stop = () => { servers.forEach((s) => s.kill()); rmSync(dir, { recursive: true, force: true }); process.exit() }
process.on('SIGTERM', stop); process.on('SIGINT', stop)
