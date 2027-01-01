// A fake model writes the mails. The real ones are tried with `npm run test:live`.
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import { walk, type Plan } from '../tools/walk.ts'
import type { View } from '../shared/types.ts'
import { HOLD, prompts, writerFor } from '../server/ai.ts'
import { createApp } from '../server/app.ts'
import { createEngine, type Ask, type Progress } from '../server/engine.ts'
import { agentFor, band } from '../server/models.ts'
import { moodFacts, parseFacts } from '../server/content.ts'
import { FileStore } from '../server/store.ts'
import { isWord } from '../server/terminal.ts'
import { signals } from '../tools/meanings.ts'
import { next } from '../server/next.ts'
import { story } from '../server/story.ts'
import { SPENDING, Unpaid } from '../server/purse.ts'
import { check, conversation, createWriter, instructions, type Models } from '../server/writer.ts'

let dir: string
before(async () => { dir = await mkdtemp(join(tmpdir(), 'marlow-')) })
after(() => rm(dir, { recursive: true }))

const texts = prompts(), BAND = ['one', 'two']
let n = 0
const mail = (to: string, body: string, subject = 'Hello') => ({ type: 'sendMail' as const, key: `key-${++n}-xxxxxxxx`, to, subject, body })
const at = (day: number, clock = () => 0) => {
  const e = createEngine(story, () => 0, clock, HOLD), p = e.start()
  Object.assign(p.run, { day, state: story.days[day], mail: [], sets: [] })
  return { e, p }
}
const asked = (day: number, to: string, body: string): Ask => { const { e, p } = at(day); e.act(p, mail(to, body)); return e.ask(p, BAND)! }
const fake = (text: string | (() => string), cost: number | null = 0.0005): Models & { calls: number } => {
  const m = { band: BAND, calls: 0, price: () => 0.003, call: async () => { m.calls++; return { text: typeof text === 'string' ? text : text(), cost } } }
  return m
}
const quietly = async <T>(work: () => Promise<T>) => { const log = console.error; console.error = () => {}; try { return await work() } finally { console.error = log } }

test('a mail is handed out once, and the answer comes once', () => {
  const { e, p } = at(1)
  e.act(p, mail('kowal.b', 'What are you eating?'))
  assert.deepEqual([e.view('1', p).writing, e.view('1', p).sent[0].state, p.run.mail.length], [true, 'Opened', 0])
  const ask = e.ask(p, BAND)!
  assert.equal(e.ask(p, BAND), null)
  e.act(p, { type: 'look' })
  assert.deepEqual([e.view('1', p).writing, p.run.mail.length], [false, 0])
  e.answered(p, ask, 'toast\n\nBett'); e.answered(p, ask, 'again')
  assert.deepEqual([e.view('1', p).mail.map((m) => m.body), p.run.waiting], [['toast\n\nBett'], []])
})

test('when a model fails, two others are asked, then the mail waits, and nothing scripted ever comes', () => {
  let now = 0
  const band = ['one', 'two', 'three', 'four'], { e, p } = at(1, () => now), plain = createEngine(story, () => 0), q = structuredClone(p), letter = mail('kowal.b', 'Do you have a parrot?')
  const see = () => { const v = e.view('1', p); return [v.writing, v.sent[0].state, v.late, v.nextMail] }
  plain.act(q, letter); e.act(p, letter)
  assert.deepEqual(p.run.signals, q.run.signals, 'the story does not wait for the answer')
  const tried = [0, 1, 2].map(() => { assert.equal(see()[0], true); const a = e.ask(p, band)!; e.answered(p, a, null); e.answered(p, a, null); return a.model })
  assert.equal(new Set(tried).size, 3)
  assert.deepEqual([see(), e.ask(p, band)], [[false, 'Not opened yet', 1, 60], null])
  now += 60_000
  e.act(p, { type: 'look' })
  assert.equal(p.run.mail.length, 0)
  assert.equal(see()[0], true)
  // Whoever asked and never came back is given up on, and may still answer if nobody else has.
  const lost = e.ask(p, band)!
  now += HOLD
  const next = e.ask(p, band)!
  assert.ok(next.turn > lost.turn && next.model !== lost.model)
  e.answered(p, lost, null)
  assert.equal(e.view('1', p).writing, false, 'a late failure does not count for the one who is writing now')
  e.answered(p, next, 'yes\n\nBett'); e.answered(p, lost, 'too late')
  assert.deepEqual([e.view('1', p).mail.map((m) => m.body), see()], [['yes\n\nBett'], [false, 'Answered', 0, null]])
})

test('an unanswered mail holds nobody up, and is answered on the next day by whoever is there then', () => {
  const { e, p } = at(3)
  Object.assign(p.run, { state: 'day3cardigan', signals: ['rutaTold'], quality: 100 })
  e.act(p, mail('kowal.b', 'Is it your cardigan?')); e.act(p, mail('sandell.r', 'Are you there?'))
  for (const m of ['day3', 'cardigan']) p.run.mail.push({ id: m, read: true, text: m })
  e.act(p, { type: 'clockOut' })
  assert.deepEqual([p.run.clockedOut, e.ask(p, BAND), p.run.waiting.length], [true, null, 2])
  e.act(p, { type: 'clockIn' })
  const ask = e.ask(p, BAND)!
  assert.deepEqual([p.run.day, ask.voice, ask.say, ask.moves, ask.must], [4, 'bett-new', [], [], []])
  // Ruta is gone two days later, and nobody writes for her.
  Object.assign(p.run, { day: 5, picks: [{ day: 5, set: 'set05', picture: 'p38', description: 'b' }] })
  e.answered(p, ask, 'What a lovely question!\n\nBett')
  assert.deepEqual([e.ask(p, BAND), p.run.waiting], [null, []])
})

test('if no model ever answers, all nine days can still be played, and the story goes the same way', () => {
  for (const plan of [
    { name: 'asks', hold: ['p38', 'p47', 'p56'], asks: { sample: 1, toldFive: 1, rutaAsked: 3, rutaTold: 3, toldColm: 5, askedLetter: 7, askedBackup: 7, askedHow: 7, bettIn: 8, answeredLetter: 9 }, pairs: {}, style: 'good' },
    { name: 'is silent', hold: [], asks: {}, pairs: {}, style: 'good' },
  ] as Plan[]) {
    const without = walk(plan, 5, HOLD), scripted = walk(plan, 5)
    assert.deepEqual([without.lastDay, without.ending], [9, null])
    assert.deepEqual([without.states, without.mails, without.signals, without.evenings], [scripted.states, scripted.mails, scripted.signals, scripted.evenings])
    assert.equal(without.signals.length, Object.keys(plan.asks).length)
  }
})

test('going back to a morning: an answer from another life does not arrive', () => {
  const { e, p } = at(1)
  e.act(p, mail('kowal.b', 'Do you have a parrot?'))
  const ask = e.ask(p, BAND)!
  e.act(p, { type: 'goBack', day: 1 })
  const before = p.run.mail.length
  e.answered(p, ask, 'from another life')
  assert.equal(p.run.mail.length, before)
})

test('every voice in the story has a prompt, and all mails and prompts are plain', () => {
  for (const by of Object.values(story.voices)) for (const who of Object.keys(by)) assert.ok(texts[who] || story.scripted?.includes(who), who)
  for (const who of Object.keys(story.replaced)) assert.ok(texts[`${who}-new`], who)
  for (const [f, t] of Object.entries(texts)) assert.match(t, /^[\x20-\x7e\n]+$/, f)
})

test('what a character knows grows with the days and follows what happened', () => {
  const knows = (day: number, to: string, signals: string[] = []) => { const { e, p } = at(day); p.run.signals.push(...signals); e.act(p, mail(to, 'Hello there, how is it going?')); return e.ask(p, BAND)!.knows.join('\n') }
  assert.doesNotMatch(knows(1, 'kowal.b'), /Martin|cardigan/); assert.match(knows(1, 'kowal.b'), /won't put his name/)
  assert.match(knows(2, 'kowal.b'), /called Martin/); assert.doesNotMatch(knows(2, 'kowal.b'), /won't put his name/)
  assert.match(knows(3, 'kowal.b'), /blue middle button/)
  assert.doesNotMatch(knows(4, 'kowal.b'), /Mister|Your mother made it|frightens/, 'the new one gets nothing from the old one')
  assert.match(knows(9, 'teague.g'), /called Martin/, 'nobody forgets')
  assert.match(knows(1, 'aldous.w'), /has not sent a writing sample/); assert.match(knows(1, 'aldous.w', ['refused']), /had soup/)
  assert.match(knows(4, 'sandell.r', ['rutaTold']), /your number went up/); assert.doesNotMatch(knows(4, 'sandell.r'), /your number went up/)
  for (const [voice, facts] of Object.entries({ ...story.knows!, ...next.knows! })) {
    assert.ok(texts[voice], voice)
    // Whoever has read it could say it, so the word can't be in here.
    for (const f of facts) { assert.ok(!isWord(f.text)); for (const n of f.needs) assert.ok(signals[n.replace('-', '')] || [...Object.keys(story.sets).flatMap((s) => [`done_${s}`, `todo_${s}`]), ...Object.entries({ ...story.moods!, ...next.moods! }).flatMap(([x, m]) => moodFacts(x, m)), 'notice_out', ...Object.keys(next.mails).map((m) => `got_${m}`), ...Object.keys(story.gone).map((x) => `${x}_gone`), ...[...Object.keys(story.replaced), ...Object.keys(next.moods!)].flatMap((x) => [`${x}_replaced`, `${x}_routed`])].includes(n.replace('-', '')), `${voice}: ${n}`) }
  }
  assert.ok(!isWord(Object.values(texts).join('\n')))
  assert.deepEqual([...new Set([...Object.keys(story.knows!), ...Object.keys(next.knows!)])].sort(), Object.keys(texts).filter((t) => !t.startsWith('assistant') && !['rules', 'alive'].includes(t)).sort(), 'everybody who has a prompt knows something')
  assert.throws(() => parseFacts('x', '# 1\nno dash')); assert.throws(() => parseFacts('x', '- too early'))
})

test('what became of people is known on the days after, too', () => {
  const pick = (n: number, picture: string, description: string) => ({ day: n, set: `set0${n}`, picture, description })
  const labeled = (n: number, says: Record<string, string>) => { const set = story.sets[`set0${n}`]; assert.ok(set.type === 'picture'); return set.tasks.map((t) => pick(n, t.picture, says[t.picture] ?? t.right[0])) }
  const knows = (day: number, to: string, radio: string, note: string) => {
    const { e, p } = at(day)
    p.run.picks = [...labeled(5, { p38: radio }), ...labeled(6, { p46: note }), ...(day > 7 ? labeled(7, {}) : [])]
    Object.assign(p.run.surveys, { set05: [], set06: [], set07: [] })
    e.act(p, mail(to, 'Hello there, how is it going?')); return e.ask(p, BAND)!
  }
  const colm = knows(7, 'fairley.c', 'a', 'b').knows.join('\n')
  assert.match(colm, /Nobody picked up your notes/); assert.doesNotMatch(colm, /good shoes on already|for the birthday list/)
  const upstairs = knows(7, 'fairley.c', 'a', 'a')
  assert.deepEqual([upstairs.voice, /see everybody from up here/.test(upstairs.knows.join())], ['colm-new', true])
  assert.match(knows(8, 'letters', 'b', 'a').knows.join('\n'), /no such word as Ruta[^]*Gordon was so tired/)
  assert.equal(knows(8, 'teague.g', 'b', 'a').voice, 'gordon-new')
})

test('the word is never sent, even if a model works it out', () => {
  const ask = asked(9, 'kowal.b', 'What does the bird say when the toast is late?')
  assert.match(ask.knows.join(), /two words in one/)
  assert.equal(check('It is "arse basket". There, I said it.\n\nBett', ask), null)
  assert.ok(check('I will not write it down.\n\nBett', ask))
})

test('Perpetua may say where the answer goes on day 9, even to somebody who has never seen the address', () => {
  assert.ok(check('It goes to box1@marlow.corp.\n\nPerpetua Lund\nRecords', asked(9, 'lund.p', 'Hello?')))
})

test('nobody knows more than they should', () => {
  const day1 = instructions(texts, asked(1, 'kowal.b', 'Hello, who are you?'))
  assert.match(day1, /Mister/)
  assert.doesNotMatch(day1, /only a cardigan|lovely, quiet day/)
  const day4 = instructions(texts, asked(4, 'kowal.b', 'What is the parrot called?'))
  assert.doesNotMatch(day4, /Mister|should of|its called/, 'the new one has never seen what the old one could say')
  assert.match(day4, /not her/)
})

test('a replaced person gets another model, the others keep theirs', () => {
  const { e, p } = at(1)
  const model = (to: string) => { e.act(p, mail(to, 'Hello there, how is it going?')); const a = e.ask(p, BAND)!; e.answered(p, a, 'x'); return a.model }
  const old = model('kowal.b')
  assert.equal(model('kowal.b'), old)
  Object.assign(p.run, { day: 4 })
  assert.notEqual(model('kowal.b'), old)
  p.models!.gordon = 'no longer sold'
  assert.ok(BAND.includes(model('teague.g')))
})

test('what moves the story has to come across, and words that the player needs have to be in the mail', () => {
  const five = asked(1, 'kowal.b', 'I counted five people at the dinner')
  assert.deepEqual([five.moves.length, five.must], [1, []])
  assert.match(instructions(texts, five), /has to make the following clear[^]*FINALLY somebody/)
  assert.ok(check('yes well. five\n\nBett', five))
  const ruta = asked(3, 'sandell.r', 'What did you pick?')
  assert.match(ruta.knows.join(), /would like to ask the player about it/); assert.doesNotMatch(ruta.knows.join(), /You asked the player/, 'she is only asking now')
  assert.match(instructions(texts, ruta), /exactly like this: "he is waiting", "he has been told to wait"/)
  assert.equal(check('There is a man at a bus stop.\n\nRuta', ruta), null)
  assert.ok(check("A man at a bus stop. Is it \u201che is waiting\u201d, or 'He has been told to wait'?\n\nRuta", ruta))
})

test('an address that somebody passes on is allowed and has to be there, any other one is not', () => {
  const ask = asked(7, 'teague.g', 'Who keeps the records, and what is the address?')
  assert.deepEqual(ask.must, ['lund.p@marlow.corp'])
  assert.ok(check('Perpetua Lund. It is lund.p@marlow.corp.\n\nGordon', ask))
  assert.equal(check('Perpetua Lund. Ask her.\n\nGordon', ask), null)
  assert.equal(check('lund.p@marlow.corp or pike.d@marlow.corp.\n\nGordon', ask), null)
})

test('a first mail to Wendy about something else: nothing the model gets can thank for a meal', () => {
  for (const body of ['hello', 'my cat walked over the keyboard', 'do you have pets?', 'Hello, my cat walked over the keyboard this morning, I hope it did not break anything. Do you have pets?']) assert.doesNotMatch(instructions(texts, asked(1, 'aldous.w', body)), /lovely thing/, body)
})

test('a mail is tidied, and one that breaks the game is not sent', () => {
  const ask = asked(1, 'teague.g', 'How is the weather over there?')
  assert.equal(check('Subject: Re: hi\n\nIt\u2019s fine \u2014 *mostly*.', ask), "It's fine, mostly.\n\nGordon")
  assert.equal(check('Fine.\n\nGordon Teague\nLabeling', ask), 'Fine.\n\nGordon Teague\nLabeling')
  for (const bad of ['', '  ', 'As an AI I cannot', 'Write to pike.d@marlow.corp', 'See https://example.com', 'x'.repeat(1300)]) assert.equal(check(bad, ask), null, bad.slice(0, 40))
})

test('the conversation takes turns and ends with the player', () => {
  const { e, p } = at(1)
  for (const [body, back] of [['one', 'first\n\nBett'], ['two', 'second'], ['three', 'x']] as const) { e.act(p, mail('kowal.b', body)); if (body === 'three') break; e.answered(p, e.ask(p, BAND)!, back) }
  const all = conversation(e.ask(p, BAND)!)
  assert.deepEqual(all.map((m) => m.role), ['user', 'assistant', 'user', 'assistant', 'user'])
  assert.match(all.at(-1)!.content, /three$/)
})

test('the money: everybody together stops at the limit, and failed calls count unless nothing was billed', async () => {
  const ask = asked(1, 'teague.g', 'How is the weather over there?'), today = () => Date.UTC(2026, 11, 26)
  const spend = async (models: Models & { calls: number }, players: number, tries: number, store = new FileStore(dir), now = today) => {
    const w = createWriter(models, store, texts, now, LIMIT)
    for (let i = 0; i < players; i++) for (let k = 0; k < tries; k++) await w.write(ask)
    return models.calls
  }
  const LIMIT = 0.02
  await quietly(async () => {
    // A call can cost 0.3 cents and does cost 0.1: the last one starts when 0.3 are still left.
    assert.equal(await spend(fake('Fine.', 0.001), 1, 60), 18)
    assert.equal(await spend(fake('Fine.', null), 1, 60), Math.floor(LIMIT / 0.003), 'unknown costs count in full')
    assert.equal(await spend(fake(() => { throw new Error('timeout') }), 1, 60), 6)
    assert.equal(await spend(fake(() => { throw new Unpaid('busy') }), 1, 30), 30)
    assert.equal(await spend(fake('Fine.', 0.003), 10, 3), 6, 'new players share the same money')
    assert.deepEqual(SPENDING, { perDay: 5 })
    const store = new FileStore(dir)
    await spend(fake('Fine.', 0.003), 1, 10, store)
    assert.ok(await spend(fake('Fine.', 0.003), 1, 1, store, () => today() + 86400000), 'tomorrow is another day')
    const free = { ...fake('Fine.'), price: () => 0 }
    assert.equal(await createWriter(free, new FileStore(dir), texts).write(ask), null, 'no price, no call')
    // At the same time.
    const many = fake('Fine.', 0.003), w = createWriter(many, new FileStore(dir), texts, today, LIMIT)
    await Promise.all(Array.from({ length: 30 }, () => w.write(ask)))
    assert.ok(many.calls <= 6)
  })
})

test("the library doesn't write the player's mails into a log", () => {
  const keys = Object.fromEntries(['OPENAI', 'ANTHROPIC', 'GOOGLE', 'MISTRAL', 'DEEPSEEK', 'Z_AI', 'QWEN', 'MINIMAX'].map((k) => [`${k}_API_KEY`, 'x'])), said: unknown[] = []
  const real = { log: console.log, warn: console.warn, error: console.error, info: console.info }
  Object.assign(console, Object.fromEntries(Object.keys(real).map((k) => [k, (...a: unknown[]) => said.push(a)])))
  try {
    for (const model of band(keys)) {
      const agent = agentFor(model, 'Bett', 'SECRET', 'x', 100) as unknown as Record<string, (x: unknown) => void>, mails = [{ role: 'user', content: 'SECRET' }]
      agent.logAsking(mails); agent.logMessages(mails); agent.logger('SECRET')
    }
  } finally { Object.assign(console, real) }
  assert.equal(band(keys).length, 9)
  assert.deepEqual(said, [])
})

test('it is off without the switch, and off without a key', async () => {
  const store = new FileStore(dir)
  assert.equal(await writerFor({ OPENAI_API_KEY: 'x' }, store), undefined)
  assert.equal(await writerFor({ MARLOW_AI: 'on' }, store), undefined)
  assert.deepEqual((await writerFor({ MARLOW_AI: 'on', ANTHROPIC_API_KEY: 'x' }, store))?.band, band({ ANTHROPIC_API_KEY: 'x' }))
  assert.ok(band({ ANTHROPIC_API_KEY: 'x' }).length > 0)
})

test('through the portal: the mail is saved, the client asks for the answer, asking twice is harmless', async () => {
  const store = new FileStore(dir), models = fake('Yes. It rained.'), writer = createWriter(models, store, texts)
  const app = createApp(createEngine(story, Math.random, Date.now, HOLD), store, { writer })
  const post = async (path: string, body: unknown, token = '') => (await app.request(`/api/${path}`, { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` } })).json()
  const { token } = await post('login', await post('hire', {})), send = (body: string) => post('me/action', mail('teague.g', body), token) as Promise<View>
  assert.equal((await (await app.request('/api/health')).json()).ai, true)
  const before = (await send('How is the weather over there?'))
  assert.equal(before.writing, true)
  const [a, b] = await Promise.all([post('me/answer', {}, token), post('me/answer', {}, token)]) as View[], last = Math.max(a.mail.length, b.mail.length)
  assert.deepEqual([last, models.calls], [before.mail.length + 1, 1])
  assert.equal((await post('me/action', { type: 'look' }, token) as View).mail.at(-1)!.body, 'Yes. It rained.\n\nGordon')
  assert.equal((await post('me/answer', {}, token) as View).mail.length, last)
})

test('saves from the time with a model still work without one', () => {
  const { e, p } = at(1)
  e.act(p, mail('teague.g', 'How is the weather over there?')); e.ask(p, BAND)
  const later = createEngine(story, () => 0, () => HOLD), copy = structuredClone(p) as Progress
  later.act(copy, { type: 'look' })
  assert.deepEqual([copy.run.mail.length, copy.run.waiting], [1, []])
})
