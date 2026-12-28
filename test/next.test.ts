// The second version of the game (server/next.ts): people one can befriend, and what they do for a friend. No real model is asked.
import assert from 'node:assert/strict'
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { HOLD, prompts } from '../server/ai.ts'
import { createApp } from '../server/app.ts'
import { createEngine } from '../server/engine.ts'
import { next } from '../server/next.ts'
import { FileStore } from '../server/store.ts'
import { story } from '../server/story.ts'
import { check, instructions, type Writer } from '../server/writer.ts'
import type { View } from '../shared/types.ts'
import { workDay } from './bot.ts'

const BAND = ['one', 'two'], texts = prompts()
let n = 0
const mail = (to: string, body: string) => ({ type: 'sendMail' as const, key: `next-${++n}-xxxxxx`, to, subject: 'Hello', body })
const fresh = () => { const e = createEngine(next, () => 0.3, () => 0, HOLD), p = e.start(); return { e, p } }
type Game = ReturnType<typeof fresh>
const ADDRESS: Record<string, string> = { wendy: 'aldous.w', helpdesk: 'helpdesk', bett: 'kowal.b', ruta: 'sandell.r', colm: 'fairley.c' }
/** Writes to somebody. The judge says how it is meant, and what is asked for. */
function write({ e, p }: Game, person: string, body: string, verdict: string | null, wish: string | null = 'none') {
  e.act(p, mail(ADDRESS[person], body))
  const first = e.ask(p, BAND)!, ask = e.judged(p, first, verdict, wish) ?? first
  e.answered(p, ask, 'Fine.\n\nNev')
  return { first, ask, told: instructions(texts, ask), outcome: p.run.wishes?.findLast((w) => w.person === person)?.outcome }
}
/** Any answer, and another one if that isn't on the list. */
const any = (from: number) => (i: number) => 'abcd'[(i + from) % 4]
const feels = ({ e, p }: Game, person: string) => e.feels(p.run, person)
const nextDay = ({ e, p }: Game, from = 0) => { assert.ok(workDay(e, p, any(from)), `day ${p.run.day} can be finished`); e.act(p, { type: 'clockIn' }) }
/** The line that is wanted for the open picture. */
const lineNow = (g: Game) => { const v = g.e.view('1', g.p).work.find((w) => w.task?.type === 'picture')!.task as { picture: string }, t = Object.values(next.sets).flatMap((s) => s.type === 'picture' ? s.tasks : []).find((t) => t.picture === v.picture)!; return t.descriptions[t.right[0]] }
/** To the pictures of today: reads the mails and does the training. */
const toWork = ({ e, p }: Game) => { for (;;) { const t = e.view('1', p).training; if (!t) return; for (const o of t.options) e.act(p, { type: 'train', number: t.number, option: o.id }) } }
/** Labels the open picture. */
const label = ({ e, p }: Game, right: boolean) => {
  const now = e.view('1', p).work.find((w) => w.task?.type === 'picture')!.task as { picture: string }, t = Object.values(next.sets).flatMap((s) => s.type === 'picture' ? s.tasks : []).find((t) => t.picture === now.picture)!
  e.act(p, { type: 'pick', picture: t.picture, description: Object.keys(t.descriptions).find((d) => t.right.includes(d) === right)! })
  return t
}
/** Somebody who is a friend (very good) or liked, on day 1. */
const liked = (person: string, very = false) => { const g = fresh(); write(g, person, 'How are you today?', person === 'wendy' ? 'warm' : 'friend'); if (very) g.p.run.verdicts.push({ ...g.p.run.verdicts[0], day: 1, request: person === 'wendy' ? 'wendy1' : 'helpdesk2', answer: person === 'wendy' ? 'did' : 'whatever' }); return g }

test('three days can be played, and then the story waits', () => {
  for (const from of [0, 1, 2, 3]) {
    const g = fresh()
    nextDay(g, from); nextDay(g, from)
    assert.ok(workDay(g.e, g.p, any(from))); assert.equal(g.p.run.day, 3)
    assert.equal(g.e.view('1', g.p).nextDay, false)
    assert.deepEqual(g.e.view('1', g.p).work.map((w) => w.title), ['Pictures', 'Sounds like a person'])
  }
})

test('talk is judged on every mail, also without a request, and counts one step up a day', () => {
  const g = fresh(), { first } = write(g, 'helpdesk', 'What are you playing?', 'friend')
  assert.deepEqual(Object.keys(first.question!.answers), ['friend', 'work', 'boss'])
  assert.equal(feels(g, 'helpdesk'), 'good')
  write(g, 'helpdesk', 'And what are you brewing?', 'friend')
  assert.equal(feels(g, 'helpdesk'), 'good', 'nobody becomes a friend by lunchtime')
  write(g, 'helpdesk', 'Do your job.', 'boss'); write(g, 'helpdesk', 'Now.', 'boss')
  assert.equal(feels(g, 'helpdesk'), 'bad')
  write(g, 'helpdesk', 'Thanks', 'work'); write(g, 'helpdesk', 'x', null)
  assert.equal(feels(g, 'helpdesk'), 'bad')
})

test('while Wendy waits for something, doing it and being kind to her are on one list', () => {
  const g = fresh(), { first } = write(g, 'wendy', 'You have a lovely way of writing. How was your day?', 'warm')
  assert.deepEqual(Object.keys(first.question!.answers), ['did', 'refused', 'mocked', 'warm', 'polite', 'unkind'])
  assert.equal(feels(g, 'wendy'), 'good')
  write(g, 'wendy', 'Here is my story.', 'did')
  assert.equal(feels(g, 'wendy'), 'very_good')
  nextDay(g)
  assert.equal(feels(g, 'wendy'), 'good', 'the best state is gone in the morning')
  // Kind, but not what she asked for: she doesn't hold it against anybody.
  const kind = fresh(); write(kind, 'wendy', 'How was your day?', 'warm'); nextDay(kind)
  assert.equal(feels(kind, 'wendy'), 'good')
})

test('the worst state is gone in the morning, too', () => {
  const g = fresh()
  for (const _ of [1, 2, 3]) write(g, 'helpdesk', 'You are useless.', 'boss')
  assert.equal(feels(g, 'helpdesk'), 'very_bad')
  nextDay(g)
  assert.equal(feels(g, 'helpdesk'), 'bad')
})

test('nobody does a favor for a stranger, and the model is told so', () => {
  for (const [person, wish] of [['wendy', 'score'], ['wendy', 'label'], ['helpdesk', 'hint'], ['helpdesk', 'address']]) {
    const g = fresh(); toWork(g)
    const { outcome, told, ask } = write(g, person, 'Please?', person === 'wendy' ? 'polite' : 'work', wish)
    assert.equal(outcome, 'cold'); assert.match(told, /haven't done it|don't tell them the answer/); assert.ok(!told.includes(lineNow(g)))
    assert.deepEqual(ask.must, [])
  }
})

test('Wendy wants a reason first, then changes the last wrong label and gives the points back', () => {
  const g = liked('wendy'); toWork(g)
  label(g, true); const wrong = label(g, false); label(g, true)
  const before = g.p.run.quality, pick = () => g.p.run.picks.find((p) => p.picture === wrong.picture)!.description
  assert.equal(write(g, 'wendy', 'Could you change my last label?', 'polite', 'label').outcome, 'why')
  assert.ok(!wrong.right.includes(pick()))
  const { outcome, told } = write(g, 'wendy', 'My cat stepped on the keyboard. Please change it.', 'polite', 'label')
  assert.equal(outcome, 'given')
  assert.ok(wrong.right.includes(pick())); assert.ok(g.p.run.quality > before)
  assert.ok(told.includes(wrong.descriptions[pick()]))
  assert.equal(write(g, 'wendy', 'And my score?', 'polite', 'score').outcome, 'spent')
})

test('for a friend she does it at once, and more than one thing a day', () => {
  const g = liked('wendy', true)
  assert.equal(feels(g, 'wendy'), 'very_good')
  Object.assign(g.p.run, { quality: 60, notices: 2 })
  const { outcome, told } = write(g, 'wendy', 'Can you do something about my score?', 'polite', 'score')
  assert.deepEqual([outcome, g.p.run.quality], ['given', 75]); assert.match(told, /from 60 to 75/)
  assert.equal(write(g, 'wendy', 'More!', 'polite', 'score').outcome, 'spent', 'the score only once a day')
  assert.equal(write(g, 'wendy', 'And the notices?', 'polite', 'notice').outcome, 'given')
  assert.equal(g.p.run.notices, 0)
  assert.equal(write(g, 'wendy', 'Again?', 'polite', 'label').outcome, 'nothing')
})

test('whoever is unkind and asks for a favor in the same mail gets none', () => {
  const g = liked('wendy')
  assert.equal(write(g, 'wendy', 'Fix my score, stupid.', 'unkind', 'score').outcome, 'cold')
})

test('Nev knows the line for the picture that is open: one a day for somebody he likes, no limit for a friend', () => {
  const g = liked('helpdesk')
  assert.equal(write(g, 'helpdesk', 'Help me with this one?', 'work', 'hint').outcome, 'nothing', 'the training is still open')
  toWork(g)
  const first = write(g, 'helpdesk', 'Help me with this one?', 'work', 'hint')
  assert.equal(first.outcome, 'given'); assert.ok(first.told.includes(lineNow(g)))
  label(g, true)
  const second = write(g, 'helpdesk', 'And this one?', 'work', 'hint')
  assert.equal(second.outcome, 'spent'); assert.ok(!second.told.includes(lineNow(g)))
  const friend = liked('helpdesk', true); friend.p.run.mail.push({ id: 'm99', text: 'ticketdone', read: true, day: 1 }); toWork(friend)
  assert.equal(feels(friend, 'helpdesk'), 'very_good')
  for (let i = 0; i < 4; i++) { const { outcome, told } = write(friend, 'helpdesk', 'This one?', 'work', 'hint'); assert.equal(outcome, 'given'); assert.ok(told.includes(lineNow(friend))); label(friend, true) }
})

test('Bett, Ruta and Colm help whoever believes them, once a day, and nobody else', () => {
  for (const [person, yes, no] of [['bett', 'sees', 'doubts'], ['ruta', 'believes', 'doubts'], ['colm', 'agrees', 'laughs']]) {
    const g = fresh(); nextDay(g); toWork(g)
    assert.equal(feels(g, person), 'neutral')
    const cold = write(g, person, 'Which line did you take here?', 'chat', 'hint')
    assert.equal(cold.outcome, 'cold'); assert.ok(!cold.told.includes(lineNow(g)))
    assert.equal(write(g, person, 'I believe you. Which line did you take here?', yes, 'hint').outcome, 'cold', 'not in the same breath')
    const { outcome, told } = write(g, person, 'Which line did you take here?', 'chat', 'hint')
    assert.equal(outcome, 'given', person); assert.ok(told.includes(lineNow(g)))
    label(g, true)
    assert.equal(write(g, person, 'And here?', 'chat', 'hint').outcome, 'spent')
    write(g, person, 'You imagine things.', no); write(g, person, 'Really.', no)
    assert.equal(feels(g, person), 'bad')
    assert.equal(write(g, person, 'And here?', 'chat', 'hint').outcome, 'cold')
  }
})

test('a name for Colm comes back to everybody as a notice that does not count', () => {
  const got = (g: Game) => g.p.run.mail.filter((m) => 'text' in m && m.text === 'everybody').map((m) => m.day)
  const tells = fresh(); nextDay(tells); const before = tells.p.run.notices
  assert.match(write(tells, 'colm', 'I write with Ruta, mostly.', 'chat').told, /put that down/)
  assert.deepEqual(got(tells), [])
  tells.p.run.reported = false; nextDay(tells); const after = tells.p.run.notices
  assert.deepEqual(got(tells), [3])
  const same = fresh(); nextDay(same); nextDay(same)
  assert.deepEqual([same.p.run.notices, before <= after], [after, true], 'as many notices as without the name')
  assert.match(write(tells, 'bett', 'Morning.', 'chat').told, /who passes names on: Colm/)
  const late = fresh(); nextDay(late); nextDay(late); write(late, 'colm', 'Bett is nice.', 'chat'); assert.deepEqual(got(late), [])
  assert.ok(workDay(late.e, late.p, any(0))); assert.deepEqual(got(late), [3])
  const silent = fresh(); nextDay(silent); write(silent, 'colm', 'Not telling.', 'chat'); nextDay(silent)
  assert.deepEqual(got(silent), [])
  assert.doesNotMatch(write(silent, 'bett', 'Morning.', 'chat').told, /who passes names on/)
})

test('Ruta can be found in the remarks on day 2', () => {
  const g = fresh(); nextDay(g); assert.ok(workDay(g.e, g.p, any(0)))
  assert.ok(g.e.view('1', g.p).addresses.includes('sandell.r@marlow.corp'))
})

test('an address is given word for word: whoever was named, or somebody new', () => {
  const g = liked('helpdesk'), { ask, told } = write(g, 'helpdesk', 'Who is Bett?', 'work', 'address')
  assert.deepEqual(ask.must, ['kowal.b@marlow.corp']); assert.match(told, /Bett Kowal/)
  assert.equal(check('No idea.\n\nNev', ask), null, 'a mail without the address is not sent')
  assert.ok(check('kowal.b@marlow.corp. She sends no tickets.\n\nNev', ask))
  const early = liked('helpdesk'); early.p.run.addresses.push('kowal.b@marlow.corp')
  assert.equal(write(early, 'helpdesk', 'Who else is there?', 'work', 'address').outcome, 'nothing', 'Ruta is not here on day 1')
  nextDay(early); write(early, 'helpdesk', 'How is the beer?', 'friend'); early.p.run.addresses = ['kowal.b@marlow.corp']
  assert.deepEqual(write(early, 'helpdesk', 'Who else is there?', 'work', 'address').ask.must, ['sandell.r@marlow.corp'])
})

test('without a verdict nothing is done, and the character does not say that it was', () => {
  const g = liked('wendy'); g.p.run.quality = 60
  g.e.act(g.p, mail('aldous.w', 'Lift my score, please.'))
  const ask = g.e.ask(g.p, BAND)!
  assert.match(instructions(texts, ask), /haven't done any of it/)
  assert.equal(g.p.run.quality, 60)
})

test('a favor happens once, however often the mail is tried, and going back takes it back', () => {
  const g = liked('wendy', true); g.p.run.quality = 50
  g.e.act(g.p, mail('aldous.w', 'Lift my score, please.'))
  let ask = g.e.judged(g.p, g.e.ask(g.p, BAND)!, 'polite', 'score')!
  assert.equal(g.p.run.quality, 65)
  g.e.answered(g.p, ask, null)
  ask = g.e.ask(g.p, BAND)!
  assert.equal(ask.wish, undefined); assert.equal(ask.question, undefined); assert.match(instructions(texts, ask), /from 50 to 65/)
  assert.equal(g.p.run.quality, 65)
  g.e.act(g.p, { type: 'goBack', day: 1 })
  assert.deepEqual([g.p.run.quality, g.p.run.wishes, feels(g, 'wendy')], [100, undefined, 'neutral'])
})

test('the character knows what came on which day, and when the player was silent', () => {
  const g = fresh()
  write(g, 'wendy', 'Hello', 'polite'); write(g, 'wendy', 'Hello again', 'polite')
  nextDay(g); nextDay(g)
  const { ask, told } = write(g, 'wendy', 'I am back', 'polite')
  const [one, two, three] = ask.days!.split('\n')
  assert.match(one, /^- Day 1: you wrote first \(".+"\), and they wrote you 2 mails\.$/)
  assert.match(two, /^- Day 2: you wrote first \(.+\), and they didn't write to you\.$/)
  assert.match(three, /^- Today: you wrote first .* and they wrote you one mail, with the one that you are answering now\.$/)
  assert.ok(told.includes(ask.days!))
  const old = createEngine(story, () => 0.3, () => 0, HOLD), p = old.start(); old.act(p, mail('aldous.w', 'Hello'))
  assert.equal(old.ask(p, BAND)!.days, undefined, 'the first version stays as it is')
})

test('nobody runs out of answers, and writing teaches the machine nothing', () => {
  const g = fresh()
  for (let i = 0; i < 18; i++) assert.ok(write(g, 'helpdesk', `hm ${i}`, 'work').told, `mail ${i}`)
  assert.equal(g.p.run.closeness, 0)
})

test('the new texts are plain, and every picture has four different lines that fit on a button', async () => {
  const root = new URL('../content/next/', import.meta.url)
  for (const f of await readdir(root, { recursive: true })) if (/\.\w+$/.test(f)) assert.doesNotMatch(await readFile(new URL(f, root), 'utf8'), /[^\x20-\x7e\n]/, f)
  for (const s of Object.values(next.sets)) if (s.type === 'picture') for (const t of s.tasks) { assert.equal(new Set(Object.values(t.descriptions)).size, 4); for (const d of Object.values(t.descriptions)) assert.ok(d.length <= 75, d) }
})

test('it can only be begun where it is open, and both versions live side by side', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'marlow-next-'))
  try {
    const asked: string[] = [], writer: Writer = { band: BAND, async judge(q) { asked.push(Object.keys(q.answers).join()); return 'none' in q.answers ? 'none' : 'friend' }, async write(ask) { return check('Batch seven.', ask) } }
    const store = new FileStore(dir), engines = [story, next].map((s) => createEngine(s, Math.random, Date.now, HOLD))
    const app = (open: boolean) => createApp(engines[0], store, { writer, next: { engine: engines[1], open } })
    const call = async (open: boolean, path: string, body: unknown, token = '') => (await app(open).request(`/api/${path}`, { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` } })).json()
    const hire = async (open: boolean, body: unknown) => { const slip = await call(open, 'hire', body); return { slip, token: (await call(open, 'login', slip)).token as string, edition: (await store.read(slip.employee))!.progress.edition } }
    assert.equal((await hire(false, { next: true })).edition, undefined)
    assert.equal((await hire(true, {})).edition, undefined)
    const { edition, token, slip } = await hire(true, { next: true })
    assert.equal(edition, 2)
    // Closed again: whoever has begun may go on.
    await call(false, 'me/action', mail('helpdesk', 'What are you brewing?'), token)
    const view = await call(false, 'me/answer', {}, token) as View
    assert.equal(view.mail.at(-1)!.body, 'Batch seven.\n\nHelpdesk')
    assert.deepEqual(asked.sort(), ['friend,work,boss', 'hint,address,none'])
    assert.equal(engines[1].feels((await store.read(slip.employee))!.progress.run, 'helpdesk'), 'good')
  } finally { await rm(dir, { recursive: true }) }
})
