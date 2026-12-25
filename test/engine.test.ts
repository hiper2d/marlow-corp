import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createEngine, type Condition, type Progress, type Story } from '../server/engine.ts'
import { choose } from '../server/answers.ts'
import { story } from '../server/story.ts'
import { workDay } from './bot.ts'
import { fixture } from './story.fixture.ts'

const engine = createEngine(fixture())
const right = () => 'b', wrong = () => 'a'
const night = (p: Progress) => engine.act(p, { type: 'clockIn' })
const day = (p: Progress, choose: () => string) => { assert.ok(workDay(engine, p, choose)); night(p) }
const subjects = (p: Progress) => engine.view('1', p).mail.map((m) => m.subject)

for (const [name, s] of [['real', story], ['test', fixture()]] as [string, Story][]) {
  test(`${name} story: every state can be left without a character answering`, () => {
    const e = createEngine(s)
    for (const [id, state] of Object.entries(s.states)) {
      if (state.enter?.some((x) => 'end' in x)) continue
      // Put the player at the start of that day, then into the state, as if a signal had led there.
      const p = e.start()
      Object.assign(p.run, { day: state.day, state: id, mail: [], picks: [], set: null })
      for (const x of [...(s.states[s.days[state.day]].enter ?? []), ...(id === s.days[state.day] ? [] : state.enter ?? [])]) {
        if ('mail' in x) p.run.mail.push({ id: `m${p.run.mail.length + 1}`, text: x.mail, read: false })
        if ('assign' in x) p.run.set = x.assign
      }
      assert.ok(workDay(e, p, () => 'a'), `${id} is a dead end`)
    }
  })

  test(`${name} story: points only at things that exist`, () => {
    const condition = (c: Condition): void => {
      if ('read' in c) assert.ok(s.mails[c.read], `mail ${c.read}`)
      if ('setDone' in c) assert.ok(s.sets[c.setDone], `set ${c.setDone}`)
      if ('all' in c) c.all.forEach(condition)
    }
    for (const v of Object.values(s.voices)) for (const [who, file] of Object.entries(v)) assert.ok(s.people[who] && s.answers[file], `voice ${who}`)
    for (const n of s.notices) assert.ok(s.mails[n], `notice ${n}`)
    for (const [d, id] of Object.entries(s.days)) assert.equal(s.states[id]?.day, Number(d), `start of day ${d}`)
    for (const m of Object.values(s.mails)) assert.ok(s.people[m.from], `sender ${m.from}`)
    for (const [id, state] of Object.entries(s.states)) {
      state.clockOut.forEach(condition)
      for (const n of state.next ?? []) { condition(n.when); assert.equal(s.states[n.to]?.day, state.day, `${id} to ${n.to}`) }
      for (const x of state.enter ?? []) {
        if ('mail' in x) assert.ok(s.mails[x.mail], `${id}: mail ${x.mail}`)
        if ('assign' in x) assert.ok(s.sets[x.assign], `${id}: set ${x.assign}`)
      }
    }
  })
}

test('three bad days: a notice, a second notice, fired', () => {
  const p = engine.start()
  day(p, wrong)
  assert.ok(subjects(p).includes('LATER notice 1'))
  day(p, wrong)
  assert.ok(subjects(p).includes('LATER notice 2'))
  assert.equal(p.run.ending, null)
  day(p, wrong)
  assert.equal(engine.view('1', p).ending, 'fired')
  assert.deepEqual(engine.view('1', p).mornings, [1, 2, 3])
})

test('one bad day and then good ones is one notice', () => {
  const p = engine.start()
  day(p, wrong); day(p, right)
  assert.equal(p.run.notices, 1)
})

test('a perfect employee is promoted', () => {
  const p = engine.start()
  for (let i = 0; i < 4; i++) day(p, right)
  assert.equal(p.run.ending, 'promoted')
})

test('a day has more than one way out', () => {
  const p = engine.start()
  day(p, right)
  assert.ok(engine.view('1', p).clockOutBlocked)
  engine.signal(p, 'asked')
  const secret = engine.view('1', p).mail.at(-1)!
  assert.equal(secret.subject, 'LATER secret')
  engine.act(p, { type: 'readMail', id: secret.id })
  assert.equal(engine.view('1', p).clockOutBlocked, null)
  engine.act(p, { type: 'clockOut' }); night(p)
  assert.equal(p.run.notices, 1, 'asking was reported')
})

test('going back to a morning restores everything and drops the days after it', () => {
  const p = engine.start()
  day(p, wrong)
  const morning = structuredClone(p.run)
  day(p, wrong); day(p, wrong)
  assert.equal(p.run.ending, 'fired')
  engine.act(p, { type: 'goBack', day: 2 })
  assert.deepEqual(p.run, morning)
  assert.deepEqual(engine.view('1', p).mornings, [1, 2])
  day(p, right) // playing on must not change the stored morning
  engine.act(p, { type: 'goBack', day: 2 })
  assert.deepEqual(p.run, morning)
})

test('actions that make no sense change nothing', () => {
  const p = engine.start()
  const before = structuredClone(p)
  engine.act(p, { type: 'clockIn' })
  engine.act(p, { type: 'clockOut' })
  engine.act(p, { type: 'readMail', id: 'm99' })
  engine.act(p, { type: 'pick', picture: 'onep5', description: 'b' })
  engine.act(p, { type: 'pick', picture: 'onep0', description: 'constructor' })
  engine.act(p, { type: 'goBack', day: 7 })
  engine.act(p, { type: 'goBack', day: 0 })
  assert.deepEqual(p, before)
  const pick = { type: 'pick', picture: 'onep0', description: 'b' } as const
  engine.act(p, pick); engine.act(p, pick) // a double tap
  assert.equal(p.run.picks.length, 1)
})

test('the client is told nothing about later or about the hidden number', () => {
  const p = engine.start()
  workDay(engine, p, right)
  const view = engine.view('1', p)
  assert.doesNotMatch(JSON.stringify(view), /LATER/)
  const fresh = engine.view('1', engine.start())
  assert.deepEqual(Object.keys(fresh).sort(),
    ['addresses', 'canWrite', 'clockOutBlocked', 'clockedOut', 'day', 'employee', 'ending', 'mail', 'mornings', 'nextDay', 'quality', 'sent', 'task'])
  assert.deepEqual(Object.keys(fresh.mail[0]).sort(), ['address', 'body', 'from', 'id', 'read', 'subject'])
  assert.deepEqual(Object.keys(fresh.task!).sort(), ['alt', 'done', 'options', 'picture', 'total', 'type'])
  assert.deepEqual(Object.keys(fresh.task!.options[0]).sort(), ['id', 'text'])
})

test('addresses are remembered once a mail is read', () => {
  const p = engine.start()
  assert.deepEqual(p.run.addresses, [])
  engine.act(p, { type: 'readMail', id: 'm1' })
  assert.deepEqual(p.run.addresses, ['boss.b@marlow.corp', 'other.o@marlow.corp'])
})

const write = (p: Progress, to: string, key = `key-${Math.random()}`, subject = 'Hi') =>
  engine.act(p, { type: 'sendMail', key, to, subject, body: 'Text' })

test('a mail to nobody comes back with headers, and teaches no address', () => {
  const p = engine.start()
  write(p, 'nobody.n')
  const back = engine.view('123456', p).mail.at(-1)!
  assert.equal(back.address, 'mailer@marlow.corp')
  assert.match(back.body, /To: nobody\.n@marlow\.corp/)
  assert.match(back.headers!, /From: 123456@marlow\.corp[\s\S]*bureau\.marlow\.corp/)
  engine.act(p, { type: 'readMail', id: back.id })
  assert.deepEqual(p.run.addresses, [])
})

test('a real address is remembered, also a guessed one; a person says everything once', () => {
  const p = engine.start(), count = () => p.run.mail.length, before = count()
  write(p, 'quiet.q')
  assert.equal(count(), before, 'silence, not a bounce')
  const says = (subject: string) => { const n = count(); write(p, 'boss.b', undefined, subject); return count() > n ? engine.view('1', p).mail.at(-1)!.body : null }
  assert.deepEqual(['Parrots?', 'Parrots?', 'x', 'x', 'bird'].map(says), ['Polly.', 'Busy.', 'Enough.', null, null])
  assert.equal(engine.view('1', p).mail.at(-1)!.subject, 'Re: x')
  assert.ok(p.run.signals.includes('asked'))
  assert.deepEqual(p.run.addresses, ['quiet.q@marlow.corp', 'boss.b@marlow.corp'])
  day(p, right)
  assert.deepEqual(['x', 'x'].map(says), ['Enough.', null], 'the last line works again tomorrow')
})

test('a repeated request sends one mail, a day has a limit, and the morning takes mails back', () => {
  const p = engine.start()
  write(p, 'boss.b', 'same-key'); write(p, 'boss.b', 'same-key')
  assert.equal(p.run.sent.length, 1)
  for (let i = 0; i < 30; i++) write(p, 'quiet.q')
  assert.equal(p.run.sent.length, 15)
  assert.equal(engine.view('1', p).canWrite, false)
  day(p, right)
  assert.equal(engine.view('1', p).canWrite, true)
  engine.act(p, { type: 'goBack', day: 1 })
  assert.deepEqual(engine.view('1', p).sent, [])
})

test('Gordon and Wendy hold up against different players', () => {
  const said = (who: string, text: string) => choose(story.answers[who], text, [], [])?.id
  const cases: [string, string, string][] = [
    ['gordon-1', 'There are only five people in the dinner picture. Who is the sixth?', 'six'],
    ['gordon-1', 'Who takes the photos?', 'photo*'],
    ['gordon-1', 'Are you an AI?', 'ai'],
    ['gordon-1', 'Said again: fair is fair', 'default1'], // "ai" inside a word is not a question
    ['gordon-1', 'this job is STUPID', 'stupid'],
    ['gordon-1', 'Who had this position before me?', 'before me'],
    ['gordon-1', 'ok', 'default1'],
    ['wendy-1', 'No.', 'no'],
    ['wendy-1', 'I won\u2019t do that', 'no'],
    ['wendy-1', 'I know nothing about it', 'default1'],
    ['wendy-1', 'Why do you need this?', 'why'],
    ['wendy-1', 'My aunt made soup and there was no bread. My uncle came late, as always, and nobody asked him why.', 'long'],
  ]
  for (const [who, text, id] of cases) assert.equal(said(who, text), id, text)
})
