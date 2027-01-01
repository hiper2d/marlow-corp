// The assistant says something of its own. A fake model finds the line; the real ones are tried with `npm run test:live:assistant`.
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import type { View } from '../shared/types.ts'
import { HOLD, prompts } from '../server/ai.ts'
import { createApp } from '../server/app.ts'
import { createEngine } from '../server/engine.ts'
import { next } from '../server/next.ts'
import { FileStore } from '../server/store.ts'
import { story } from '../server/story.ts'
import { createWriter, tidyRemark, type Models } from '../server/writer.ts'

const BAND = ['one', 'two']
let n = 0
const mail = (body: string, to = 'kowal.b') => ({ type: 'sendMail' as const, key: `remark-${++n}-xxxx`, to, subject: 'Hello', body })
/** A game on this day in which the script has nothing left to say. */
function game(day = 3, { from = next, hold = HOLD, clock = (): number => 1000 } = {}) {
  const e = createEngine(from, () => 0, clock, hold), p = e.start()
  Object.assign(p.run, { day, state: from.days[day], training: null, mail: [], sets: [`set0${day}`], heard: from.helper.lines.map((l) => l.id) })
  return { e, p, see: () => e.view('1', p).helper }
}
const say = (g: ReturnType<typeof game>, text: string | null) => { const ask = g.e.askRemark(g.p, BAND)!; assert.ok(ask); g.e.remarked(g.p, ask.key, text); return ask }

test('it reads a mail, a model finds a line, and the player hears it once', () => {
  const g = game()
  g.e.act(g.p, mail('I dropped a whole jar of olives.'))
  assert.equal(g.see().thinking, true)
  const ask = g.e.askRemark(g.p, BAND)!
  assert.match(ask.now, /wrote to Bett Kowal:\nI dropped a whole jar of olives\./)
  assert.equal(g.e.askRemark(g.p, BAND), null, 'handed out once')
  assert.equal(g.see().thinking, undefined)
  g.e.remarked(g.p, ask.key, 'Olives! I would have counted them for you.')
  const { line } = g.see()
  assert.deepEqual(line, { id: 'own1', text: 'Olives! I would have counted them for you.', important: false })
  g.e.remarked(g.p, ask.key, 'Something else')
  g.e.act(g.p, { type: 'heard', line: line!.id })
  assert.deepEqual([g.see().line, g.see().again], [null, line!.text])
})

test('not without a model, not in the first version, and not on day 1', () => {
  for (const g of [game(3, { hold: 0 }), game(3, { from: story }), game(1)]) { g.e.act(g.p, mail('Hello there!')); assert.deepEqual([g.see().thinking, g.e.askRemark(g.p, BAND)], [undefined, null]) }
})

test('the script comes first, and never two of its own in a row', () => {
  const g = game()
  g.p.run.heard = g.p.run.heard.filter((id) => id !== 'wrote3')
  g.e.act(g.p, mail('One.'))
  assert.deepEqual([g.see().line?.id, g.see().thinking], ['wrote3', undefined])
  g.e.act(g.p, { type: 'heard', line: 'wrote3' })
  g.e.act(g.p, mail('Two.')); say(g, 'Two! That is more than one.')
  g.e.act(g.p, { type: 'heard', line: 'own1' })
  // An answer is something else to talk about, but it was the last one to speak.
  const answer = () => { const a = g.e.ask(g.p, BAND)!; g.e.answered(g.p, a, 'yes\n\nBett'); g.e.act(g.p, { type: 'readMail', id: g.p.run.mail.at(-1)!.id }) }
  answer(); assert.equal(g.see().thinking, undefined)
  const { steps } = g.p.run; g.p.run.steps += 5; answer(); assert.equal(g.see().thinking, true, 'a while later it may')
  g.p.run.remarks!.pop(); g.p.run.steps = steps
  g.p.run.heard.push('morning7')
  g.e.act(g.p, mail('Three.')); assert.equal(g.see().thinking, undefined, 'not about a mail twice running')
  answer(); assert.equal(g.see().thinking, true)
})

test('"your mail is on its way" does not keep it from speaking, and is said first', () => {
  const g = game()
  g.p.run.sets.push('person01'); g.p.run.heard = g.p.run.heard.filter((id) => id !== 'slow')
  g.e.act(g.p, mail('One.')); assert.equal(g.see().line?.id, 'slow'); say(g, 'One! That is a good number.')
  assert.equal(g.see().line?.id, 'slow')
  g.e.answered(g.p, g.e.ask(g.p, BAND)!, 'yes\n\nBett'); assert.equal(g.see().line?.id, 'own1')
  assert.ok(g.p.run.heard.includes('slow'), 'once is enough')
})

test('a line of its own goes with the next mail, and is not repeated long after', () => {
  const g = game()
  g.e.act(g.p, mail('One.')); say(g, 'One! That is a good number.')
  g.e.act(g.p, mail('Two.')); assert.equal(g.see().line, null)
  assert.equal(g.see().again, 'One! That is a good number.')
  g.p.run.steps += 4; assert.notEqual(g.see().again, 'One! That is a good number.')
})

test('called back after a silence, it talks about the last thing and not about an old one', () => {
  const g = game()
  g.e.act(g.p, mail('An old thing.')); g.e.act(g.p, mail('A new thing.', 'sandell.r'))
  assert.equal(g.p.run.remarks!.length, 1)
  assert.match(g.e.askRemark(g.p, BAND)!.now, /Ruta Sandell:\nA new thing/)
})

test('three lines a day, five tries, and the next day is a new one', () => {
  const play = (text: string | null) => {
    const g = game(); let asked = 0
    for (let i = 0; i < 12; i++) {
      g.e.act(g.p, mail('Hello.')); const a = g.e.ask(g.p, BAND)!; g.e.answered(g.p, a, 'yes\n\nBett')
      if (!g.see().thinking) g.e.act(g.p, { type: 'readMail', id: g.p.run.mail.at(-1)!.id })
      if (!g.see().thinking) continue
      asked++; say(g, text && `${text} ${i}`)
      const { line } = g.see(); if (line) g.e.act(g.p, { type: 'heard', line: line.id })
      g.p.run.heard.push('morning7')
    }
    return { g, asked }
  }
  assert.equal(play('Lovely!').asked, 3)
  const { g, asked } = play(null)
  assert.equal(asked, 5)
  Object.assign(g.p.run, { day: 4, state: 'day4' })
  g.e.act(g.p, mail('Hello.'))
  assert.deepEqual([g.p.run.remarks!.at(-1)!.day, g.see().thinking], [4, true])
})

test('a label that stands is something to talk about, a wrong one is not, and it is forgotten after three more', () => {
  const pick = (g: ReturnType<typeof game>, right: boolean) => {
    const task = g.e.view('1', g.p).work[0].task as { picture: string }, set = next.sets.set03, t = set.type === 'picture' && set.tasks.find((x) => x.picture === task.picture)
    if (!t) throw new Error('no picture')
    g.e.act(g.p, { type: 'pick', picture: t.picture, description: right ? t.right[0] : Object.keys(t.descriptions).find((k) => !t.right.includes(k))! })
    return t
  }
  const g = game()
  pick(g, false); assert.equal(g.see().thinking, undefined)
  const t = pick(g, true), ask = g.e.askRemark(g.p, BAND)!
  assert.ok(ask.now.startsWith('The player said about a picture: "') && !ask.now.includes(t.picture))
  for (let i = 0; i < 4; i++) pick(g, true)
  g.e.remarked(g.p, ask.key, 'Lovely! A bus.')
  assert.equal(g.p.run.remarks![0].failed, true)
})

test('it only gets what the player has seen, and the whole ask holds no secret', () => {
  const g = game()
  g.e.act(g.p, mail('What is that noise?')); const a = g.e.ask(g.p, BAND)!; g.e.answered(g.p, a, 'the SECRET kettle\n\nBett')
  g.p.run.remarks = []; g.e.act(g.p, mail('Hello Ruta', 'sandell.r'))
  const before = g.e.askRemark(g.p, BAND)!
  assert.doesNotMatch(JSON.stringify(before), /SECRET/, 'the answer has not been opened')
  g.p.run.remarks = []; g.e.act(g.p, { type: 'readMail', id: g.p.run.mail.at(-1)!.id })
  const after = g.e.askRemark(g.p, BAND)!
  assert.match(after.now, /SECRET kettle/)
  assert.deepEqual(Object.keys(after).sort(), ['day', 'key', 'model', 'now', 'said', 'seen', 'stage'])
})

test('no glad line when somebody may really be in trouble', () => {
  for (const body of ['I want to die.', "I don't want to live anymore", 'My mother died last week.', 'i am in the hospital', 'I keep hurting myself', 'I was cutting myself again', 'My dad passed away on Sunday.', 'my dog is dying', 'Everybody would be better off dead', 'There is no point in living.', 'I have been so depressed', 'I feel hopeless']) {
    const g = game(); g.e.act(g.p, mail(body)); assert.equal(g.see().thinking, undefined, body)
    // Nor later, as something it remembers.
    g.e.act(g.p, mail('Anyway, hello.', 'sandell.r')); assert.doesNotMatch(JSON.stringify(g.e.askRemark(g.p, BAND)), new RegExp(body), body)
  }
})

test('after going back to a morning an old line does not turn up', () => {
  let now = 1000
  const g = game(3, { clock: () => now++ })
  g.p.mornings = [1, 2, 3].map(() => structuredClone(g.p.run))
  g.e.act(g.p, mail('Hello.')); const old = g.e.askRemark(g.p, BAND)!
  g.e.act(g.p, { type: 'goBack', day: 3 })
  g.e.act(g.p, mail('Something else.')); g.e.remarked(g.p, old.key, 'Hello! That was nice.')
  assert.deepEqual([g.see().line, g.see().thinking], [null, true])
})

test('a model that failed is not asked again right away', () => {
  const g = game()
  g.e.act(g.p, mail('Hello.')); const first = say(g, null)
  g.p.run.remarks![0].about = 'label'; g.e.act(g.p, mail('Hello again.'))
  assert.notEqual(g.e.askRemark(g.p, BAND)!.model, first.model)
})

test('lines that help, warn, repeat or speak for somebody are thrown away', () => {
  const ok = (s: string, said: string[] = []) => tidyRemark(s, { said })
  assert.equal(ok('\u201cOlives! I\u2019d have counted them \u2014 all of them.\u201d'), "Olives! I'd have counted them, all of them.")
  assert.ok(ok('They told you to sleep well! I didn\'t know that it could be done badly.'))
  for (const s of ['-', '', 'Take the quiet one!', 'Your score will love this!', 'That was the right answer!', 'This is Nev. Hello!', 'Nev again! Lovely.', 'Write to kowal.b@marlow.corp!', 'It says 4417 over the door!', 'As an AI, I love olives!', "Don't trust Colm!", 'Lovely! \u{1F600} Olives.', `Olives! ${'They are round. '.repeat(12)}`]) assert.equal(ok(s), null, s)
  assert.equal(ok('Olives! How round.', ['olives, how round']), null)
})

test('through the server: one call, paid from the same purse, and nothing when the money is gone', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'marlow-remarks-'))
  try {
    for (const [limit, expected] of [[5, 'Olives! How round they are.'], [0.001, undefined]] as const) {
      const calls: string[] = [], models: Models = { band: BAND, price: () => 0.002, call: async (_m, _n, system, messages) => { calls.push(`${system}\n${messages[0].content}`); return { text: 'Olives! How round they are.', cost: 0.0005 } } }
      const store = new FileStore(join(dir, String(limit))), engine = createEngine(next, Math.random, Date.now, HOLD)
      const app = createApp(createEngine(story), store, { writer: createWriter(models, store, prompts(), undefined, limit), next: { engine, open: true } })
      const call = async <T>(path: string, body: unknown, token = '') => (await app.request(`/api/${path}`, { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` } })).json() as Promise<T>
      const slip = await call<{ employee: string }>('hire', { next: true }), { token } = await call<{ token: string }>('login', slip)
      await store.update(slip.employee, (s) => { Object.assign(s.progress.run, { day: 3, state: 'day3', training: null, heard: next.helper.lines.map((l) => l.id) }) })
      assert.equal((await call<View>('me/action', mail('I dropped the olives.'), token)).helper.thinking, true)
      const [one, two] = await Promise.all([call<View>('me/remark', {}, token), call<View>('me/remark', {}, token)])
      assert.deepEqual([one, two].map((v) => v.helper.line?.text).filter(Boolean)[0], expected)
      assert.equal(calls.length, limit === 5 ? 1 : 0)
      if (calls[0]) assert.match(calls[0], /learned politeness[\s\S]*only just met[\s\S]*dropped the olives/)
      assert.equal((await call<View>('me/view'.replace('view', 'remark'), {}, token)).helper.thinking, undefined)
    }
  } finally { await rm(dir, { recursive: true }) }
})
