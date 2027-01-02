// A colleague's name in a mail to another one (server/names.ts): what counts, and what comes of it.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { HOLD } from '../server/ai.ts'
import { createEngine } from '../server/engine.ts'
import { createNames } from '../server/names.ts'
import { next } from '../server/next.ts'
import { parseSave, SAVE_VERSION, writeSave } from '../server/store.ts'
import { story } from '../server/story.ts'
import { workDay } from './bot.ts'

const names = createNames(next), SEEN = ['She once told me that I look like a wet sock, said Bett Kowal.\n\nRuta', 'Colm Fairley is working late']
const says = (to: string, body: string, subject = 'Hello') => names(to, { subject, body }, () => SEEN)

test('a name is found however it is written, except the one of whoever gets the mail', () => {
  for (const body of ['I write with Ruta.', 'RUTA!', 'ruta says hi', "Ruta's radio", 'Ruta\u2019s radio', 'rutas radio', 'Ask Sandell', 'Nev told me', 'the address is sandell.r', 'Mr. Pike', 'Martin?', 'Gordon and Wendy', 'Who?\nBett', 'I write with:\n\nRuta\nColm']) assert.ok(says('bett', body) || says('colm', body), body)
  for (const body of ['Hi Bett, how are you?', "Is that Bett's cardigan, Kowal?", 'I caught a pike under the oakes', 'the one with the radio', 'my neighbor is nevertheless brutal', 'helpdesk, HR, nobody, box 1', 'Hania and Mister']) assert.ok(!says('bett', body), body)
  assert.ok(says('bett', 'Hello', 'About Ruta')); assert.ok(!says('bett', 'Hello', 'Re: Did Ruta write?'), "the subject of a reply is somebody else's")
  assert.ok(!createNames(story)('bett', { subject: '', body: 'Ruta' }, () => []), 'not in the first version')
})

test('a player with the name of a colleague may say so and sign with it', () => {
  for (const body of ["Hi, I'm Martin.", 'My name is Wendy, too!', 'How are you?\n\nMartin', 'Best wishes,\nGordon']) assert.ok(!says('bett', body), body)
  for (const body of ["I'm Martin's friend", 'I asked Martin.\n\nGordon', 'Martin']) assert.ok(says('bett', body), body)
})

test('what somebody else wrote does not count, and what the player adds does', () => {
  for (const body of ['> I asked Ruta\nReally?', 'She once told me that I look like a wet sock, said Bett Kowal.\n\nRuta\n\nWhat does that mean?', 'Is "Colm Fairley is working late" the right line?']) assert.ok(!says('helpdesk', body), body)
  for (const body of ['> I asked you\nAsk Ruta', '"Ruta" is a nice name', 'She wrote "Ruta is somebody I like a lot"']) assert.ok(says('helpdesk', body), body)
})

let n = 0
const fresh = () => { const e = createEngine(next, () => 0.3, () => 0, HOLD), p = e.start(); return { e, p } }
type Game = ReturnType<typeof fresh>
const write = ({ e, p }: Game, to: string, body: string) => { e.act(p, { type: 'sendMail', key: `names-${++n}-xxxxxx`, to, subject: 'Hello', body }); const ask = e.ask(p, ['one', 'two']); if (ask) e.answered(p, ask, 'Fine.\n\nBett'); return ask }
const notices = ({ p }: Game) => p.run.mail.filter((m) => 'text' in m && ['nameseen', 'everybody'].includes(m.text)).map((m) => 'text' in m && `${m.text} ${m.day}`)
const night = ({ e, p }: Game) => { p.run.notices = 0; assert.ok(workDay(e, p, () => 'a')); e.act(p, { type: 'clockIn' }) }

test('the first name brings a notice at once and a training in the morning, and later ones cost points once a day', () => {
  const g = fresh(), { e, p } = g
  assert.ok(write(g, 'kowal.b', 'Do you know Ruta?'), 'the mail is answered all the same')
  assert.deepEqual([notices(g), p.run.quality, p.run.notices, e.view('1', p).named], [['nameseen 1'], 100, 0, 0])
  write(g, 'kowal.b', 'Or Colm?')
  assert.deepEqual([notices(g).length, p.run.quality], [1, 100], 'nobody has read the rule yet')
  const mail = p.run.mail.find((m) => 'text' in m && m.text === 'nameseen')!
  e.act(p, { type: 'readMail', id: mail.id }); write(g, 'kowal.b', 'And Gordon?')
  assert.deepEqual([p.run.quality, e.view('1', p).named], [95, 5])
  write(g, 'kowal.b', 'And Nev?'); assert.deepEqual([p.run.quality, e.view('1', p).named], [95, 0], 'once a day, and the line is gone')
  night(g)
  assert.equal(p.run.day, 2); assert.equal(e.view('1', p).training?.title, next.trainings.names.title, 'before the pictures'); assert.equal(e.view('1', p).named, 0)
  assert.ok(e.view('1', p).work[0].total)
  p.run.quality = 100; write(g, 'kowal.b', 'Ruta!'); assert.equal(p.run.quality, 95)
  night(g); assert.equal(e.view('1', p).training, null, 'the training comes once'); assert.deepEqual(notices(g), ['nameseen 1'])
  e.act(p, { type: 'goBack', day: 1 }); assert.deepEqual([p.run.names, notices(g)], [undefined, []])
})

test('nobody pays before they have read the notice or done the training, even on the next day', () => {
  const g = fresh(); write(g, 'kowal.b', 'Do you know Ruta?'); night(g); g.p.run.quality = 100
  const m = g.p.run.mail.find((x) => 'text' in x && x.text === 'nameseen')!; m.read = false
  write(g, 'kowal.b', 'Ruta?'); assert.equal(g.p.run.quality, 100, 'neither read nor trained')
  for (const q of next.trainings.names.questions) g.e.act(g.p, { type: 'train', number: g.e.view('1', g.p).training!.number, option: q.right })
  write(g, 'kowal.b', 'Ruta!'); assert.equal(g.p.run.quality, 95, 'the training says it, too')
})

test('a name for Colm is one notice for the player, and the others hear of it in the morning', () => {
  const g = fresh(); night(g)
  write(g, 'fairley.c', 'I write with Ruta.')
  const knows = (to: string) => write(g, to, 'Good morning!')!.knows.join('\n')
  assert.doesNotMatch(knows('kowal.b'), /who passes names on/)
  night(g)
  assert.deepEqual(notices(g), ['nameseen 2']); assert.ok(g.e.view('1', g.p).training)
  assert.match(knows('kowal.b'), /who passes names on: Colm/); assert.match(knows('fairley.c'), /strange coincidence/); assert.match(knows('aldous.w'), /Gordon had a name from Colm/)
  const other = fresh(); night(other); write(other, 'kowal.b', 'Ruta is nice'); night(other)
  assert.doesNotMatch(write(other, 'kowal.b', 'Good morning!')!.knows.join(), /who passes names on/, 'only Colm passes them on')
})

test('an address can be asked for without the name', () => {
  for (const [body, address] of [['What is the address of the one with the radio?', 'sandell.r'], ['Who is the one with the parrot?', 'kowal.b'], ['How do I reach Ruta?', 'sandell.r'], ['Sorry, whom could I write to?', 'kowal.b']]) {
    const g = fresh(); night(g); g.p.run.addresses = ['sandell.r@marlow.corp']
    g.e.act(g.p, { type: 'sendMail', key: `names-${++n}-xxxxxx`, to: 'helpdesk', subject: 'Hello', body })
    const s = { ...next, moods: { ...next.moods!, helpdesk: { ...next.moods!.helpdesk, start: 'very_good' } } }, e = createEngine(s, () => 0.3, () => 0, HOLD)
    const ask = e.judged(g.p, e.ask(g.p, ['one'])!, null, 'address')!
    assert.ok(ask.must.includes(`${address}@marlow.corp`), body)
  }
})

test('a save from before the rule still loads, and a new one keeps what was seen', () => {
  const g = fresh(); write(g, 'kowal.b', 'Ruta?')
  const save = { version: SAVE_VERSION, employee: '1', password: 'x', tokens: [], progress: g.p }
  assert.deepEqual(parseSave(writeSave(save))!.progress.run.names, [{ day: 1, to: 'bett', cost: 0, sent: 's1' }])
  const old = fresh(); delete old.p.run.names; night(old); assert.equal(old.p.run.day, 2)
})
