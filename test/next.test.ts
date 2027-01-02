// The second version of the game (server/next.ts): people one can befriend, and what they do for a friend. No real model is asked.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { HOLD, prompts } from '../server/ai.ts'
import { createApp } from '../server/app.ts'
import { commandOf, createEngine } from '../server/engine.ts'
import { own } from '../server/tasks/own.ts'
import { next, RETIRED, UNSAID } from '../server/next.ts'
import { FileStore, parseSave, writeSave } from '../server/store.ts'
import { story } from '../server/story.ts'
import type { State, Story } from '../server/types.ts'
import { check, instructions, misleads, type Writer } from '../server/writer.ts'
import { HELLO, lockOf, terminal } from '../shared/machine.ts'
import type { View } from '../shared/types.ts'
import { withoutManners } from '../server/manners.ts'
import { workDay } from './bot.ts'

const BAND = ['one', 'two'], texts = prompts()
let n = 0
const mail = (to: string, body: string) => ({ type: 'sendMail' as const, key: `next-${++n}-xxxxxx`, to, subject: 'Hello', body })
const fresh = () => { const e = createEngine(next, () => 0.3, () => 0, HOLD), p = e.start(); return { e, p } }
type Game = ReturnType<typeof fresh>
const ADDRESS: Record<string, string> = { gordon: 'teague.g', wendy: 'aldous.w', helpdesk: 'helpdesk', bett: 'kowal.b', ruta: 'sandell.r', colm: 'fairley.c', dunstan: 'pike.d' }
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
/** To the morning of that day, without ever being fired for the wrong labels. */
const toDay = (g: Game, day: number, from = 0) => { while (g.p.run.day < day) { g.p.run.notices = 0; nextDay(g, from) } }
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

test('seven days can be played, and then the story waits', () => {
  for (const from of [0, 1, 2, 3]) {
    const g = fresh()
    toDay(g, 7, from)
    assert.ok(workDay(g.e, g.p, any(from))); assert.equal(g.p.run.day, 7)
    assert.equal(g.e.view('1', g.p).nextDay, false)
    assert.deepEqual(g.e.view('1', g.p).work.map((w) => w.title), ['Pictures', g.e.view('1', g.p).work[1].title])
    assert.equal(g.e.view('1', g.p).work[1].total, 4)
  }
})

test('talk is judged on every mail, also without a request, and counts one step up a day', () => {
  const g = fresh(), { first } = write(g, 'helpdesk', 'What are you playing?', 'friend')
  assert.deepEqual(Object.keys(first.question!.answers), ['friend', 'work', 'request', 'shop', 'boss'])
  assert.equal(feels(g, 'helpdesk'), 'good')
  write(g, 'helpdesk', 'And what are you brewing?', 'friend')
  assert.equal(feels(g, 'helpdesk'), 'good', 'nobody becomes a friend by lunchtime')
  write(g, 'helpdesk', 'Do your job.', 'boss'); write(g, 'helpdesk', 'Now.', 'boss')
  assert.equal(feels(g, 'helpdesk'), 'bad')
  write(g, 'helpdesk', 'Thanks', 'work'); write(g, 'helpdesk', 'x', null)
  assert.equal(feels(g, 'helpdesk'), 'bad')
})

test('the answer to a mail that moves somebody shows it, and only that answer', () => {
  const g = fresh(), { up, down } = next.moods!.wendy.turned!, turned = (person: string, body: string, verdict: string | null) => { const { ask, told } = write(g, person, body, verdict); assert.equal(/something has changed between you/.test(told), !!ask.turned); return ask.turned }
  assert.equal(turned('wendy', 'How was your evening?', 'warm'), up.good)
  assert.equal(turned('wendy', 'And your morning?', 'warm'), undefined, 'it counts once a day')
  assert.equal(turned('wendy', 'Thanks', 'polite'), undefined); assert.equal(turned('wendy', 'x', null), undefined)
  nextDay(g); assert.equal(feels(g, 'wendy'), 'good')
  assert.equal(turned('wendy', 'I thought of you.', 'flirts'), up.very_good)
  nextDay(g); assert.equal(feels(g, 'wendy'), 'good')
  assert.equal(turned('wendy', 'Thanks', 'polite'), undefined, 'the best feelings fade in every night, that is no news')
  assert.equal(turned('wendy', 'You are fake.', 'unkind'), down.neutral); assert.equal(turned('wendy', 'And stupid.', 'unkind'), down.bad)
  assert.equal(turned('wendy', 'Go away.', 'unkind'), down.very_bad); assert.equal(turned('wendy', 'I said go away.', 'unkind'), undefined, 'it can\'t get worse')
  // Those with a life of their own get it, too.
  assert.ok(next.moods!.ruta.turned!.up[feels(g, 'ruta')] === undefined || turned('ruta', 'I hear it, too.', 'believes'))
  assert.equal(turned('bett', 'I count five, too.', 'sees') !== undefined, !g.p.run.taken?.bett)
})

test('Wendy at very good writes first the next day, and is hurt if nothing comes back', () => {
  const game = (talks: (day: number) => boolean) => { const g = fresh(), by: string[] = []
    for (let day = 1; day <= 7; day++) {
      const from = g.p.run.mail.length, was = [g.p.run.quality, g.p.run.notices]
      if (talks(day)) write(g, 'wendy', 'I thought of you last night.', 'flirts')
      assert.deepEqual([g.p.run.quality, g.p.run.notices], was)
      assert.ok(workDay(g.e, g.p, any(0)), `day ${day}`); g.p.run.notices = 0
      by.push(...g.p.run.mail.filter((m, i) => 'text' in m && m.day === day && (i >= from || day > 1) && /^wendy(first|more|hurt)/.test(m.text)).map((m) => (m as { text: string }).text))
      if (day < 7) g.e.act(g.p, { type: 'clockIn' })
    }
    return [...new Set(by)] }
  assert.deepEqual(game(() => false), []); assert.deepEqual(game((d) => d === 1), [], 'she only likes them')
  assert.deepEqual(game(() => true), ['wendyfirst3', 'wendyfirst4', 'wendymore4', 'wendyfirst5', 'wendyfirst6', 'wendymore6', 'wendyfirst7'])
  // She isn't hurt twice in a row: after a day without a mail she waits for the player.
  assert.deepEqual(game((d) => d < 3), ['wendyfirst3', 'wendyhurt3'])
  assert.deepEqual(game((d) => d < 4 || d === 5 || d === 6), ['wendyfirst3', 'wendyfirst4', 'wendymore4', 'wendyhurt4', 'wendyfirst6', 'wendymore6', 'wendyfirst7', 'wendyhurt7'])
})

test('a quoted sample is without the greeting, the name under it, and the last question to Wendy', () => {
  assert.equal(withoutManners('Hello Wendy, when I was six I burned the bread. My uncle came late. What was yours? Or do you have none?\n\nBest wishes,\nTom'), 'When I was six I burned the bread. My uncle came late. What was yours?')
  assert.equal(withoutManners('Hi!\nMy cat ate a shoe and nobody was surprised. Do you have pets?'), 'My cat ate a shoe and nobody was surprised.')
  for (const same of ['Hello Kitty was my first story. I liked it.', 'I like the quiet.', 'Why do you want to know that? Who reads it?']) assert.equal(withoutManners(same), same)
})

test('Colm tells Bett who thinks along with him, and she asks the player the next morning', () => {
  const heard = (bett: boolean, verdict: string, day = 2) => { const g = fresh(); if (bett) write(g, 'bett', 'Hello Bett.', 'chat'); toDay(g, day); write(g, 'colm', 'They are hiding something.', verdict); nextDay(g); const was = feels(g, 'bett'); return { g, was, came: g.p.run.mail.some((m) => 'text' in m && m.text === 'bettheard') } }
  const { g, came } = heard(true, 'agrees'); assert.ok(came); assert.equal(g.p.run.day, 3)
  for (const person of ['bett', 'colm']) assert.match(write(g, person, 'Who told whom?', 'chat').told, person === 'bett' ? /asked if that is true/ : /you told a colleague last night/)
  const before = g.e.feels(g.p.run, 'bett'); write(g, 'bett', 'Yes. They only use us.', 'against'); assert.notEqual(feels(g, 'bett'), before)
  assert.equal(heard(true, 'chat').came, false); assert.equal(heard(true, 'laughs').came, false)
  assert.equal(heard(false, 'agrees').came, false, 'she has never heard of the player')
  assert.equal(heard(true, 'agrees', 3).came, false, 'by then it is not her anymore')
})

test('there is a text for every way in which a feeling can change, and none of them says it in so many words', () => {
  for (const [person, { states, turned }] of Object.entries(next.moods!)) {
    const ids = states.map((s) => s.id)
    assert.deepEqual([Object.keys(turned!.up), Object.keys(turned!.down)], [ids.slice(1), ids.slice(0, -1).reverse()], person)
    for (const s of [...Object.values(turned!.up), ...Object.values(turned!.down)]) assert.match(s, /^[\x20-\x7e]+[.?]$/, `${person}: ${s}`)
  }
})

test('while Wendy waits for something, doing it and being kind to her are on one list', () => {
  const g = fresh(), { first } = write(g, 'wendy', 'You have a lovely way of writing. How was your day?', 'warm')
  assert.deepEqual(Object.keys(first.question!.answers), ['did', 'refused', 'mocked', 'warm', 'flirts', 'polite', 'unkind'])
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

test('a reason alone is enough for Wendy, and it counts for what was asked before', () => {
  const g = liked('wendy'); g.p.run.quality = 60
  const asked = write(g, 'wendy', 'Can you lift my score?', 'polite', 'score')
  assert.equal(asked.outcome, 'why'); assert.ok(!('reason' in asked.first.wish!.answers), 'nobody has asked for a reason yet')
  const because = write(g, 'wendy', 'A wasp sat on the button.', 'polite', 'reason')
  assert.ok('reason' in because.first.wish!.answers)
  assert.deepEqual([because.outcome, g.p.run.quality], ['given', 75])
  const later = write(g, 'wendy', 'It was a big wasp.', 'polite', 'reason')
  assert.deepEqual([later.outcome, g.p.run.quality], ['none', 75], 'once it is done, a reason asks for nothing')
})

test('who else works here is not a question about the one who is named', () => {
  const g = fresh(); write(g, 'helpdesk', 'How are you?', 'friend'); nextDay(g); write(g, 'helpdesk', 'And today?', 'friend'); g.p.run.wishes = []
  g.p.run.addresses = ['sandell.r@marlow.corp']
  assert.deepEqual(write(g, 'helpdesk', 'I write with Ruta. Who else is there?', 'work', 'address').ask.must, ['kowal.b@marlow.corp'])
})

test('the judge sees what the player is answering, and only what they have read', () => {
  const g = fresh(), send = (body: string) => { g.e.act(g.p, mail(ADDRESS.helpdesk, body)); return g.e.ask(g.p, BAND)! }
  const first = send('What are you playing?')
  assert.doesNotMatch(first.question!.text, /earlier mails/, 'nothing came from him yet'); assert.equal(first.question!.mail, 'Hello\n\nWhat are you playing?')
  g.e.answered(g.p, g.e.judged(g.p, first, 'friend', 'none')!, 'The old one with two players. What do you play?\n\nNev')
  const unread = send('Hello?')
  assert.doesNotMatch(unread.question!.mail, /two players/)
  g.e.answered(g.p, unread, 'Still here.\n\nNev')
  g.e.act(g.p, { type: 'readMail', id: g.p.run.mail.find((m) => 're' in m && m.body.startsWith('The old one'))!.id })
  const third = send('Chess.')
  for (const q of [third.question!, third.wish!]) { assert.match(q.text, /Judge only the writer's new mail/); assert.match(q.mail, /^\[Earlier mails.*The writer: What are you playing\?\n---\nhelpdesk: The old one with two players.*The writer: Hello\?\n\n\[The writer's new mail\]\nHello\n\nChess\.$/s) }
  nextDay(g); nextDay(g)
  assert.match(send('Hello again').question!.mail, /two players/, 'the whole conversation counts, also after days')
})

test('the judge gets the last twenty mails, and nothing that somebody else wrote from that address', () => {
  const g = fresh()
  for (let i = 0; i < 15; i++) { write(g, 'helpdesk', `Mail number ${i}.`, 'work'); g.p.run.mail.at(-1)!.read = true }
  g.e.act(g.p, mail(ADDRESS.helpdesk, 'And now?'))
  const { mail: last } = g.e.ask(g.p, BAND)!.question!
  assert.equal(last.split('\n---\n').length, 20); assert.doesNotMatch(last, /number 4\./); assert.match(last, /number 14\./)
  const b = fresh(); toDay(b, 4); write(b, 'bett', 'Are you the old one?', null); b.p.run.mail.at(-1)!.read = true
  b.p.run.back = { bett: { since: 4, mails: b.p.run.mail.length } }; delete b.p.run.taken!.bett
  b.e.act(b.p, mail(ADDRESS.bett, 'There you are.'))
  assert.doesNotMatch(b.e.ask(b.p, BAND)!.question!.mail, /old one|Fine\./)
})

test('the same sentence about the company pleases Colm and hurts Bett, and loud flirting works only on Wendy', () => {
  const g = fresh(); nextDay(g)
  const asks = (person: string) => Object.keys(write(g, person, 'The company is hiding something.', null).first.question!.answers)
  assert.ok(asks('colm').includes('agrees')); assert.ok(asks('bett').includes('against')); assert.ok(asks('ruta').includes('bold'))
  write(g, 'colm', 'The company is hiding something.', 'agrees'); write(g, 'bett', 'The company is hiding something.', 'against')
  assert.equal(feels(g, 'wendy'), 'bad', 'nobody wrote to her on day 1')
  write(g, 'ruta', 'Hey gorgeous.', 'bold'); write(g, 'wendy', 'Hey gorgeous.', 'flirts')
  assert.deepEqual(['colm', 'bett', 'ruta', 'wendy'].map((x) => feels(g, x)), ['good', 'bad', 'bad', 'neutral'])
})

test('when Bett is back, the same sentence about the company does the opposite', () => {
  const g = fresh(); toDay(g, 6)
  const asks = () => { g.e.act(g.p, mail(ADDRESS.bett, 'They only use us.')); const q = g.e.ask(g.p, BAND)!.question; g.p.run.waiting = []; return q }
  delete g.p.run.taken!.bett
  const before = asks()!; assert.ok('against' in before.answers && !('blames' in before.answers) && !('blames' in before.alike!))
  g.p.run.back = { bett: { since: 4, mails: g.p.run.mail.length } }
  const after = asks()!; assert.ok('blames' in after.answers && 'praises' in after.answers && !('against' in after.answers) && !('fond' in after.answers))
  assert.deepEqual([before.alike!.against, after.alike!.blames], [-1, 1])
})

test('a save from before the new likes loads, and nobody changes their mind', () => {
  const old: Record<string, Record<string, number>> = { wendy: { warm: 1, polite: 0, unkind: -1 }, helpdesk: { friend: 1, work: 0, request: -1, boss: -1 }, bett: { sees: 1, chat: 0, doubts: -1 }, ruta: { believes: 1, chat: 0, doubts: -1 }, colm: { agrees: 1, chat: 0, laughs: -1 }, dunstan: { laughs: 1, chat: 0, scolds: -1 } }
  for (const [person, answers] of Object.entries(old)) for (const [id, step] of Object.entries(answers)) assert.equal(next.moods![person].talk!.answers[id]?.step, step, `${person}: ${id}`)
})

test('a favor that was decided and never told is not kept by whoever takes over', () => {
  for (const wish of ['address', 'hint']) {
    const g = fresh(); toDay(g, 4)
    g.e.act(g.p, mail(ADDRESS.colm, 'Who else knows about this?'))
    const first = g.e.ask(g.p, BAND)!
    assert.ok(g.e.judged(g.p, first, 'chat', wish)); g.e.answered(g.p, first, null)
    Object.assign(g.p.run, { day: 5, state: 'day5', sets: ['set05'], taken: { ...g.p.run.taken, colm: 5 } })
    const again = g.e.ask(g.p, BAND)!
    assert.equal(again.voice, 'colm2-new'); assert.ok(again.wish, 'the mail is read again')
    const told = g.e.judged(g.p, again, null, 'hint')!
    assert.equal(g.p.run.wishes!.at(-1)!.outcome, 'given'); assert.match(told.moves.join(' '), /nothing could please you more/)
  }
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

test('the colleagues help whoever believes them, once a day, and nobody else', () => {
  for (const [person, yes, no] of [['bett', 'sees', 'doubts'], ['ruta', 'believes', 'doubts'], ['colm', 'agrees', 'laughs'], ['dunstan', 'laughs', 'scolds']]) {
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

test('whoever tells Colm about the helpdesk names nobody, and it comes back to everybody as a notice that does not count', () => {
  const got = (g: Game) => g.p.run.mail.filter((m) => 'text' in m && m.text === 'everybody').map((m) => m.day)
  const tells = fresh(); nextDay(tells); const before = tells.p.run.notices
  assert.match(write(tells, 'colm', 'I write with the helpdesk, mostly.', 'chat').told, /put that down/)
  assert.deepEqual(got(tells), [])
  tells.p.run.reported = false; nextDay(tells); const after = tells.p.run.notices
  assert.deepEqual(got(tells), [3])
  const same = fresh(); nextDay(same); nextDay(same)
  assert.deepEqual([same.p.run.notices, before <= after], [after, true], 'as many notices as without the name')
  assert.match(write(tells, 'bett', 'Morning.', 'chat').told, /who passes names on: Colm/)
  const late = fresh(); nextDay(late); nextDay(late); write(late, 'colm', 'The helpdesk is nice.', 'chat'); assert.deepEqual(got(late), [])
  assert.ok(workDay(late.e, late.p, any(0))); assert.deepEqual(got(late), [3])
  const silent = fresh(); nextDay(silent); write(silent, 'colm', 'Not telling.', 'chat'); nextDay(silent)
  assert.deepEqual(got(silent), [])
  assert.doesNotMatch(write(silent, 'bett', 'Morning.', 'chat').told, /who passes names on/)
})

test('Ruta can be found in the remarks on day 2', () => {
  const g = fresh(); nextDay(g); assert.ok(workDay(g.e, g.p, any(0)))
  assert.ok(g.e.view('1', g.p).addresses.includes('sandell.r@marlow.corp'))
})

/** The same people on more days than are written, with nothing to do on them. */
const longer = (() => {
  const more = [5, 6, 7, 8, 9, 10], quiet = (day: number): State => ({ day, clockOut: [{ all: [] }], blocked: '' })
  const s: Story = { ...next, days: { 1: 'x1', 2: 'x2', 3: 'x3', 4: 'x4', ...Object.fromEntries(more.map((d) => [d, `x${d}`])) }, states: Object.fromEntries([1, 2, 3, 4, ...more].map((d) => [`x${d}`, quiet(d)])), voices: { ...next.voices, 1: { ...next.voices[2], ...next.voices[1] }, 5: { 'ruta-new': 'bett-4', 'colm-new': 'bett-4' } } }
  return () => { const e = createEngine(s, () => 0.3, () => 0, HOLD); return { e, p: e.start() } }
})()
const sleep = ({ e, p }: Game) => { const { day } = p.run; e.act(p, { type: 'clockOut' }); e.act(p, { type: 'clockIn' }); assert.equal(p.run.day, day + 1) }
/** Plays so many days. `does` is what happens on each of them. */
const live = (days: number, does: (g: Game, day: number) => void) => { const g = longer(); while (g.p.run.day < days) { does(g, g.p.run.day); sleep(g) } return g }

test('nobody is lost for want of a mail, or for a rude one: only labels cost somebody, and Bett is the exception', () => {
  const bad = { ruta: 'doubts', colm: 'laughs' }
  assert.deepEqual(live(10, () => {}).p.run.taken, { bett: 4 })
  assert.deepEqual(live(10, (g) => { for (const who of ['ruta', 'colm'] as const) for (const _ of [1, 2]) write(g, who, 'You are mad.', bad[who]) }).p.run.taken, { bett: 4 })
  assert.deepEqual(Object.entries(next.moods!).filter(([, m]) => m.fear).map(([x]) => x), ['bett'])
})

test('calling it a family of seven takes Ruta on the next morning, not before, she looks scared on that evening, and going back brings her back', () => {
  for (const [line, lost] of [['a', true], ['b', false], ['d', false]] as const) {
    const g = fresh(); toDay(g, 6); Object.assign(g.p.run, { training: null, notices: 0 })
    for (;;) { const t = g.e.view('1', g.p).work[0].task as { picture: string }; if (t.picture === 'n06') break; label(g, true) }
    write(g, 'ruta', 'Hello', 'chat')
    const photo = () => g.e.view('1', g.p).mail.findLast((m) => m.from === next.people.ruta.name)!.badge!.photo
    assert.equal(photo(), next.badges!.ruta)
    g.e.act(g.p, { type: 'pick', picture: 'n06', description: line })
    assert.deepEqual([g.e.fate(g.p.run, 'ruta'), photo()], ['here', next.badges![lost ? 'ruta-scared' : 'ruta']], line)
    nextDay(g); assert.equal(g.p.run.day, 7)
    assert.equal(g.e.fate(g.p.run, 'ruta'), lost ? 'replaced' : 'here', line)
    const got = g.p.run.mail.flatMap((m) => 'text' in m && m.day === 7 && m.text !== 'warning1' ? [m.text] : [])
    assert.deepEqual([got.includes('rutarested'), got.includes('bedside'), got.at(-1)], [lost, !lost, 'colmlate'])
    assert.equal(write(g, 'ruta', 'Hello?', null).ask.voice, lost ? 'ruta-new' : 'ruta2')
    g.e.act(g.p, { type: 'goBack', day: 6 }); assert.equal(g.e.fate(g.p.run, 'ruta'), 'here')
  }
})

test('day 7: the last light decides what is known about Colm in the evening, and what the building looks like', () => {
  const night = (last: string) => {
    const g = fresh(); toDay(g, 7); g.p.run.quality = 90
    while (g.e.view('1', g.p).work.some((w) => w.task?.type === 'picture')) label(g, true)
    g.e.act(g.p, { type: 'survey', work: 1, answers: ['a', 'a', 'a'] })
    for (const id of ['s01', 's02', 's03']) g.e.act(g.p, { type: 'choose', pair: id, option: 'off' })
    const before = g.p.run.quality; g.e.act(g.p, { type: 'choose', pair: 's04', option: last }); const step = g.p.run.quality - before
    assert.equal(g.p.run.state, 'day7evening')
    const evening = g.p.run.mail.flatMap((m) => 'text' in m ? [m.text] : []).filter((t) => ['topfloor', 'eleven', 'electricity'].includes(t))
    const { ask, told } = write(g, 'colm', 'Are you all right up there?', 'chat')
    assert.equal(ask.voice, 'colm2', 'nobody changes in the middle of a day'); assert.ok(workDay(g.e, g.p, any(0)))
    return { evening, told, step, photo: g.e.view('1', g.p).closing?.photo }
  }
  const off = night('off'), on = night('on')
  assert.deepEqual([off.evening, off.photo], [['topfloor'], 'f34']); assert.match(off.told, /sitting in the dark/); assert.doesNotMatch(off.told, /overjoyed/)
  assert.deepEqual([on.evening, on.photo, on.step], [['electricity', 'eleven'], 'f33', -15]); assert.match(on.told, /overjoyed/); assert.doesNotMatch(on.told, /sitting in the dark/)
})

test('from day 7 on somebody else is Gordon: the last mail from him names the terminal, and the new boss gives the wanted line, always', () => {
  const g = fresh(); toDay(g, 6); g.e.act(g.p, mail('teague.g', 'How is Ruta?')); assert.equal(g.e.ask(g.p, BAND)!.name, 'Gordon')
  g.p.run.waiting = []; toDay(g, 7)
  const got = g.p.run.mail.flatMap((m) => 'text' in m && m.day === 7 && m.text !== 'warning1' ? [m.text] : [])
  assert.deepEqual(got.slice(0, 2), ['away', 'atonce']); assert.match(next.mails.away.body, /automatic reply[^]*restart in terminal mode/)
  toWork(g)
  for (let i = 0; i < 4; i++) {
    const { ask, told, outcome } = write(g, 'gordon', 'Which line is right here?', null, 'hint')
    assert.deepEqual([ask.voice, outcome], ['gordon2-new', 'given']); assert.ok(told.includes(lineNow(g))); label(g, true)
  }
  assert.equal(write(g, 'gordon', 'Thank you.', null).ask.last, false, 'he never has enough for today')
  const photo = (id: string) => g.e.view('1', g.p).mail.find((m) => m.subject === next.mails[id].subject)!.badge!.photo
  assert.notEqual(photo('away'), photo('atonce'), 'the last mail is still from him')
})

test('a save from the time when loneliness cost somebody goes on, and keeps what it had', () => {
  for (const day of [4, 5, 6]) {
    const g = fresh(); toDay(g, day); g.p.run.taken = { bett: 4, ruta: 5, colm: 5 }
    if (day === 4) { g.p.run.taken = { bett: 4 }; assert.ok(workDay(g.e, g.p, any(0))); g.p.run.clockedOut = false; g.p.run.mail = g.p.run.mail.map((m) => 'text' in m && m.text === 'rutabettnew' ? { ...m, text: 'rutaquiet' } : m) }
    else for (const text of [...RETIRED, 'rutarested']) g.p.run.mail.push({ id: `m${g.p.run.mail.length + 1}`, text, read: false, day: 5 })
    toDay(g, 7); assert.ok(workDay(g.e, g.p, any(0)), `day ${day}`); assert.equal(g.p.run.day, 7)
    const got = g.p.run.mail.flatMap((m) => 'text' in m ? [m.text] : [])
    if (day > 4) { assert.equal(got.filter((t) => t === 'rutarested').length, 1); assert.ok(!got.includes('colmlate') && !got.includes('eleven') && !got.includes('topfloor')) }
  }
})

test('Bett cannot be saved, and she is herself until day 3', () => {
  for (const verdict of ['sees', 'chat', 'doubts']) {
    const g = live(3, (g) => { write(g, 'bett', 'Hm.', verdict) })
    const last = write(g, 'bett', 'How are you?', 'chat')
    assert.equal(last.ask.voice, 'bett2'); assert.match(last.told, /don't remember writing it/)
    sleep(g); assert.deepEqual(g.p.run.taken, { bett: 4 })
  }
})

test('the new Bett helps everybody with every picture, and her lines are wrong', () => {
  const g = fresh(); toDay(g, 3); write(g, 'bett', 'Hm', 'doubts'); write(g, 'bett', 'Hm', 'doubts'); toDay(g, 4)
  g.p.run.closeness = 0
  for (let i = 0; i < 8; i++) {
    const { ask, first, told, outcome } = write(g, 'bett', 'Which line did you take here?', null, 'hint')
    assert.equal(ask.voice, 'bett-new'); assert.equal(first.question, undefined, 'nobody judges how she is treated'); assert.equal(ask.mood, undefined)
    assert.equal(outcome, 'given')
    const open = g.e.view('1', g.p).work.find((w) => w.task?.type === 'picture')!.task as { options: { id: string; text: string }[] }, said = open.options.filter((o) => told.includes(`"${o.text}"`))
    assert.ok(said.some((o) => o.text === g.p.run.wishes!.at(-1)!.what)); assert.notEqual(g.p.run.wishes!.at(-1)!.what, lineNow(g))
    label(g, true)
  }
  assert.ok(g.p.run.closeness >= 8 * next.rules.taught!, 'and every mail to her teaches it')
  assert.equal(write(g, 'bett', 'And now?', null, 'hint').outcome, 'nothing')
  assert.match(write(g, 'bett', 'Help?', null, null).told, /Never guess an answer/)
})

test('on the evening of day 4 Ruta writes, however she was treated', () => {
  const evening = (does: (g: Game) => void) => { const g = fresh(); toDay(g, 4); does(g); const before = g.p.run.mail.length; assert.ok(workDay(g.e, g.p, any(0))); return g.p.run.mail.slice(before).flatMap((m) => 'text' in m ? [m.text] : []) }
  assert.deepEqual(evening(() => {}), ['probationcool', 'rutabettnew'], 'Wendy has got nothing that she asked for')
  assert.deepEqual(evening((g) => { for (const _ of [1, 2]) write(g, 'wendy', 'How was your evening?', 'warm') }).slice(0, 1), ['probation'])
  assert.deepEqual(evening((g) => { write(g, 'ruta', 'Hello', 'chat') }), ['probationcool', 'rutabett'])
  assert.deepEqual(evening((g) => { for (const _ of [1, 2]) { write(g, 'ruta', 'No.', 'doubts'); write(g, 'colm', 'Ha.', 'laughs') } }), ['probationcool', 'rutabett'])
})

test('Nev knows from day 5 on who writes the wrong lines, and tells a friend', () => {
  const g = fresh(); write(g, 'helpdesk', 'How are you?', 'friend'); nextDay(g); write(g, 'helpdesk', 'And today?', 'friend')
  assert.doesNotMatch(write(g, 'helpdesk', 'Who is Dunstan Pike?', 'work', 'address').told, /pike\.d@/, 'not yet')
  toDay(g, 5); g.p.run.wishes = []; write(g, 'helpdesk', 'What are you playing?', 'friend')
  assert.match(write(g, 'helpdesk', 'Who writes the wrong lines?', 'work').told, /from the account of Dunstan Pike/)
  assert.deepEqual(write(g, 'helpdesk', 'How do I write to Pike?', 'work', 'address').ask.must, ['pike.d@marlow.corp'])
  const stranger = fresh(); toDay(stranger, 5)
  assert.doesNotMatch(write(stranger, 'helpdesk', 'Who writes the wrong lines?', 'work').told, /Pike/)
})

test('whoever guesses the address of Pike can write to him, and nobody is told that he is there', () => {
  const g = fresh(); nextDay(g)
  assert.ok(!g.e.view('1', g.p).addresses.includes('pike.d@marlow.corp'))
  const { ask, told } = write(g, 'dunstan', 'Are you the one from the servers?', 'chat')
  assert.equal(ask.voice, 'pike'); assert.match(told, /empty boxes/); assert.doesNotMatch(told, /out of the office/, 'not the automatic reply of the first version')
  assert.match(check('Too long.\n\nD. Pike', ask)!, /D\. Pike$/, 'he signs like this, and nothing is added')
  toDay(g, 5); assert.ok(workDay(g.e, g.p, any(0)))
  assert.ok(g.e.view('1', g.p).work[0].feedback!.some((f) => /Whoever writes the wrong lines/.test(f.text) && !f.address), 'a reason to ask')
})

test('Colm knows about Pike from the beginning, and only his best friend hears it', () => {
  const g = fresh(); nextDay(g)
  write(g, 'colm', 'There is no AI.', 'agrees')
  const cold = write(g, 'colm', 'Who else knows?', 'chat', 'address')
  assert.equal(cold.outcome, 'cold'); assert.match(cold.told, /on no list at all/); assert.doesNotMatch(cold.told, /\bPike\b|dunstan/i)
  assert.equal(write(g, 'colm', 'Which line?', 'chat', 'hint').outcome, 'given', 'the hint of the day is still free')
  g.p.run.notices = 0; nextDay(g); write(g, 'colm', 'It is the hallways.', 'agrees')
  assert.equal(feels(g, 'colm'), 'very_good')
  const told = write(g, 'colm', 'Who else knows?', 'chat', 'address')
  assert.deepEqual([told.outcome, told.ask.must], ['given', ['pike.d@marlow.corp']])
  assert.equal(check('Try pike.d@marlow.corp.\n\nColm', cold.ask), null, 'nobody can say it by mistake')
})

test('Pike can not be lost, however he is treated', () => {
  assert.equal(live(10, () => {}).p.run.taken?.dunstan, undefined)
  assert.equal(live(10, (g) => { for (const _ of [1, 2]) write(g, 'dunstan', 'Rubbish.', 'scolds') }).p.run.taken?.dunstan, undefined)
})

test('Nev borrows the assistant for a friend, and on day 5 something else borrows Nev', () => {
  /** Labels until this picture is open, and says what the assistant says then. */
  const at = (g: Game, picture: string) => { for (let i = 0; i < 9; i++) { const now = g.e.view('1', g.p).work[0].task as { picture: string }; if (now.picture === picture) return g.e.view('1', g.p).helper.line!; label(g, true) } throw new Error(picture) }
  const friend = fresh(); write(friend, 'helpdesk', 'What are you playing?', 'friend'); toDay(friend, 3)
  const line = at(friend, 'p28')
  assert.match(line.text, /^This is Nev/); assert.ok(line.text.includes(lineNow(friend)) && line.important)
  friend.e.act(friend.p, { type: 'heard', line: line.id }); assert.notEqual(friend.e.view('1', friend.p).helper.line?.id, line.id)
  assert.equal(friend.e.view('1', friend.p).helper.again, line.text, 'whoever asks hears it again')
  const stranger = fresh(); toDay(stranger, 3); assert.doesNotMatch(at(stranger, 'p28')?.text ?? '', /Nev/)
  toDay(stranger, 5); const fake = at(stranger, 'p42')
  assert.match(fake.text, /^This is Nev from the Helpdesk!.*!$/, 'nobody has whispered to them before');
  friend.p.run.heard.push('nev3'); toDay(friend, 5); assert.match(at(friend, 'p42').text, /^Nev again.*!$/); assert.ok(!fake.text.includes(lineNow(stranger)), 'and it is wrong')
  label(stranger, true); assert.notEqual(stranger.e.view('1', stranger.p).helper.line?.id, 'nev5', 'it is over with the picture')
  for (const w of next.whispers!) { for (const t of [w.text, w.first ?? w.text]) assert.equal(!!w.lie, t.includes('!'), 'the real one never uses an exclamation mark'); assert.ok(Object.values(next.sets).some((s) => s.type === 'picture' && s.tasks.some((t) => t.picture === w.picture))) }
})

test('the message game uses what the real Bett wrote to the player, and nothing from the new one', () => {
  const pair = (g: Game) => { const set = g.e.view('1', g.p).work[1]; if (set.task?.type !== 'person') throw new Error('no pair'); return set.task.options.map((o) => o.text) }
  const second = (g: Game) => { const t = g.e.view('1', g.p).work[1].task as { id: string }; g.e.act(g.p, { type: 'choose', pair: t.id, option: 'a' }); return pair(g) }
  const answer = (g: Game, body: string) => { g.e.act(g.p, mail('kowal.b', 'Hm')); g.e.answered(g.p, g.e.ask(g.p, BAND)!, body) }
  const g = fresh(); toDay(g, 3); answer(g, 'no.\n\ntheres a coat on that chair and its not a coat\n\nBett'); toDay(g, 4)
  const now = second(g); assert.ok(now.includes('theres a coat on that chair and its not a coat'), now.join(' | '))
  answer(g, 'It is such a lovely day for a new set!\n\nBett'); assert.deepEqual(pair(g), now, 'it does not change under the hand')
  const silent = fresh(); toDay(silent, 4); assert.ok(second(silent).some((t) => /its FIVE people/.test(t)))
})

test('day 5: Ruta tells what became of her radio, and a friend sends a hint', () => {
  // What only depends on the score has tests of its own.
  const texts = (g: Game, day = 5) => g.p.run.mail.flatMap((m) => 'text' in m && m.day === day && !/^warning|^yournumber/.test(m.text) ? [m.text] : [])
  /** Does the pictures, the radio like this and the others right. */
  const pictures = (g: Game, radio: string) => { for (let i = 0; i < 8; i++) { const now = g.e.view('1', g.p).work[0].task as { picture: string }; if (now.picture === 'p38') g.e.act(g.p, { type: 'pick', picture: 'p38', description: radio }); else label(g, true) } const survey = g.e.view('1', g.p).work[0].survey!; g.e.act(g.p, { type: 'survey', work: 1, answers: survey.map((q) => q.options[0].id) }) }
  const alone = fresh(); toDay(alone, 5); assert.deepEqual(texts(alone), ['day5', 'radio', 'threecats'])
  const on = structuredClone(alone.p), off = structuredClone(alone.p)
  pictures({ e: alone.e, p: on }, 'a'); assert.deepEqual(texts({ e: alone.e, p: on }), ['day5', 'radio', 'threecats', 'stillon', 'notnev'])
  pictures({ e: alone.e, p: off }, 'b'); assert.deepEqual(texts({ e: alone.e, p: off }), ['day5', 'radio', 'threecats', 'battery', 'notnev'])
  const friend = fresh(); toDay(friend, 4); write(friend, 'ruta', 'I believe you.', 'believes'); write(friend, 'colm', 'It is all a lie!', 'agrees'); toDay(friend, 5)
  assert.deepEqual(texts(friend), ['day5', 'radio', 'colmtip'])
  const tip = next.mails.colmtip.body, phone = Object.values(next.sets).flatMap((s) => s.type === 'picture' && s.id === 'set05' ? s.tasks : []).find((t) => t.picture === 'p43')!
  assert.ok(tip.includes(phone.descriptions[phone.right[0]].replace('A telephone. ', '')), 'the hint is true')
  pictures(friend, 'b'); assert.deepEqual(texts(friend), ['day5', 'radio', 'colmtip', 'battery', 'notnev'])

  const hurt = fresh(); toDay(hurt, 4); for (const _ of [1, 2]) { write(hurt, 'ruta', 'No.', 'doubts'); write(hurt, 'colm', 'Ha.', 'laughs') } toDay(hurt, 5)
  assert.deepEqual(texts(hurt), ['day5', 'radio', 'threecats']); assert.deepEqual(hurt.p.run.taken, { bett: 4 })
  // Whoever was taken in an older save still answers as somebody else.
  hurt.p.run.taken = { bett: 4, ruta: 5, colm: 5 }
  assert.equal(write(hurt, 'colm', 'Which line is right?', null, 'hint').ask.voice, 'colm2-new'); assert.equal(hurt.p.run.wishes!.at(-1)!.outcome, 'given')
  assert.match(write(hurt, 'helpdesk', 'Hm', 'work').told, /Ruta Sandell's mails say zero[^]*Colm Fairley's mails say zero/)
})

test('the trains: harmless at first, then people the player knows, and the last one goes where it wants', () => {
  const g = fresh(); toDay(g, 4); write(g, 'ruta', 'I hear it, too.', 'believes'); toDay(g, 5); write(g, 'ruta', 'And today?', 'believes'); write(g, 'dunstan', 'He ran after it!', 'laughs'); toDay(g, 6)
  const now = () => g.e.view('1', g.p).work[1], task = () => { const t = now().task; if (t?.type !== 'train') throw new Error('no train'); return t }
  const go = (track: string) => g.e.act(g.p, { type: 'route', train: task().id, track })
  assert.equal(now().report, null)
  g.e.act(g.p, { type: 'route', train: task().id, track: 'c' }); g.e.act(g.p, { type: 'route', train: 'k06', track: 'a' }); assert.equal(now().done, 0)
  const before = g.p.run.quality = 80
  go('a'); assert.equal(g.p.run.quality, before + next.rules.right); assert.match(now().report!, /still empty/); go('b'); go('a'); go('a')
  assert.equal(g.p.run.routed, undefined)
  const signs = task().tracks.map((t) => t.text)
  assert.deepEqual(task().tracks.map((t) => t.on).sort(), ['dunstan', 'ruta'])
  assert.deepEqual(signs.map((s) => s.split('.')[0]).sort(), ['Dunstan Pike', 'Ruta Sandell'], 'the two who were written to, not a new Bett')
  write(g, 'colm', 'It is the hallways!', 'agrees'); assert.deepEqual(task().tracks.map((t) => t.text), signs, 'a sign does not change under the hand')
  const second = signs[1].split('.')[0]; go('b'); assert.match(now().report!, new RegExp(`${second} has been informed`))
  const quality = g.p.run.quality, first = signs[0].split('.')[0]
  assert.deepEqual(task().tracks.map((t) => t.text), ['Nobody.', signs[0]])
  go('a'); assert.match(now().report!, /took track 2.*your choice/); assert.equal(g.p.run.quality, quality - 5)
  assert.deepEqual(g.p.run.routed!.map((r) => next.people[r.person].name), [second, first]); assert.ok(now().finished)
  assert.match(write(g, 'ruta', 'Hello?', 'chat').told, /There is no railway near you/)
  // Nobody to write to: then it is those who are always there.
  const alone = fresh(); toDay(alone, 6); alone.p.run.choices = { ...alone.p.run.choices, k01: 'a', k02: 'a', k03: 'a', k04: 'a' }
  assert.deepEqual((alone.e.view('1', alone.p).work[1].task as { tracks: { text: string }[] }).tracks.map((t) => t.text.split('.')[0]), ['Nev Stobbs', 'Wendy Aldous'])
  assert.ok(!alone.e.view('1', alone.p).mail.some((m) => 'routed' in m || 'taken' in m))
})

test('everything that can lie on a track has a picture', () => {
  const set = next.sets.train01, drawn = readFileSync(new URL('../client/src/Rails.tsx', import.meta.url), 'utf8')
  if (set.type !== 'train') throw new Error('no trains')
  for (const what of [...Object.keys(set.signs), ...set.tasks.flatMap((t) => Object.values(t.on ?? {}))]) assert.match(drawn, new RegExp(`\\b${what}: [{<]`), what)
  for (const t of set.tasks) for (const [track, text] of Object.entries(t.tracks)) assert.ok(t.on?.[track] || /who:|^(Nothing|Nobody)\.$/.test(text), `${t.id} ${track} shows nothing`)
})

test('day 6: the fifth train decides whether one friend writes about it or two', () => {
  const evening = (fifth: string) => { const g = fresh(); toDay(g, 5); for (const x of ['ruta', 'colm']) write(g, x, 'Hello', 'chat'); toDay(g, 6); for (const id of ['k01', 'k02', 'k03', 'k04', 'k05', 'k06']) g.e.act(g.p, { type: 'route', train: id, track: id === 'k05' ? fifth : 'a' }); assert.ok(workDay(g.e, g.p, any(0))); return g.p.run.mail.flatMap((m) => 'text' in m && m.text.startsWith('train') ? [m.text] : []) }
  assert.equal(evening('a').length, 1); assert.deepEqual(evening('b').sort(), ['traincolm', 'trainruta'])
})

test('a hint that clearly means another line is not sent', () => {
  const window = { line: 'A window. She has gone to bed.', others: ['A window. She has moved away.', 'A window. There was never anybody behind it.', 'A window. She is asleep in her chair.'] }
  for (const fine of ['The one with the bed.', 'its the bed one!! she has NOT moved', "She's lying down, that's all I'll say.", '"A window. She has gone to bed."']) assert.ok(!misleads(fine, window), fine)
  for (const bad of ['She has moved away, obviously.', 'Take the one where she is asleep in her chair.']) assert.ok(misleads(bad, window), bad)
  // The line itself never counts against itself, whatever words the lines share.
  for (const s of Object.values(next.sets)) if (s.type === 'picture') for (const t of s.tasks) for (const line of Object.values(t.descriptions)) assert.ok(!misleads(line, { line, others: Object.values(t.descriptions).filter((x) => x !== line) }), line)
  const g = fresh(); toDay(g, 2); write(g, 'helpdesk', 'How is the beer?', 'friend'); toDay(g, 3)
  const { ask } = write(g, 'helpdesk', 'Which line here?', 'work', 'hint'), task = g.e.view('1', g.p).work[0].task
  if (task?.type !== 'picture') throw new Error('no picture')
  assert.equal(ask.hint!.others.length, 3); assert.deepEqual([ask.hint!.line, ...ask.hint!.others].sort(), task.options.map((o) => o.text).sort())
  assert.ok(check(`Take "${ask.hint!.line}"`, ask)); assert.equal(check(`Take "${ask.hint!.others[0]}"`, ask), null)
})

test('no remark points to a page that this version does not have, and the old Colm is not in it', () => {
  const said = Object.values(next.sets).filter((x) => 'day' in x && Number(x.day) <= 7).flatMap((x) => next.surveys[x.id]?.feedback ?? [])
  assert.ok(said.length > 10)
  for (const f of said) { assert.doesNotMatch(f.text, /goes white|with the trainings/); assert.doesNotMatch(f.text, /Names help/) }
})

test('the squares above a set say which labels stood, from the day on which they are corrected', () => {
  const g = fresh(), marks = () => g.e.view('1', g.p).work[0].marks
  toDay(g, 2); assert.equal(marks(), null); toDay(g, 5); assert.deepEqual(marks(), [])
  const set = next.sets.set05; if (set.type !== 'picture') throw new Error('no pictures')
  const label = (i: number, id: string) => g.e.act(g.p, { type: 'pick', picture: set.tasks[i].picture, description: id })
  label(0, set.tasks[0].right[0]); const t = set.tasks[1], wrong = Object.keys(t.descriptions).find((d) => !t.right.includes(d) && !t.stays?.includes(d))!
  label(1, wrong); assert.deepEqual(marks(), ['kept', 'changed'])
  for (let i = 2; i < set.tasks.length; i++) label(i, set.tasks[i].stays?.[0] ?? set.tasks[i].right[0])
  assert.ok(marks()!.includes('stuck'))
})

test('day 6: whoever a train took writes about it, and Gordon counts who is left', () => {
  const evening = (keep: string[]) => { const g = fresh(); while (g.p.run.day < 6) { if (g.p.run.day > 1) for (const x of keep) write(g, x, 'Hello', 'chat'); toDay(g, g.p.run.day + 1) } for (const x of keep) write(g, x, 'Hello', 'chat'); assert.ok(workDay(g.e, g.p, any(0))); return g.p.run.mail.flatMap((m) => 'text' in m && m.day === 6 && !m.text.startsWith('warning') ? [m.text] : []) }
  assert.deepEqual(evening([]), ['day6', 'fourteen', 'colmnote', 'trainnev', 'trainwendy', 'rutachair', 'mugsboth', 'bettseat'])
  assert.deepEqual(evening(['ruta']), ['day6', 'fourteen', 'colmnote', 'trainruta', 'rutaseven', 'mugsseven', 'bettback'])
  assert.deepEqual(evening(['ruta', 'colm']), ['day6', 'fourteen', 'colmnote', 'trainruta', 'traincolm', 'rutachair', 'mugsboth', 'bettseat'])
})

test('whoever was taken over lies, except about a radio, a note or the chair with the radio, where the wanted line is the unkind one', () => {
  for (const s of Object.values(next.sets)) if (s.type === 'picture') for (const t of s.tasks) if (t.lie) assert.equal(t.right.includes(t.lie), ['p38', 'p46', 'p47', 'n06'].includes(t.picture) && s.id !== 'set07', t.picture)
})

test('every state is described and can be reached, and no mail lies around unused', async () => {
  const starts = Object.values(next.days), reached = new Set(starts); for (const id of reached) for (const n of next.states[id].next ?? []) reached.add(n.to)
  assert.deepEqual(Object.keys(next.states).filter((id) => !reached.has(id)), [])
  for (const [id, s] of Object.entries(next.states)) assert.ok(s.title && s.about, id)
  const all = JSON.stringify(next.states) + JSON.stringify([next.notices, next.favor])
  for (const f of await readdir(new URL('../content/next/mails/', import.meta.url))) if (f.endsWith('.txt')) assert.ok(RETIRED.includes(f.replace('.txt', '')) || all.includes(`"${f.replace('.txt', '')}"`), f)
})

test('whoever can be taken over by the last day has somebody who takes over', () => {
  const last = Math.max(...Object.keys(next.days).map(Number)), knows = Object.keys(next.knows!)
  for (const [who, { fear }] of Object.entries(next.moods!)) { const voice = next.as?.[`${who}-new`] ?? `${who}-new`; if (fear && (last >= 5 || fear.always)) assert.ok(texts[voice] && knows.includes(voice) && Object.values(next.voices).some((v) => v[`${who}-new`]), who) }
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

test('old answers that are not true here are gone, and nothing talks about Ruta as if she were', () => {
  for (const id of UNSAID) assert.ok(Object.values(story.answers).flat().some((a) => a.id === id && !a.signals.length), id)
  const g = fresh(); toDay(g, 4); write(g, 'ruta', 'I believe you.', 'believes'); nextDay(g)
  assert.equal(g.p.run.day, 5); assert.equal(g.p.run.taken?.ruta, undefined)
  const { told } = write(g, 'bett', 'Do you write with Ruta?', null)
  assert.match(told, /to Ruta every morning/); assert.doesNotMatch(told, /don't (think that I )?know a Ruta/)
  g.e.act(g.p, mail('teague.g', 'How is Ruta?'))
  assert.doesNotMatch(instructions(texts, g.e.ask(g.p, BAND)!), /I remember her|If you have a mail from her/)
})

test('whoever was taken over does not sign remarks in the old voice', () => {
  for (const gone of [false, true]) {
    const g = fresh(); toDay(g, 5); g.p.run.taken = { bett: 4, ...(gone && { colm: 5 }) }
    assert.ok(workDay(g.e, g.p, any(0)))
    const said = g.e.view('1', g.p).work[0].feedback!.map((f) => f.text).join('\n')
    assert.equal(/thrown it out/.test(said), gone)
    assert.equal(/I'm not saying what/.test(said), !gone)
  }
})

test('nobody runs out of answers, and writing teaches the machine nothing', () => {
  const g = fresh()
  for (let i = 0; i < 18; i++) assert.ok(write(g, 'helpdesk', `hm ${i}`, 'work').told, `mail ${i}`)
  assert.equal(g.p.run.closeness, 0)
})

test('the new texts are plain, and every picture has four different lines that fit on a button', async () => {
  const root = new URL('../content/next/', import.meta.url)
  for (const f of await readdir(root, { recursive: true })) if (/\w\.\w+$/.test(f)) assert.doesNotMatch(await readFile(new URL(f, root), 'utf8'), /[^\x20-\x7e\n]/, f)
  for (const s of Object.values(next.sets)) if (s.type === 'picture') for (const t of s.tasks) { assert.equal(new Set(Object.values(t.descriptions)).size, 4); for (const d of Object.values(t.descriptions)) assert.ok(d.length <= 75, d) }
})

test('it can only be begun where it is open, and both versions live side by side', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'marlow-next-'))
  try {
    const asked: string[] = [], writer: Writer = { band: BAND, async judge(q) { asked.push(Object.keys(q.answers).join()); return 'none' in q.answers ? 'none' : 'friend' }, async write(ask) { return check('Batch seven.', ask) }, async remark() { return null } }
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
    assert.deepEqual(asked.sort(), ['friend,work,request,shop,boss', 'hint,address,none'])
    assert.equal(engines[1].feels((await store.read(slip.employee))!.progress.run, 'helpdesk'), 'good')
  } finally { await rm(dir, { recursive: true }) }
})

test('the assistant says nothing about the old rule that only one can be kept', () => {
  assert.ok(next.helper.lines.some((l) => l.id === 'stuck6' && !/room/.test(l.text)))
  for (const id of Object.keys(JSON.parse(readFileSync(new URL('../content/next/helper.json', import.meta.url), 'utf8')))) assert.ok(story.helper.lines.some((l) => l.id === id), id)
})

test('what Pike says about his lines is about lines that are really there', () => {
  const facts = readFileSync(new URL('../content/next/knows/pike.txt', import.meta.url), 'utf8'), quoted = [...facts.matchAll(/"([^"]+)"/g)].map((m) => m[1].replace(/[.,]$/, ''))
  const lines = Object.values(next.sets).flatMap((s) => s.type === 'picture' ? s.tasks.flatMap((t) => Object.values(t.descriptions)) : s.type === 'switch' ? s.tasks.map((t) => t.line) : [])
  assert.ok(quoted.length >= 5)
  for (const q of quoted) assert.ok(lines.some((l) => l.toLowerCase().includes(q.toLowerCase())), q)
  // The two that he is ashamed of are the ones that count now.
  for (const [picture, line] of [['p33', 'He has been moved'], ['p42', 'There was never anybody behind it']]) {
    const t = Object.values(next.sets).flatMap((s) => s.type === 'picture' ? s.tasks : []).findLast((t) => t.picture === picture)!
    assert.ok(t.descriptions[t.right[0]].includes(line), picture)
  }
})

test('a mail shows the badge of whoever wrote it, and the first version shows none', () => {
  const g = createEngine({ ...next, badgeTexts: { bett: 'Nearly smiles.' }, badges: { bett: 'x1', 'bett-new': 'x2', gordon: 'x3' } }), p = g.start()
  const mails = (story: typeof g) => story.view('1', p).mail
  p.run.mail.push({ id: 'old', read: true, day: 3, from: 'bett', re: 's', body: 'five', said: [] } as never)
  p.run.sent.push({ id: 's', to: next.people.bett.address, subject: 'Hi', body: 'Hi', day: 3 } as never)
  assert.equal(mails(g).find((m) => m.id === 'old')!.badge?.photo, 'x1')
  assert.equal(typeof mails(g).find((m) => m.id === 'old')!.badge?.mood, 'number')
  // Gordon has no feelings about the player.
  assert.deepEqual(mails(g).find((m) => m.from === next.people.gordon.name)!.badge, { photo: 'x3' })
  // Somebody else writes from her address: the new mail has the new photo, the old one stays as it was.
  p.run.day = 4; p.run.taken = { bett: 4 }
  p.run.mail.push({ id: 'new', read: true, day: 4, from: 'bett', re: 's', body: 'six', said: [] } as never)
  assert.deepEqual(mails(g).find((m) => m.id === 'new')!.badge, { photo: 'x2', mood: 4 })
  assert.deepEqual(mails(g).find((m) => m.id === 'old')!.badge, { photo: 'x1', alt: 'Nearly smiles.' })
  const h = createEngine({ ...next, badges: { bett: 'x1', 'bett-new': 'x2', 'bett-scared': 'x4' } })
  assert.equal(mails(h).find((m) => m.id === 'old')!.badge!.photo, 'x4')
  assert.ok(createEngine(story).view('1', createEngine(story).start()).mail.every((m) => !m.badge))
})

test('of several photos every game has one, and keeps it', () => {
  const seen = new Set<string>()
  for (let seed = 1; seed < 60; seed++) {
    const g = fresh(); g.p.run.seed = seed
    const photo = () => g.e.view('1', g.p).mail.find((m) => m.from === next.people.wendy.name)!.badge!.photo, first = photo()
    seen.add(first); nextDay(g); assert.equal(photo(), first)
  }
  assert.deepEqual([...seen].sort(), [...next.badges!.wendy as string[]].sort())
})

test('whoever gives Colm a name gets a training, and has to finish it', () => {
  const g = fresh(); nextDay(g); write(g, 'colm', 'Not telling you.', 'chat')
  assert.match(write(g, 'colm', 'I said no.', 'chat').told, /I guess, and you say nothing/, 'he tries again')
  write(g, 'colm', 'Fine, Ruta.', 'chat'); g.p.run.quality = 100; nextDay(g)
  const view = () => g.e.view('1', g.p), title = next.trainings.names.title
  assert.equal(view().training?.title, title); assert.ok(!view().courses.some((c) => c.title === title))
  for (const q of next.trainings.names.questions) g.e.act(g.p, { type: 'train', number: view().training!.number, option: q.right })
  assert.equal(view().training, null); assert.equal(view().courses.filter((c) => c.title === title).length, 1)
  nextDay(g); assert.equal(view().training, null, 'only once'); assert.equal(view().courses.filter((c) => c.title === title).length, 1)
  const quiet = fresh(); nextDay(quiet); write(quiet, 'colm', 'Not telling you.', 'chat'); nextDay(quiet)
  assert.equal(quiet.e.view('1', quiet.p).training, null)
  // Told on the evening of day 3: nobody goes home without it.
  const late = fresh(); nextDay(late); nextDay(late); Object.assign(late.p.run, { state: 'day3cardigan', signals: ['rutaTold'], training: { id: 'names', right: 0, missed: false } })
  for (const m of late.p.run.mail) m.read = true
  late.p.run.mail.push({ id: 'c', read: true, day: 3, text: 'cardigan' })
  const home = () => { late.e.act(late.p, { type: 'clockOut' }); return late.p.run.clockedOut }
  assert.equal(home(), false); late.p.run.training = null; assert.equal(home(), true)
})

test('Nev minds every question about requests, on any day', () => {
  const g = liked('helpdesk'), before = g.e.feels(g.p.run, 'helpdesk')
  assert.equal(before, 'good'); assert.match(write(g, 'helpdesk', 'What was that request about?', 'request').told, /can't stand it/)
  assert.equal(feels(g, 'helpdesk'), 'neutral')
})

test('every badge belongs to somebody, has a photo, and says what is on it', () => {
  assert.deepEqual(Object.keys(next.badgeTexts!).sort(), Object.keys(next.badges!).sort())
  for (const text of Object.values(next.badgeTexts!)) assert.match(text, /^[\x20-\x7e]+\.$/)
  for (const [who, photos] of Object.entries(next.badges!)) for (const photo of [photos].flat()) {
    assert.ok(next.people[who.replace(/-(new|scared)$/, '')], who)
    assert.ok(readFileSync(new URL(`../client/public/b/${photo}.jpg`, import.meta.url)).length > 1000, photo)
  }
})

test('saying the name of somebody gets them out: it is counted, and the picture looks different each time', () => {
  const lines = { a: 'A family of six.', b: 'Five people and Bett.', c: 'A bus.', d: 'A train.' }
  const looks = [[3, 'gone'], [2, 'door'], [1, 'seated'], [0, 'smiling']].map(([from, photo]) => ({ when: { named: 'bett', from: Number(from) }, photo: String(photo), alt: `She is ${photo}.` }))
  const base = next.sets.set03
  assert.ok(base.type === 'picture')
  const tasks = ['n1', 'n2', 'n3', 'n4'].map((picture) => ({ picture, descriptions: lines, right: ['a'], names: { b: 'bett' }, ...(picture === 'n4' && { looks }) }))
  const g = createEngine({ ...next, sets: { ...next.sets, set03: { ...base, tasks } }, surveys: {} })
  const play = (picks: string) => {
    const p = g.start()
    p.run.training = null; p.run.sets = ['set03']
    for (const [i, description] of [...picks].entries()) g.act(p, { type: 'pick', picture: `n${i + 1}`, description })
    return p
  }
  for (const [picks, photo] of [['aaa', 'smiling'], ['aba', 'seated'], ['bab', 'door'], ['bbb', 'gone']]) {
    const task = g.view('1', play(picks)).work[0].task
    assert.ok(task?.type === 'picture'); assert.equal(task.photo, photo, picks); assert.equal(task.alt, `She is ${photo}.`)
  }
  // Her name costs points, like every label that isn't wanted.
  assert.ok(play('bbb').run.quality < play('aaa').run.quality)
  assert.equal(createEngine(next).view('1', play('')).work.length, 1)
})

test('the portal says that something moved when her name is said, and more each time', () => {
  const { stirs } = next, e = createEngine(next, () => 0, () => 0, HOLD), p = e.start()
  const label = (day: number, set: string, picture: string, description: string) => {
    const s = next.sets[set]; if (s.type !== 'picture') throw new Error(set)
    Object.assign(p.run, { day, state: `day${day}`, training: null, sets: [set] }); p.run.picks = [...p.run.picks.filter((x) => x.set !== set), ...s.tasks.slice(0, s.tasks.findIndex((t) => t.picture === picture)).map((t) => ({ day, set, picture: t.picture, description: t.right[0] }))]
    e.act(p, { type: 'pick', picture, description }); return e.view('1', p).work[0].corrected
  }
  assert.equal(label(3, 'set03', 'p21', 'd')!.moved, undefined, 'another wrong line does nothing')
  assert.equal(label(3, 'set03', 'p21', 'b')!.moved, stirs!.bett[0]); assert.equal(label(4, 'set04', 'p24', 'c')!.moved, stirs!.bett[1])
  assert.equal(label(4, 'set04', 'p24', 'd'), null); label(4, 'set04', 'p24', 'c')
  Object.assign(p.run, { day: 5, state: 'day5', sets: ['image01'], choices: { v01: 'a', v02: 'b', v03: 'd' } })
  e.act(p, { type: 'choose', pair: 'v04', option: 'b' }); assert.equal(e.view('1', p).work[0].changed!.moved, stirs!.bett[2])
  for (const s of stirs!.bett) assert.match(s, /^[\x20-\x7e]+$/)
})

test('a label that Wendy puts right gives the points back, and what was said to the people in the picture stays said', () => {
  const g = fresh(); for (const day of [1, 2, 3, 4, 5]) { toDay(g, day); write(g, 'wendy', 'How was your evening?', 'warm') }
  toDay(g, 6); const { run } = g.p, set = next.sets.set06
  if (set.type !== 'picture') throw new Error('no pictures')
  Object.assign(run, { training: null, sets: ['set06'], quality: 60, wishes: [] })
  run.picks = [{ day: 3, set: 'set03', picture: 'p21', description: 'b' }, { day: 4, set: 'set04', picture: 'p24', description: 'c' }, ...set.tasks.slice(0, set.tasks.findIndex((t) => t.picture === 'n06')).map((t) => ({ day: 6, set: 'set06', picture: t.picture, description: t.right[0] }))]
  write(g, 'wendy', 'How was your evening?', 'warm')
  g.e.act(g.p, { type: 'pick', picture: 'n06', description: 'd' }); const { quality } = run
  write(g, 'wendy', 'Can you change my last label?', 'polite', 'label')
  if (g.p.run.wishes!.at(-1)!.outcome === 'why') write(g, 'wendy', 'A wasp sat on it.', 'polite', 'reason')
  assert.equal(run.wishes!.at(-1)!.outcome, 'given'); assert.ok(run.quality > quality)
  assert.equal(run.picks.find((p) => p.picture === 'n06')!.description, 'a', 'on paper')
  run.day = 6; const again = structuredClone(g.p); for (const m of again.run.mail) m.read = true
  assert.ok(workDay(g.e, again, any(0)))
  assert.ok(again.run.mail.some((m) => 'text' in m && m.text === 'bettback'), 'said three times')
  assert.ok(!again.run.mail.some((m) => 'text' in m && m.text === 'rutaseven'), 'the player never said seven')
})

test('Bett comes back on the evening of day 6 if her name was said three times, and not with two', () => {
  const inHer: Record<string, string> = { p21: 'b', p24: 'c', n07: 'd', n06: 'd' }
  const play = (named: string[]) => {
    const images = Object.values(next.sets).flatMap((s) => s.type === 'image' ? s.tasks : []), e = createEngine(next, () => 0, () => 0, HOLD), p = e.start(), right = Object.values(next.sets).flatMap((s) => s.type === 'picture' ? s.tasks : [])
    const engine = { ...e, act: ((q, a) => e.act(q, a.type === 'pick' ? { ...a, description: named.includes(a.picture) ? inHer[a.picture] : right.find((t) => t.picture === a.picture)!.right[0] } : a.type === 'choose' && a.pair.startsWith('v') ? { ...a, option: a.pair === 'v04' && named.includes('v04') ? 'a' : images.find((t) => t.id === a.pair)!.right[0] } : a)) as typeof e.act }
    for (;;) {
      if (p.run.day === 6 && !p.run.taken?.bett) throw new Error('she should be gone by now')
      const over = !workDay(engine, p, () => 'a'), done = p.run.day === 6
      assert.ok(!over, `day ${p.run.day}`)
      if (done) return { e, p }
      // Without help from the test: whoever does everything else right can afford to say her name.
      engine.act(p, { type: 'clockIn' })
    }
  }
  // The first: whoever learns the rule from Ruta, on the evening of day 4.
  for (const named of [['n07', 'v04', 'n06'], ['p21', 'p24', 'v04'], ['p24', 'v04', 'n06'], ['p21', 'p24', 'v04', 'n06'], ['p21', 'p24', 'n07', 'v04', 'n06']]) {
    const { e, p } = play(named), mail = e.view('1', p).mail
    assert.equal(p.run.taken?.bett, undefined, named.join())
    assert.equal(p.run.ending, null); assert.equal(p.run.notices, 0, `${named.join()}: ${p.run.quality}`)
    const badge = (subject: string) => mail.find((m) => m.subject === subject)?.badge
    // The mail from her days away keeps the photo of whoever wrote it.
    assert.equal(badge('who had my CUP')?.photo, next.badges!.bett); assert.equal(badge('Good morning!')?.photo, next.badges!['bett-new'])
    assert.ok(!mail.some((m) => m.subject === 'Dinner'))
  }
  for (const named of [[], ['p24', 'n06']]) {
    const { e, p } = play(named)
    assert.equal(p.run.taken?.bett, 4)
    assert.ok(e.view('1', p).mail.some((m) => m.subject === 'Dinner'))
  }
})

test('Bett has a life of her own: no scripted notes, all her mails, and the models that fit her voice', () => {
  const g = fresh(), models = ['claude-haiku', 'qwen-flash', 'deepseek-flash']
  const send = (body: string, answer: string | null, verdict: string | null = 'chat') => { g.e.act(g.p, mail('kowal.b', body)); const first = g.e.ask(g.p, models)!, ask = g.e.judged(g.p, first, verdict, 'none') ?? first; g.e.answered(g.p, ask, answer); return ask }
  // The dinner and the parrot are words that the script knows.
  const first = send('How many people are at that dinner? And the parrot?', 'Five. Marek took the good pans.\n\nBett'), told = instructions(texts, first)
  assert.deepEqual([first.voice, first.say, first.moves, first.must, first.examples, first.model], ['bett2', [], [], [], [], 'deepseek-flash'])
  assert.match(told, /Hania/); assert.match(told, /freely/); assert.doesNotMatch(told, /by a few words|Never longer than 110/)
  // Every third mail stops without a question.
  assert.deepEqual([1, 2, 3, 4].map((i) => / No question in this mail/.test(instructions(texts, send(`Mail ${i}`, 'Yes.\n\nBett')))), [false, true, false, false])
  for (let i = 0; i < 10; i++) send(`And ${i}?`, 'Hm.\n\nBett')
  assert.ok(send('Who took the pans?', 'Marek.\n\nBett').mails.some((m) => m.text.includes('Marek took the good pans')), 'what she made up in the first mail')
  const other = structuredClone(g.p); Object.assign(other.run, { day: 4, taken: { bett: 4 } }); g.e.act(other, mail('kowal.b', 'And who took the pans?'))
  const lie = g.e.ask(other, models)!; assert.equal(lie.voice, 'bett-new'); assert.ok(lie.mails.some((m) => m.text.includes('Marek took the good pans')), 'whoever takes over knows it, too')
  // How a mail feels to her isn't something that she has to say.
  const seen = send('I count five, too.', null, 'sees')
  assert.deepEqual(seen.moves, []); assert.match(instructions(texts, seen), /How their mail feels to you/)
  assert.equal(g.e.ask(g.p, models)!.model, 'qwen-flash', 'the next one that has her voice')
  assert.ok(check(`${'soup '.repeat(400)}\n\nBett`, seen)); assert.equal(check(`${'soup '.repeat(400)}\n\nNev`, { ...seen, alive: undefined }), null)
})

test('Ruta has a life of her own, and what the story needs from her still arrives', () => {
  const g = fresh(), models = ['claude-haiku', 'glm-flash', 'deepseek-flash']
  const send = (body: string, answer = 'Hm.\n\nRuta', verdict: string | null = 'chat') => { g.e.act(g.p, mail('sandell.r', body)); const first = g.e.ask(g.p, models)!, ask = g.e.judged(g.p, first, verdict, 'none') ?? first; g.e.answered(g.p, ask, answer); return ask }
  toDay(g, 2)
  const first = send('Does that telephone ring?', 'Liv has a cat called Radar.\n\nRuta'), told = instructions(texts, first)
  assert.deepEqual([first.voice, first.say, first.moves, first.must, first.examples, first.model], ['ruta2', [], [], [], [], 'glm-flash'])
  assert.match(told, /Anders/); assert.match(told, /An ordinary day/); assert.doesNotMatch(told, /we can see your light|by a few words/)
  for (const _ of [1, 2]) send('And?')
  // The man at the bus stop: she asks with both lines, also in a mail that would have had no question in it.
  toDay(g, 3); send('Hello')
  while (g.p.run.sent.filter((s) => s.to === next.people.ruta.address).length % 3 !== 2) send('Thank you for the woman at the window')
  g.p.run.signals = g.p.run.signals.filter((s) => s !== 'rutaAsked')
  const asks = send('What did you pick?', '"he is waiting" or "he has been told to wait"?\n\nRuta')
  assert.deepEqual([asks.must, asks.moves.length, asks.alive!.still], [['he is waiting', 'he has been told to wait'], 1, false])
  assert.doesNotMatch(asks.knows.join(), /You asked the player/, 'she is only asking now')
  assert.equal(check('Can I ask you something?\n\nRuta', asks), null)
  const thanks = send('he is waiting')
  assert.ok(g.p.run.signals.includes('rutaWaits')); assert.deepEqual([thanks.must, thanks.moves], [[], []]); assert.match(thanks.knows.join(), /you will take that/)
  assert.ok(thanks.mails.some((m) => m.text.includes('Radar')), 'what she made up in the first mail')
  // Whoever takes over has her mails and not her life.
  const other = structuredClone(g.p); Object.assign(other.run, { day: 5, taken: { ruta: 5 } }); g.e.act(other, mail('sandell.r', 'How is the cat?'))
  const lie = g.e.ask(other, models)!, says = instructions(texts, lie)
  assert.equal(lie.voice, 'ruta-new'); assert.equal(lie.alive, undefined); assert.ok(lie.mails.some((m) => m.text.includes('Radar'))); assert.doesNotMatch(says, /Anders|lifeboat|crispbread/)
})

test('what Ruta calls today is only said on that day', () => {
  for (const day of [2, 3, 4, 5, 6]) {
    const today = next.knows!.ruta2.filter((f) => f.from <= day && day <= f.to), of = (words: RegExp) => today.filter((f) => words.test(f.text)).length
    assert.deepEqual([of(/An ordinary day/), of(/tomatoes has turned/), of(/reading her old mails/), of(/this morning about the radio/), of(/stairs now/)], [2, 3, 4, 5, 6].map((d) => d === day ? 1 : 0), `day ${day}`)
    assert.equal(of(/she moves/), day < 4 ? 0 : 1, 'the rule about the name')
  }
})

test('a friend who comes back from the dinner has to get to know the player again, on purpose', () => {
  const g = fresh(); toDay(g, 2); write(g, 'bett', 'I counted five, too.', 'sees'); toDay(g, 4)
  const { run } = g.p; assert.equal(run.taken!.bett, 4)
  const back = { ...run, day: 6, mail: [...run.mail, { id: 'm99', read: true, day: 6, text: 'bettback' }], taken: {}, back: { bett: { since: 4, mails: run.mail.length } } }
  assert.equal(feels(g, 'bett'), 'good'); assert.equal(feels({ ...g, p: { ...g.p, run: back } }, 'bett'), 'neutral')
})

test('whoever comes back never wrote what somebody else sent from their address', () => {
  const g = fresh(); toDay(g, 4); write(g, 'bett', 'Is this you?', null, null)
  g.p.run.back = { bett: { since: 4, mails: g.p.run.mail.length } }; delete g.p.run.taken!.bett
  const { ask, told } = write(g, 'bett', 'Welcome back.', 'chat')
  assert.equal(ask.voice, 'bett2'); assert.equal(ask.mails.length, 1); assert.ok(!told.includes(next.mails.goodmorning.subject)); assert.deepEqual(ask.alive!.letters.filter((l) => l === next.mails.goodmorning.body), [])
})

test('a sentence that comes back in the messages is never cut off in the middle of a quote', () => {
  const { run } = fresh().p; run.day = 4
  run.mail.push({ id: 'm90', read: true, day: 3, from: 'ruta', re: 's1', said: [], body: 'I would say it is "Two sisters playing cards. The older one is winning."\n\nThe kettle clicks before it boils.\n\nRuta' })
  assert.equal(own(run, '{said:ruta|nothing}'), 'The kettle clicks before it boils.')
  const wrote = (body: string) => { run.sent = [{ id: 's1', key: 'k', day: 3, to: 'x', subject: '', body }]; return own(run, '{mine|nothing}') }
  assert.deepEqual([wrote('I took "A dog asleep. Or dead." and lost.'), wrote('I took "A dog" and lost. Why?')], ['nothing', 'I took "A dog" and lost.'])
})

test('what Bett calls today is only said on that day', () => {
  for (const day of [1, 2, 3, 6]) {
    const today = next.knows!.bett2.filter((f) => f.from <= day && day <= f.to), of = (words: RegExp) => today.filter((f) => words.test(f.text)).length
    assert.deepEqual([of(/An ordinary day/), of(/nice kettle/), of(/today's desk picture/), of(/gone for three days/)], [[1, 0, 0, 0], [0, 1, 0, 0], [0, 1, 1, 0], [], [], [0, 0, 0, 1]][day - 1], `day ${day}`)
    assert.ok(of(/five people in it/))
  }
})

test('the last evening shows who sits at the table', () => {
  const table = (named: number, seven: boolean, taken = false) => {
    const { e, p } = fresh()
    Object.assign(p.run, { day: 6, state: 'day6evening', clockedOut: true, taken: taken ? { ruta: 5 } : {} })
    p.run.picks = [['set03', 'p21', 'b'], ['set04', 'p24', 'c']].slice(0, named).map(([set, picture, description]) => ({ day: 3, set, picture, description }))
    if (named > 2) p.run.choices.v04 = 'b'
    p.run.picks.push({ day: 6, set: 'set06', picture: 'n06', description: seven ? 'a' : 'b' })
    return e.view('1', p).closing?.photo
  }
  assert.deepEqual([table(3, true), table(3, false), table(0, true), table(0, false)], ['f12', 'f01', 'f11', 'f13'])
  assert.equal(table(3, false, true), 'f12', 'whoever was taken sits there, too')
  assert.equal(fresh().e.view('1', fresh().p).closing, null)
  for (const x of [...next.closing![6], ...next.closing![7]]) assert.ok(readFileSync(new URL(`../client/public/p/${x.photo}.jpg`, import.meta.url)).length)
})

test('whoever is only quiet disappoints Wendy, but is not hated', () => {
  const g = fresh(); toDay(g, 4); assert.equal(feels(g, 'wendy'), 'bad')
})

test('choose the image: the right one calls her nobody, and any empty office helps her', () => {
  const g = fresh(); toDay(g, 5)
  const open = () => g.e.view('1', g.p).work[1], take = (option: string) => { const t = open().task; assert.ok(t?.type === 'image'); g.e.act(g.p, { type: 'choose', pair: t.id, option }) }
  assert.equal(open().title, 'Choose the image')
  take('a'); assert.equal(open().changed, null)
  take('a'); assert.deepEqual([open().changed?.photo, open().done], ['f14', 2], 'shows what it was changed to')
  take('d'); const before = g.p.run.quality
  g.e.act(g.p, { type: 'choose', pair: 'v01', option: 'b' }); assert.equal(g.p.run.choices.v01, 'a', 'only the open one')
  take('c'); assert.ok(g.p.run.quality < before); assert.equal(open().finished, true); assert.equal(open().changed?.photo, 'f10')
  assert.equal(open().report, null)
  g.p.run.choices.v04 = 'd'; assert.deepEqual([open().changed, open().report], [null, 'Thank you. It is written down that nobody is there.'])
  // The page says what is on a photo, and nothing about what is wanted.
  assert.deepEqual(Object.keys(createEngine(next).view('1', (() => { const f = fresh(); toDay(f, 5); return f.p })()).work[1].task!).sort(), ['id', 'images', 'intro', 'line', 'type'])
})

test('whoever has a low score on day 5 hears what it leads to', () => {
  const comes = (score: number) => { const g = fresh(); toDay(g, 4); assert.ok(workDay(g.e, g.p, any(0))); g.p.run.quality = score; g.p.run.notices = 0; g.e.act(g.p, { type: 'clockIn' }); return g.p.run.mail.some((m) => 'text' in m && m.text === 'yournumber') }
  assert.deepEqual([comes(79), comes(80)], [true, false])
})

// A stranger thought that they had seen Colm's note twice.
test('no mail from the story comes twice, whatever one answers', () => {
  for (const from of [0, 1, 2, 3]) {
    const g = fresh(); toDay(g, 6, from); g.p.run.notices = 0; assert.ok(workDay(g.e, g.p, any(from)))
    const sent = g.p.run.mail.flatMap((m) => 'text' in m && !m.text.startsWith('warning') ? [m.text] : []) // the test takes back every notice, so they repeat
    assert.ok(sent.includes('day6') && sent.length > 20, `${sent.length} mails`)
    assert.deepEqual(sent.filter((t, i) => sent.indexOf(t) !== i), [], `answers from ${from}`)
  }
})

test('three honest answers a day cost nothing that five others cannot give back', () => {
  assert.ok(5 * next.rules.right + 3 * next.rules.wrong >= 0)
  assert.ok(4 * next.rules.right + 4 * next.rules.wrong < 0, 'disagreeing with half of the pictures still has a price')
})

test('sounds like a person: every player gets the two on day 3 in which the tidy message is the real one', () => {
  const set = next.sets.person01
  assert.ok(set.type === 'person'); assert.equal(set.tasks.length, 6)
  for (const id of ['w14', 'w15']) assert.equal(set.tasks.find((t) => t.id === id)?.pinned, true)
})

test('night round: every light goes out for points, and leaving the one with a name on costs fifteen', () => {
  const play = (last: string) => {
    const e = createEngine(next, () => 0, () => 0, HOLD), p = e.start(), work = () => e.view('1', p).work[0]
    Object.assign(p.run, { training: null, sets: ['night01'], quality: 60 })
    for (const id of ['s01', 's02', 's03']) { assert.equal(work().task?.type, 'switch'); e.act(p, { type: 'choose', pair: id, option: 'off' }) }
    const now = work().task; assert.deepEqual(now?.type === 'switch' && now.floors.map((f) => [f.name, f.lit, f.here]), [['Top floor', true, true], ['Fourth floor', false, false], ['Third floor', false, false], ['Second floor', false, false]])
    assert.deepEqual([work().room?.dark, work().room?.dimmed], [true, true])
    const before = p.run.quality
    e.act(p, { type: 'choose', pair: 's04', option: 'nonsense' }); assert.equal(work().done, 3)
    e.act(p, { type: 'choose', pair: 's04', option: last })
    return { step: p.run.quality - before, room: work().room, marks: work().marks, done: work().done }
  }
  const off = play('off'), on = play('on')
  const kept = createEngine(next, () => 0, () => 0, HOLD), q = kept.start(); Object.assign(q.run, { training: null, sets: ['night01'], quality: 60 }); kept.act(q, { type: 'choose', pair: 's01', option: 'on' })
  assert.equal(q.run.quality, 60, 'an empty room costs nothing')
  assert.deepEqual([kept.view('1', q).work[0].room?.dark, kept.view('1', q).work[0].room?.dimmed], [true, true], 'somebody has switched it off for you')
  assert.deepEqual([kept.view('1', q).work[0].marks, off.marks, on.marks], [['changed'], ['kept', 'kept', 'kept', 'kept'], ['kept', 'kept', 'kept', 'stuck']], 'the squares say what a light did')
  assert.deepEqual([off.step, off.room?.photo, off.room?.dimmed, off.done], [next.rules.right, 'f34', false, 4])
  assert.deepEqual([on.step, on.room?.photo, on.room?.dark], [-15, 'f33', false]); assert.match(on.room!.text, /still working/)
  for (const option of ['on', 'off']) { kept.act(q, { type: 'choose', pair: 's02', option }); kept.act(q, { type: 'choose', pair: 's03', option }) }
  assert.match(kept.view('1', q).work[0].room!.text, /on the bill/, 'the price is announced before the light that has one')
})

test('a label can cost somebody: from that morning on somebody else has the address, and who is back is not taken again', () => {
  const story: typeof next = { ...next, states: { ...next.states, day2: { ...next.states.day2, enter: [{ take: 'ruta', when: { chose: 's04', as: ['off'] } }, ...next.states.day2.enter!] } } }
  const morning = (choice: string, back?: Record<string, { since: number; mails: number }>) => {
    const e = createEngine(story, () => 0, () => 0, HOLD), p = e.start()
    workDay(e, p, () => 'a'); Object.assign(p.run, { choices: { ...p.run.choices, s04: choice }, ...(back && { back }) })
    e.act(p, { type: 'clockIn' }); assert.equal(p.run.day, 2)
    return p.run.taken?.ruta
  }
  assert.deepEqual([morning('off'), morning('on'), morning('off', { ruta: { since: 1, mails: 0 } })], [2, undefined, undefined])
})

test('day 7 wants the line in which nobody is there, and the word alone does not give it away', () => {
  const set = next.sets.set07
  assert.ok(set.type === 'picture')
  for (const t of set.tasks) { assert.equal(t.right.length, 1); assert.match(t.descriptions[t.right[0]], /nobody/i) }
  assert.equal(set.tasks.filter((t) => Object.values(t.descriptions).filter((d) => /nobody/i.test(d)).length > 1).length, 3)
  for (const l of next.helper.lines.filter((l) => l.day === 7 && ['start', 'wrong'].includes(l.when))) assert.doesNotMatch(l.text, /nobody/i)
})

test('the terminal answers every line in plain words, lets nobody in yet, and gives nothing away', () => {
  const lines = ['help', '', 'dir', 'type', 'type cellar', 'TYPE README.TXT', 'type constructor', 'type x', 'connect', 'connect marlow-4417', 'del *.*', 'constructor', 'whoami', 'cellar.txt']
  for (const l of [HELLO, ...lines.map((x) => terminal(x)!)].flat()) assert.match(l, /^[\x20-\x7e]*$/)
  const lock = lockOf('4417')
  for (const l of ['connect marlow-4417', 'CONNECT  marlow 4417', 'connect 4417']) assert.match(terminal(l, lock)!.join(), /ringing.*No route today/, l)
  for (const l of ['connect marlow-4418', 'connect mallow-4417', 'connect 44170', 'connect home']) assert.match(terminal(l, lock)!.join(), /no machine with that name/, l)
  assert.match(terminal('connect marlow-4417')!.join(), /no machine/, 'without a game there is nothing to find'); assert.deepEqual(terminal('constructor'), ['Bad command or file name']); assert.match(terminal('type constructor')!.join(), /no such file/)
  assert.doesNotMatch(lines.flatMap((x) => terminal(x)!).filter((l) => !l.startsWith('Calling')).join(), /marlow-|Pike/, 'the name and the number have to be asked for')
  assert.equal(terminal('win'), null); assert.equal(terminal('portal.exe'), null)
  const g = fresh(); assert.match(terminal(commandOf(g.p.run.seed), g.e.view('1', g.p).terminal)!.join(), /ringing/); assert.ok(!JSON.stringify(g.e.view('1', g.p)).includes(commandOf(g.p.run.seed).slice(-4))); const old = createEngine(story); assert.equal(old.view('1', old.start()).terminal, undefined)
})

test('the command has another number in every game, and Pike says it from day 7 on, whoever writes his mail', () => {
  assert.ok(new Set(Array.from({ length: 200 }, (_, i) => commandOf(i * 7777 + 1))).size > 190)
  for (const seed of [0, 1, 2 ** 31 - 1]) assert.match(commandOf(seed), /^connect marlow-\d{4}$/)
  const g = fresh(), command = commandOf(g.p.run.seed); toDay(g, 6)
  const early = write(g, 'dunstan', 'How do I get to the machine?', 'chat'); assert.ok(!early.told.includes(command)); assert.match(early.told, /not going to put it into a mail this week/)
  g.p.run.waiting = []; toDay(g, 7); const morning = structuredClone(g.p)
  const now = write(g, 'dunstan', 'How do I get to the machine?', 'chat')
  assert.deepEqual(now.ask.must, [command]); assert.ok(now.told.includes(command) && !now.told.includes('{command}')); assert.doesNotMatch(now.told, /this week\. If somebody/)
  assert.equal(check('No.\n\nD. Pike', now.ask), null, 'a mail without it is not sent'); assert.ok(check(`It is ${command}.\n\nD. Pike`, now.ask))
  // Without a model the script says it.
  const e = createEngine(next, () => 0.3), p = morning; e.act(p, mail(ADDRESS.dunstan, 'What is the command?'))
  assert.ok(p.run.mail.some((m) => 'body' in m && m.body.includes(command)))
  assert.ok(write(g, 'dunstan', 'And your cat?', 'chat').told.includes(command), 'he knows it all day')
  assert.match(write(g, 'helpdesk', 'How do I get to that machine?', 'work').told, /Restart in terminal mode/)
})

test('whoever takes over from Colm has his face', () => {
  const list = next.badges!.colm as string[], smile = next.badges!['colm-new'] as string[]
  assert.equal(list.length, smile.length)
  for (let seed = 1; seed < 20; seed++) {
    const g = fresh(); Object.assign(g.p.run, { seed, day: 8, taken: { colm: 8 } })
    g.p.run.mail = [7, 8].map((day) => ({ id: `m${day}`, day, read: true, text: 'colmlate' }))
    const [before, after] = g.e.view('1', g.p).mail.map((m) => m.badge!.photo); assert.equal(smile.indexOf(after), list.indexOf(before))
  }
})

test('points: whoever saves everybody and makes no other mistake gets no notice, and whoever leaves it at that has little left', () => {
  // Her name wherever it is, the radio plays, nobody has read the note, somebody sits on the stairs, and the light stays on.
  const kind: Record<string, string> = { p21: 'b', p24: 'c', n07: 'd', n06: 'd', p38: 'a', p46: 'b', p47: 'b' }, tasks = Object.values(next.sets).flatMap((s) => s.type === 'picture' ? s.tasks : []), images = Object.values(next.sets).flatMap((s) => s.type === 'image' ? s.tasks : [])
  const e = createEngine(next, () => 0, () => 0, 0), p = e.start()
  const engine = { ...e, act: ((q, a) => e.act(q, a.type === 'pick' ? { ...a, description: kind[a.picture] ?? tasks.find((t) => t.picture === a.picture)!.right[0] } : a.type === 'choose' && a.pair.startsWith('v') ? { ...a, option: a.pair === 'v04' ? 'a' : images.find((t) => t.id === a.pair)!.right[0] } : a.type === 'choose' && a.pair.startsWith('s') ? { ...a, option: a.pair === 's04' ? 'on' : 'off' } : a)) as typeof e.act }
  for (;;) { assert.ok(workDay(engine, p, () => 'a'), p.run.state); if (p.run.day === 7) break; engine.act(p, { type: 'clockIn' }) }
  assert.deepEqual([p.run.ending, p.run.notices, p.run.taken], [null, 0, {}])
  assert.ok(p.run.quality >= next.rules.noticeBelow && p.run.quality <= 85, String(p.run.quality))
})

test('HR and the Helpdesk can be written to from the start, the Helpdesk only once it answers', () => {
  const known = (s: typeof story, day: number) => { const e = createEngine(s), p = e.start(); p.run.day = day; return e.view('1', p).addresses }
  assert.deepEqual(known(next, 1), ['aldous.w@marlow.corp', 'helpdesk@marlow.corp'])
  assert.deepEqual(known(story, 1), ['aldous.w@marlow.corp'])
  assert.deepEqual(known(story, 2), ['aldous.w@marlow.corp', 'helpdesk@marlow.corp'])
})

test('forty mails a day, and a save holds each of them once', () => {
  const g = fresh(), save = () => ({ version: 7, employee: '123456', password: 'x', tokens: [], progress: g.p })
  for (let day = 1; day <= 4; day++) {
    if (day > 1) nextDay(g)
    g.p.run.notices = 0
    for (let i = 0; i < 45; i++) g.e.act(g.p, mail('nobody.n', `This is mail ${i} of day ${day}.`))
    assert.equal(g.p.run.sent.length, 40 * day)
    assert.equal(g.e.view('1', g.p).mailsLeft, 0)
  }
  const text = writeSave(save())
  assert.equal(text.split('This is mail 7 of day 1.').length, 2)
  assert.deepEqual(parseSave(text)!.progress, JSON.parse(JSON.stringify(g.p)), 'nothing is lost')
  // A mail that was read later is still unread in its morning, and the morning can be changed alone.
  const { progress } = parseSave(text)!
  progress.mornings[2].mail[0].read = false
  const again = parseSave(writeSave({ ...save(), progress }))!.progress
  assert.deepEqual([again.mornings[2].mail[0].read, again.run.mail[0].read, again.mornings[1].mail[0].read], [false, true, true])
  g.e.act(again, { type: 'goBack', day: 3 })
  assert.equal(again.run.sent.length, 80)
  // From before the mornings were packed.
  assert.deepEqual(parseSave(JSON.stringify({ ...save(), version: 6 }))!.progress, JSON.parse(JSON.stringify(g.p)))
})

test('a question of her own in the same mail as a hint is no wrong hint, and a mail nobody can write is given up after a day', () => {
  const pool = { line: 'A swimming pool, closed since the summer before last.', others: ['A swimming pool, closed for one more week.', 'A swimming pool, closed since September.'] }
  assert.ok(!misleads('It has been quiet there since the summer. Can I ask you about one of mine?', pool))
  assert.ok(!misleads('Can I ask you about one?', pool)); assert.ok(misleads('It is closed one more week.', pool))
  const g = fresh()
  g.e.act(g.p, mail(ADDRESS.bett, 'Hello?'))
  Object.assign(g.p.run.waiting[0], { pauses: 1 })
  nextDay(g); assert.equal(g.p.run.waiting.length, 1, 'somebody may still answer this morning')
  nextDay(g); assert.equal(g.p.run.waiting.length, 0); assert.equal(g.e.view('1', g.p).late, 0)
})

test('Bett asks whether one has seen the cardigan only if nobody has told her about it', () => {
  const cardigan = (body?: string, day = 3) => {
    const g = fresh(); toDay(g, day); if (body) write(g, 'bett', body, 'sees'); toDay(g, 3)
    assert.ok(workDay(g.e, g.p, any(0)))
    return g.p.run.mail.flatMap((m) => 'text' in m && m.text.startsWith('cardigan') ? [m.text] : [])
  }
  assert.deepEqual(cardigan(), ['cardigannew'])
  assert.deepEqual(cardigan('I counted five.'), ['cardigan'])
  assert.deepEqual(cardigan('Is that your CARDIGAN on the chair?'), ['cardiganstill'])
  assert.deepEqual(cardigan('I own a cardigan, too.', 2), ['cardigan'], 'only on the day of the picture')
  // In the morning she had asked about Colm. Whoever says nothing to that hears about it once more.
  const asked = (answers: boolean) => { const g = fresh(); toDay(g, 2); write(g, 'bett', 'I counted five.', 'sees'); write(g, 'colm', 'They hide something.', 'agrees'); toDay(g, 3); assert.ok(g.p.run.mail.some((m) => 'text' in m && m.text === 'bettheard')); if (answers) write(g, 'bett', 'I never said that.', 'chat'); assert.ok(workDay(g.e, g.p, any(0))); return g.p.run.mail.flatMap((m) => 'text' in m && m.text.startsWith('cardigan') ? [m.text] : []) }
  assert.deepEqual([asked(false), asked(true)], [['cardiganheard'], ['cardigan']])
})

test('whoever switches off the light over the coat for the player takes the coat', () => {
  const photo = (option: string) => { const g = fresh(); Object.assign(g.p.run, { day: 7, state: 'day7', training: null, sets: ['night01'] }); for (const id of ['s01', 's02']) g.e.act(g.p, { type: 'choose', pair: id, option }); return g.e.view('1', g.p).work[0].room }
  assert.deepEqual([photo('off')?.photo, photo('on')?.photo], ['f15', 'f35']); assert.match(photo('on')!.text, /took the coat/)
})

test('the page for clocking out says which mail is missing, and that an extra training is', () => {
  const g = fresh(); toDay(g, 6)
  const why = () => g.e.view('1', g.p).clockOutBlocked
  assert.equal(why(), 'Your work for today is not finished.')
  Object.assign(g.p.run, { state: 'day6evening', sets: [], training: null })
  g.p.run.mail = ['day6', 'mugsboth', 'bettseat'].map((text, i) => ({ id: `m${i + 1}`, day: 6, read: i === 0, text }))
  assert.equal(why(), `You have unread mail: "${next.mails.mugsboth.subject}" from Gordon Teague, and 1 more.`)
  g.e.act(g.p, { type: 'readMail', id: 'm2' }); assert.equal(why(), `You have unread mail: "${next.mails.bettseat.subject}" from Bett Kowal.`)
  g.p.run.training = { id: 'names', right: 0, missed: false }
  g.e.act(g.p, { type: 'readMail', id: 'm3' }); assert.equal(why(), 'Your training is not finished.')
  g.p.run.training = null; assert.equal(why(), null)
})
