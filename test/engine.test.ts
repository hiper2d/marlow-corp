import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createEngine, drawTasks, layout, type Condition, type Progress, type Story } from '../server/engine.ts'
import { choose, join, parseAnswers, shortId } from '../server/answers.ts'
import { SLOW_MAIL, story } from '../server/story.ts'
import { workDay } from './bot.ts'
import { count, darkRooms, dropNumber, moveSomebody, safeRoom, solve } from '../shared/floor.ts'
import { fixture } from './story.fixture.ts'

const engine = createEngine(fixture(), () => 0)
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
      Object.assign(p.run, { day: state.day, state: id, mail: [], picks: [], sets: [], training: null })
      for (const x of [...(s.states[s.days[state.day]].enter ?? []), ...(id === s.days[state.day] ? [] : state.enter ?? [])]) {
        if ('mail' in x) p.run.mail.push({ id: `m${p.run.mail.length + 1}`, text: x.mail, read: false })
        if ('oneOf' in x) p.run.mail.push({ id: `m${p.run.mail.length + 1}`, text: x.oneOf.at(-1)!.mail, read: false })
        if ('assign' in x) p.run.sets.push(x.assign)
        if ('draw' in x) p.run.sets.push(Object.values(s.sets).find((y) => y.type === s.pool[0] && y.level === 1)!.id)
        if ('train' in x) p.run.training = { id: x.train, right: 0, missed: false }
      }
      assert.ok(workDay(e, p, () => 'a'), `${id} is a dead end`)
    }
  })

  test(`${name} story: points only at things that exist`, () => {
    const condition = (c: Condition): void => {
      if ('read' in c) assert.ok(s.mails[c.read], `mail ${c.read}`)
      if ('setDone' in c) assert.ok(s.sets[c.setDone], `set ${c.setDone}`)
      if ('wroteTo' in c) assert.ok(s.people[c.wroteTo])
      for (const id of 'held' in c ? [c.held] : 'loose' in c ? [c.loose] : []) assert.ok(Object.values(s.sets).some((x) => x.type === 'picture' && x.tasks.some((t) => t.picture === id && t.stays?.length)), id)
      if ('picked' in c) assert.ok(Object.values(s.sets).some((x) => x.type === 'picture' && x.tasks.some((t) => t.picture === c.picked && c.as.every((d) => d in t.descriptions))), c.picked)
      if ('all' in c) c.all.forEach(condition)
      if ('any' in c) c.any.forEach(condition)
    }
    for (const c of [...Object.values(s.gone), ...Object.values(s.replacedWhen ?? {})]) condition(c)
    for (const v of Object.values(s.voices)) for (const [who, file] of Object.entries(v)) assert.ok(s.people[who.replace('-new', '')] && s.answers[file], `voice ${who}`)
    for (const [id, v] of Object.entries(s.surveys)) { assert.ok(s.sets[id]); for (const f of v.feedback) assert.ok(!f.from || s.people[f.from], `feedback ${id}`) }
    for (const who of Object.keys(s.replaced)) assert.ok(s.people[who])
    for (const n of s.notices) assert.ok(s.mails[n], `notice ${n}`)
    for (const [d, id] of Object.entries(s.days)) assert.equal(s.states[id]?.day, Number(d), `start of day ${d}`)
    for (const m of Object.values(s.mails)) assert.ok(s.people[m.from], `sender ${m.from}`)
    for (const [id, state] of Object.entries(s.states)) {
      state.clockOut.forEach(condition)
      for (const n of state.next ?? []) { condition(n.when); assert.equal(s.states[n.to]?.day, state.day, `${id} to ${n.to}`) }
      for (const x of state.enter ?? []) {
        if ('mail' in x) { assert.ok(s.mails[x.mail], `${id}: mail ${x.mail}`); if (x.when) condition(x.when) }
        if ('course' in x) assert.ok(s.trainings[x.course], `${id}: course ${x.course}`)
        if ('oneOf' in x) { assert.ok(!x.oneOf.at(-1)!.when, `${id}: one of them must always fit`); for (const o of x.oneOf) { assert.ok(s.mails[o.mail], `${id}: mail ${o.mail}`); if (o.when) condition(o.when) } }
        if ('assign' in x) assert.ok(s.sets[x.assign], `${id}: set ${x.assign}`)
        if ('train' in x) assert.ok(s.trainings[x.train]?.questions.every((q) => q.options[q.right]), `${id}: training ${x.train}`)
      }
    }
  })
}

test('real story: every day has a goodbye', () => { for (const d of Object.keys(story.days)) assert.ok(story.goodbyes[Number(d)]) })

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

test('a low score left over from yesterday brings no notice after a good day', () => {
  const p = engine.start()
  day(p, wrong); p.run.quality = 40
  day(p, right)
  assert.ok(p.run.quality < 70)
  assert.equal(p.run.notices, 1)
  day(p, wrong)
  assert.equal(p.run.notices, 2)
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
    ['addresses', 'clockOutBlocked', 'clockedOut', 'courses', 'day', 'employee', 'ending', 'goodbye', 'helper', 'mail', 'mailsLeft', 'mornings', 'nextDay', 'nextMail', 'quality', 'sent', 'training', 'work', 'writing'])
  assert.deepEqual(Object.keys(fresh.mail[0]).sort(), ['address', 'body', 'day', 'from', 'id', 'read', 'subject'])
  const task = fresh.work[0].task!
  assert.ok(task.type === 'picture')
  assert.deepEqual(Object.keys(task).sort(), ['alt', 'options', 'picture', 'type'])
  assert.deepEqual(Object.keys(task.options[0]).sort(), ['id', 'text'])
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

test('whoever takes over an address never speaks with the old voice', () => {
  const e = createEngine(story)
  const all = ['parrot', 'What is the parrot called?', 'gordon', 'wendy', 'ai', 'marlow', 'knee', 'quality', 'night', 'pay', 'sister', 'phone', 'martin', 'door', 'x', 'y', 'z', 'q']
  const p = e.start()
  for (const d of [1, 2, 3]) { assert.ok(workDay(e, p, () => 'a')); p.run.quality = 100; e.act(p, { type: 'clockIn' }); assert.equal(p.run.day, d + 1) }
  for (const [i, body] of all.entries()) e.act(p, { type: 'sendMail', key: `replaced-${i}`, to: 'kowal.b', subject: 'Re: hm', body })
  const said = p.run.mail.flatMap((m) => 'said' in m ? m.said : [])
  assert.ok(said.length > 8 && said.every((id) => id.startsWith('bett-4:')), said.join())
})

test('a repeated request sends one mail, a day has a limit, and the morning takes mails back', () => {
  const p = engine.start()
  write(p, 'boss.b', 'same-key'); write(p, 'boss.b', 'same-key')
  assert.equal(p.run.sent.length, 1)
  for (let i = 0; i < 30; i++) write(p, 'quiet.q')
  assert.equal(p.run.sent.length, 20)
  assert.equal(engine.view('1', p).mailsLeft, 0)
  day(p, right)
  assert.equal(engine.view('1', p).mailsLeft, 20)
  engine.act(p, { type: 'goBack', day: 1 })
  assert.deepEqual(engine.view('1', p).sent, [])
})

test('people take their time: finished work brings an answer, or the clock, or clocking out', () => {
  let now = 1000
  const e = createEngine({ ...story, pace: SLOW_MAIL }, () => 0, () => now), p = e.start(), v = () => e.view('1', p)
  const mail = (to: string, body: string) => e.act(p, { type: 'sendMail', key: `slow-${p.run.sent.length}-xx`, to, subject: 'Re: hm', body })
  const states = () => v().sent.map((s) => s.state), from = () => v().mail.flatMap((m) => m.answers && !m.headers ? [m.from.split(' ')[0]] : [])
  const pick = () => { const t = v().work[0].task; assert.ok(t?.type === 'picture'); e.act(p, { type: 'pick', picture: t.picture, description: 'a' }) }
  for (const [i, option] of ['b', 'c', 'a'].entries()) e.act(p, { type: 'train', number: i + 1, option })
  mail('teague.g', 'Who is Bett?'); mail('kowal.b', 'Whose parrot is it?'); mail('nobody.x', 'Hello?')
  assert.deepEqual([states(), v().nextMail], [['Delivered', 'Delivered', 'Not delivered'], 40])
  pick()
  assert.deepEqual([from(), states()], [['Bett'], ['Delivered', 'Answered', 'Not delivered']])
  mail('kowal.b', 'Whose parrot is it?')
  assert.notEqual(p.run.waiting.at(-1)!.mail.said[0], (p.run.mail.at(-1) as { said: string[] }).said[0], 'knows what was said, also while it is on its way')
  pick(); pick()
  assert.equal(states()[0], 'Opened')
  pick(); pick()
  assert.deepEqual(from(), ['Bett', 'Bett', 'Gordon'])
  mail('aldous.w', 'What is my file for?')
  now += 79_000; e.act(p, { type: 'look' }); assert.equal(from().length, 3)
  now += 1_000; assert.equal(v().nextMail, 0); e.act(p, { type: 'look' }); assert.equal(from().at(-1), 'Wendy')
  assert.ok(p.run.signals.length === new Set(p.run.signals).size)
  assert.ok(workDay(e, p, () => 'a')); assert.ok(p.run.clockedOut)
  p.run.clockedOut = false
  mail('teague.g', 'Are you an AI?')
  e.act(p, { type: 'clockOut' }); assert.deepEqual([p.run.clockedOut, from().at(-1), p.run.waiting], [false, 'Gordon', []])
  e.act(p, { type: 'clockOut' }); assert.equal(p.run.clockedOut, true)
  // Later: only one of them answers at once.
  for (const d of [2, 3]) { e.act(p, { type: 'clockIn' }); assert.equal(p.run.day, d); p.run.quality = 100; assert.ok(workDay(e, p, () => 'a')) }
  e.act(p, { type: 'clockIn' })
  mail('kowal.b', 'hello'); assert.deepEqual([states().at(-1), p.run.waiting], ['Answered', []])
})

test('mail is answered at once, and an answer that was on its way in an older save comes in', () => {
  const slow = createEngine({ ...story, pace: SLOW_MAIL }), e = createEngine(story), p = slow.start()
  const mail = (to: string, body: string) => ({ type: 'sendMail', key: `now-${p.run.sent.length}-xxxx`, to, subject: 'Re: hm', body }) as const
  slow.act(p, mail('teague.g', 'Who is Bett?')); assert.equal(p.run.waiting.length, 1)
  assert.equal(e.view('1', p).nextMail, 0, 'the page asks right away')
  e.act(p, { type: 'look' })
  assert.deepEqual([p.run.waiting, e.view('1', p).sent.map((s) => s.state)], [[], ['Answered']])
  e.act(p, mail('kowal.b', 'Whose parrot is it?'))
  assert.deepEqual([p.run.waiting, e.view('1', p).sent.map((s) => s.state), e.view('1', p).nextMail], [[], ['Answered', 'Answered'], null])
})

test('the assistant: looks like the player said, says a line until it is read, and never knows a moment that does not exist', () => {
  const p = engine.start(), helper = () => engine.view('1', p).helper
  assert.deepEqual(helper(), { shape: null, line: { id: 'l1', text: 'Hi.' } })
  engine.act(p, { type: 'heard', line: 'nonsense' }); engine.act(p, { type: 'heard', line: 'l1' }); engine.act(p, { type: 'heard', line: 'l1' })
  assert.deepEqual([helper().line, p.run.heard], [null, ['l1']])
  engine.act(p, { type: 'pick', picture: 'onep0', description: 'a' })
  assert.deepEqual(helper(), { shape: 'a', line: { id: 'l2', text: 'Me.' } })
  engine.act(p, { type: 'pick', picture: 'onep1', description: 'b' })
  assert.ok(p.run.heard.includes('l2'), 'a line is over once the player has gone on working')
  const e = createEngine(story), real = e.start()
  for (const l of story.helper.lines) assert.ok(l.when in e.moments(real.run), l.when)
  assert.equal(new Set(story.helper.lines.map((l) => l.id)).size, story.helper.lines.length)
  // One that only works should still meet somebody.
  const heard: string[] = []
  for (const d of [1, 2, 3, 4]) {
    for (let i = 0; i < 90 && !real.run.clockedOut; i++) {
      const v = e.view('1', real), line = v.helper.line
      if (line) { heard.push(line.id); e.act(real, { type: 'heard', line: line.id }); continue }
      const t = v.work.find((w) => w.task)?.task, unread = v.mail.find((m) => !m.read)
      if (unread) e.act(real, { type: 'readMail', id: unread.id })
      else if (v.training) for (const o of v.training.options) e.act(real, { type: 'train', number: v.training.number, option: o.id })
      else if (t?.type === 'picture') e.act(real, { type: 'pick', picture: t.picture, description: 'a' })
      else { const asked = v.work.find((w) => w.survey); if (!asked) break; e.act(real, { type: 'survey', work: asked.number, answers: asked.survey!.map((q) => q.options[0].id) }) }
    }
    assert.ok(workDay(e, real, () => 'a')); real.run.quality = 100; e.act(real, { type: 'clockIn' })
    assert.ok(heard.length > d, `quiet on day ${d}`)
  }
  for (const id of ['hello', 'training', 'pictures', 'shape', 'wrong', 'remarks', 'morning2', 'never3', 'bett4']) assert.ok(heard.includes(id), `${id} was never said: ${heard}`)
})

test('the assistant finds an empty room at every step of every early floor, also after somebody moved or is gone', () => {
  const real = createEngine(story)
  for (const set of Object.values(story.sets)) if (set.type === 'lights' && set.level <= 2) for (let seed = 1; seed <= 20; seed++) {
    const p = real.start()
    Object.assign(p.run, { sets: [set.id], training: null, seed })
    for (let i = 0, r = seed; i < 300; i++) {
      const t = real.view('1', p).work[0].task
      if (t?.type !== 'lights') break
      const { floor } = t, text = set.tasks.find((f) => f.id === floor.id)!, map: string = (p.run.floors[floor.id]?.map ?? layout(text, seed)).join('')
      const quality = p.run.quality
      real.act(p, { type: 'hint', floor: floor.id })
      const now = real.view('1', p).work[0].task
      assert.ok(now?.type === 'lights' && now.floor.hint !== null, `${floor.id}: no idea`)
      assert.deepEqual([map[now.floor.hint], now.floor.rooms[now.floor.hint], p.run.quality], ['.', 'lit', quality])
      // Follow it sometimes, wander off sometimes, also into occupied rooms.
      r = (r * 7919 + 13) % 104729
      const lit = floor.rooms.flatMap((x, j) => x === 'lit' ? [j] : [])
      real.act(p, { type: 'switch', floor: floor.id, room: r % 3 ? now.floor.hint : lit[r % lit.length] })
      const after = real.view('1', p).work[0].task
      if (after?.type === 'lights' && after.floor.id === floor.id) assert.equal(after.floor.hint, null)
    }
    assert.equal(real.view('1', p).work[0].finished, true)
  }
  assert.equal(safeRoom(['.P.', 'P..'], [], []), null)
})

test('a new game is another shift, and going back to a morning is the same one', () => {
  const e = createEngine(story), view = (p: Progress, who = '1') => JSON.stringify(e.view(who, p).work)
  const p = e.start(), before = view(p)
  assert.ok(workDay(e, p, () => 'a')); e.act(p, { type: 'goBack', day: 1 })
  assert.equal(view(p), before)
  assert.equal(p.run.seed, p.mornings[0].seed)
  const f = Object.values(story.sets).flatMap((s) => s.type === 'lights' ? s.tasks : [])[2]
  assert.deepEqual(layout(f, 0), f.map)
  for (const set of Object.values(story.sets)) if (set.type === 'sentence' || set.type === 'person' || set.type === 'speaking' || set.type === 'lost') {
    const ids = (seed: number) => drawTasks<{ id: string; pinned?: true }>(set, seed).map((t) => t.id), pinned = set.tasks.flatMap((t, i) => t.pinned ? [i] : []), met = new Set<string>()
    if (set.id !== 'speaking01') assert.ok(pinned.includes(set.tasks.length - 1), 'the last one is what the set is for')
    assert.equal(new Set([...set.tasks, ...set.more ?? []].map((t) => t.id)).size, set.tasks.length + (set.more?.length ?? 0))
    for (let seed = 1; seed < 200; seed++) {
      assert.equal(new Set(ids(seed)).size, set.tasks.length)
      for (const i of pinned) assert.equal(ids(seed)[i], set.tasks[i].id)
      ids(seed).forEach((id) => met.add(id))
    }
    assert.equal(met.size, set.tasks.length + (set.more?.length ?? 0), 'everything can be drawn')
    assert.deepEqual(ids(0), set.tasks.map((t) => t.id))
  }
  assert.ok(new Set(Array.from({ length: 20 }, (_, seed) => layout(f, seed).join())).size >= 16)
  for (const p of [e.start()]) { p.run.training = null; const order = (who: string) => { const t = e.view(who, p).work[0].task; return t?.type === 'picture' ? t.options.map((o) => o.id).join('') : '' }
    assert.equal(order('123456'), order('123456')); assert.ok(new Set(Array.from({ length: 30 }, (_, i) => order(String(200000 + i)))).size > 8) }
})

test('Gordon and Wendy hold up against different players', () => {
  const said = (who: string, text: string) => choose(story.answers[who], text, [], [], ['did_set01', 'day1']).map((a) => shortId(a).split('?')[0]).join(' + ')
  const cases: [string, string, string][] = [
    ['gordon-1', 'There are only five people in the dinner picture. Who is the sixth?', 'six'],
    ['gordon-1', 'Who takes the photos?', 'photo*'],
    ['gordon-1', 'Are you an AI?', 'ai'],
    ['gordon-1', 'Said again: fair is fair', 'default1'], // "ai" inside a word is not a question
    ['gordon-1', 'this job is STUPID', 'stupid'],
    ['gordon-1', 'Who had this position before me?', 'before me'],
    ['gordon-1', 'Hi! Who is Bett?', 'bett'],
    ['gordon-1', 'I have a question about the training', 'help'],
    ['wendy-1', 'We had soup.', 'soup'],
    ['wendy-1', 'Is it the empty chair at the dinner?', 'chair'],
    ['wendy-1', 'What do you want with my meal?', 'why'],
    ['bett-1', 'hey, what happened to the last employee?', 'before me'],
    ['bett-1', 'yes', 'first'],
    ['bett-1', 'You were in one? Which one, and what were you doing?', 'which one'],
    ['bett-1', "What is your parrot's name, and who had this position?", 'parrot* + before me'],
    ['gordon-1', 'Who sits in the chair?', 'chair'],
    ['gordon-1', 'good at it so what happened to them? are they dead lol', 'dead + before me'],
    ['bett-1', 'so what is the other picture you were in, the one you dont remember', 'other one + picture*'],
    ['wendy-1', 'stop making things up about me wendy. what is my file for', 'never said + my file'],
    ['wendy-1', 'soup?? i never said soup.', 'never said + soup'],
    ['gordon-1', 'ok', 'default1'],
    ['bett-1', 'I also counted five people at the dinner', 'five'],
    ['bett-1', 'Whose parrot is that?', 'parrot*'],
    ['bett-1', "What was the lad's name, Bett?", 'his name'],
    ['bett-1', 'Could you give me his address? And his name? What do you mean, his mails got polite? How is your knee?', 'his name'],
    ['gordon-1', 'Who had this position before me, and why did they leave?', 'before me'],
    ['bett-1', "Hi! I'm new here.", 'new'],
    ['bett-1', 'What did you put in your writing sample for Wendy?', 'wendy'],
    ['bett-1', 'hello', 'hello'],
    ['wendy-1', 'No.', 'no'],
    ['wendy-1', 'I won\u2019t do that', 'no'],
    ['wendy-1', 'I know nothing about it', 'default1'],
    ['wendy-1', 'Why do you need this?', 'why'],
    ['wendy-1', 'My aunt made soup and there was no bread. My uncle came late, as always, and nobody asked him why.', 'long'],
  ]
  assert.deepEqual(cases.map(([who, text]) => [who, text, said(who, text)]), cases)
})

test('after the writing sample, a question about the chair is answered', () => {
  const said = choose(story.answers['wendy-1'], "What do you mean, you'll find me a chair? It was a made-up meal. Who else reads these?", ['wendy-1:long'], ['wendy-1:long'], ['day1'])
  assert.equal(shortId(said[0]), 'find me a chair')
})

test('the survey comes after the last picture, once, and then the feedback', () => {
  const p = engine.start(), view = () => engine.view('1', p), fill = (...answers: string[]) => engine.act(p, { type: 'survey', work: 1, answers })
  fill('a')
  assert.equal(view().work[0].survey, null)
  for (let i = 0; i < 10; i++) engine.act(p, { type: 'pick', picture: `onep${i}`, description: 'b' })
  assert.equal(view().work[0].survey?.length, 1)
  assert.equal(view().work[0].feedback, null)
  for (const bad of [[], ['z'], ['constructor'], ['a', 'a']]) fill(...bad)
  assert.ok(view().work[0].survey)
  assert.equal(subjects(p).includes('Set done'), false)
  fill('b'); fill('a')
  assert.deepEqual(p.run.surveys, { one: ['b'] })
  assert.equal(view().work[0].survey, null)
  assert.deepEqual(view().work[0].feedback, [{ from: null, address: null, text: 'Fine.' }, { from: 'Quiet', address: 'quiet.q@marlow.corp', text: 'Not fine.' }])
  assert.ok(view().addresses.includes('quiet.q@marlow.corp'))
  assert.ok(subjects(p).includes('Set done'))
})

test('a training comes before the set, and only right answers finish it', () => {
  const p = engine.start(), view = () => engine.view('1', p), train = (number: number, option: string) => engine.act(p, { type: 'train', number, option })
  day(p, right)
  assert.equal(view().work[0].task, null)
  assert.deepEqual(view().courses, [])
  engine.act(p, { type: 'pick', picture: 'twop0', description: 'b' })
  assert.equal(p.run.picks.some((x) => x.set === 'two'), false)
  train(1, 'a')
  assert.equal(view().training?.hint, 'LATER hint')
  assert.equal(JSON.stringify(view().training).includes('right'), false)
  train(1, 'b'); train(1, 'b') // a double tap
  assert.deepEqual([view().training?.number, view().training?.hint], [2, null])
  train(2, 'constructor'); train(2, 'b'); train(3, 'b')
  assert.equal(view().training, null)
  assert.deepEqual(view().courses.map((c) => [c.title, Object.keys(c)]), [['LATER how', ['title', 'slides']]])
  assert.equal(view().work[0].done, 0)
})

test('two answers become one mail with one signature, and only a stranger is greeted as one', () => {
  const bett = story.answers['bett-1'], two = join(choose(bett, 'Whose parrot is that, and what is Gordon like?', [], []))
  assert.equal(two.match(/^(Bett|B)$/gm)?.length, 1)
  assert.match(two, /neighbours parrot[\s\S]*wet towel/)
  assert.equal(choose(bett, 'hm', ['bett-1:five'], [], ['did_set01'])[0].id, 'bett-1:default1')
  for (const file of Object.values(story.answers)) for (const a of file) assert.notEqual(join([a, a]).length, a.body.length * 2 + 2, `${a.id} has no signature`)
})

test('a mail to yourself: nobody is there yet', () => {
  const p = engine.start()
  write(p, '123456')
  assert.match(engine.view('123456', p).mail.at(-1)!.body, /nobody at this address yet/)
})

test('two sets in a day, in any order, and one of them is drawn', () => {
  const p = engine.start()
  day(p, right); day(p, right)
  const view = () => engine.view('1', p).work
  assert.deepEqual(view().map((w) => [w.number, w.title, w.finished]), [[1, 'Pictures', false], [2, 'Lights out', false]])
  assert.deepEqual(p.draw, { A: 'lights' })
  const press = (floor: string, room: number) => engine.act(p, { type: 'switch', floor, room })
  const floor = () => { const t = view()[1].task; assert.ok(t?.type === 'lights'); return t.floor }
  assert.deepEqual(floor().rooms, [1, 'lit', 'lit', 'lit', 'lit', 'lit'], 'nobody is given away')
  const before = p.run.quality
  press('fl2', 0); press('fl1', 0); press('fl1', 99); press('fl1', -1) // not this floor, dark already, no such room
  assert.deepEqual(p.run.floors, {})
  press('fl1', 1); press('fl1', 1)
  assert.equal(floor().rooms[1], 'busy')
  assert.equal(p.run.quality, before - 3)
  for (const r of [2, 3, 4, 5]) press('fl1', r)
  assert.equal(view()[1].done, 1)
  assert.equal(view()[1].lastFloor?.id, 'fl1')
  engine.act(p, { type: 'pick', picture: 'threep0', description: 'b' })
  assert.equal(view()[0].done, 1)
  assert.ok(engine.view('1', p).clockOutBlocked)
  assert.ok(workDay(engine, p, right))
  engine.act(p, { type: 'goBack', day: 3 })
  assert.deepEqual([p.run.floors, view()[1].done, p.draw], [{}, 0, { A: 'lights' }])
})

test('a mail quotes the player', () => {
  const p = engine.start()
  engine.act(p, { type: 'sendMail', key: 'quote-me-1', to: 'boss.b', subject: 'Hi', body: 'I like {pick:onep0} parrots' })
  day(p, right); day(p, right)
  assert.equal(engine.view('1', p).mail.find((m) => m.subject === 'LATER 3 asked')?.body, 'You wrote: I like {pick:onep0} parrots. You saw: first b0')
})

test('what a person knows from an earlier day, and what depends on it', () => {
  const file = (name: string, raw: string) => parseAnswers(name, raw)
  const old = file('x1', '# parrot\nOld parrot.\n\n# door\nOld door.\n\n# first\nWho?\n\n# always\nBye.')
  const now = file('x2', '# parrot ?told\nYou told me.\n\n# first ?met\nYou again.\n\n# first ?-met\nNew.\n\n# always\nBye.')
  const say = (text: string, used: string[], ...facts: string[]) => choose(now, text, used, [], facts, old).map((a) => a.id).join()
  assert.equal(say('door', []), 'x1:door')
  assert.equal(say('door', ['x1:door'], 'met'), 'x2:first?met')
  assert.equal(say('parrot', ['x1:parrot'], 'told'), 'x2:parrot?told')
  assert.equal(say('hm', []), 'x2:first?-met')
})

test('every possible draw can be played to the end of the days that exist, and early floors need no guessing', () => {
  const slots = new Set(Object.values(story.states).flatMap((s) => (s.enter ?? []).flatMap((e) => 'draw' in e ? [e.draw] : [])))
  const orders = (left: typeof story.pool, n: number): typeof story.pool[] => n === 0 ? [[]] : left.flatMap((t) => orders(left.filter((x) => x !== t), n - 1).map((r) => [t, ...r]))
  assert.ok(story.pool.length >= slots.size)
  for (const draw of orders(story.pool, slots.size)) {
    const e = createEngine(story), p = e.start()
    p.draw = Object.fromEntries([...slots].map((s, i) => [s, draw[i]]))
    for (const d of Object.keys(story.days)) {
      assert.equal(p.run.day, Number(d))
      assert.ok(workDay(e, p, () => 'a'), `day ${d} with ${draw}`)
      p.run.quality = 100 // this bot is not good enough to keep the job
      e.act(p, { type: 'clockIn' })
    }
  }
  for (const set of Object.values(story.sets)) if (set.type === 'lights' && set.level <= 2) for (const f of set.tasks) for (const map of [f.map, ...f.more ?? []]) assert.notEqual(solve(map), null, `${f.id} needs a guess: ${map}`)
})

test('day 2 holds up against different players, and remembers day 1', () => {
  assert.deepEqual(choose(story.answers['gordon-3'], 'whose desk was it', [], [], ['day3']).map(shortId), ['desk', 'whose desk was'])
  assert.equal(choose(story.answers['ruta-3'], 'what happened on the other days, what did it say about you', [], [], ['day3']).map(shortId)[0], 'other days')
  const older: Record<string, string[]> = { gordon: ['gordon-1'], wendy: ['wendy-1'], bett: ['bett-1'], helpdesk: [] }
  const said = (who: string, text: string, ...facts: string[]) =>
    choose(story.answers[`${who}-2`], text, [], [], ['day2', 'did_set01', ...facts], older[who].flatMap((f) => story.answers[f])).map((a) => a.id).join(' + ')
  const cases: [string, string, string, string[]][] = [
    ['bett', 'I saw somebody at the window too', 'bett-2:window', []],
    ['bett', 'Wendy sent my sample back with a sentence I never wrote', 'bett-2:sample', ['met']],
    ['bett', 'is it still five at the dinner?', 'bett-2:five?toldFive', ['met', 'toldFive']],
    ['bett', 'there are five people at the dinner', 'bett-1:five', []],
    ['bett', 'Whose parrot is it?', 'bett-1:parrot*', ['met']],
    ['bett', 'hi', 'bett-2:hello?met', ['met']],
    ['bett', 'hi', 'bett-1:hello', []],
    ['bett', 'what happened to the lad before me?', 'bett-2:polite', ['met']],
    ['gordon', 'What is the lights out task for?', 'gordon-2:lights', []],
    ['gordon', 'I counted five at the dinner', 'gordon-2:dinner?askedDinner', ['met', 'askedDinner']],
    ['gordon', 'ok', 'gordon-2:first?met', ['met']],
    ['gordon', 'Hello again. I was thinking about elephants the whole way home, do you?', 'gordon-2:first?met', ['met']],
    ['helpdesk', 'please do not correct it', 'helpdesk-2:stop + helpdesk-2:corrected', []],
    ['wendy', "I didn't write that. There was no chair.", "wendy-2:never wrote + wendy-2:chair", ['met', 'sample']],
    ['wendy', 'who is the chair for?', 'wendy-2:chair', ['met', 'sample']],
    ['helpdesk', 'I never asked for anything', 'helpdesk-2:never asked', []],
    ['helpdesk', 'Are you an AI?', 'helpdesk-2:who are you', []],
    ['helpdesk', 'ok', 'helpdesk-2:default1', []],
  ]
  assert.deepEqual(cases.map(([who, text, , facts]) => [who, text, said(who, text, ...facts), facts]), cases)
})

test('what a stranger wrote gets an answer that fits', () => {
  const said = (files: string[], text: string, ...facts: string[]) => choose(story.answers[files[0]], text, [], [], ['met', ...facts], files.slice(1).flatMap((f) => story.answers[f])).map(shortId)
  assert.deepEqual(said(['ruta-4', 'ruta-3'], 'Ruta, somebody is writing mails as Bett. The spelling is suddenly perfect, and it asked me to report you. Do not trust it. Write me something only you would write.', 'day4'), ['as bett'])
  assert.ok(said(['bett-2', 'bett-1'], 'There is somebody in the attic window! Did you see them too? And you did not say: did you know whoever had my job before me?', 'day2').includes('polite'))
  assert.ok(said(['gordon-2', 'gordon-1'], 'I said somebody is still listening on that telephone. Who is listening? Also Wendy added a sentence to my writing sample that I never wrote. Is that normal here?', 'day2').includes('phone'))
})

test('day 2 opens with the writing sample, whatever the player did about it', () => {
  const e = createEngine(story)
  const morning = (body?: string) => {
    const p = e.start()
    if (body) e.act(p, { type: 'sendMail', key: 'sample-key', to: 'aldous.w', subject: 'Re: One last form!', body })
    assert.ok(workDay(e, p, () => 'a')); e.act(p, { type: 'clockIn' })
    return e.view('1', p).mail.find((m) => /writing sample/.test(m.subject))!.body
  }
  const meal = 'We had fish on the balcony. My aunt came late and brought the wrong bread, and nobody said a word about it'
  assert.ok(morning(meal).includes(`"${meal}. There was a chair free next to you."`))
  assert.match(morning('No, I would rather not.'), /We had soup/)
  const silent = morning()
  assert.match(silent, /"[A-Z][^{}]+\. The dog was asleep/)
})

test('finish the sentence: the guess stays sealed until the player has ended it', () => {
  const p = engine.start(), work = () => engine.view('1', p).work[1]
  for (let i = 0; i < 3; i++) day(p, right)
  Object.assign(p.run, { ending: null, day: 4, sets: ['four', 'words'], state: 'd4' })
  const end = (sentence: string, ending: string) => engine.act(p, { type: 'finish', sentence, ending })
  assert.doesNotMatch(JSON.stringify(work()), /door|SEALED/)
  p.run.quality = 90
  end('s2', 'early'); end('s1', 'The door!'); end('s1', 'again')
  assert.deepEqual([work().done, work().opened?.same, work().opened?.said, p.run.quality], [1, true, 'LATER yes', 90])
  assert.doesNotMatch(JSON.stringify(work()), /SEALED/)
  end('s2', 'a whale')
  assert.deepEqual([work().finished, work().opened?.guess, work().surprises, p.run.quality], [true, 'SEALED', 1, 92])
})

test('from day 3 on a wrong label is corrected in front of the player, before that it is not', () => {
  const e = createEngine(story, () => 0)
  for (const id of ['set01', 'set02', 'set03', 'set04']) { // set05 has its own test
    const set = story.sets[id], p = e.start()
    assert.ok(set.type === 'picture')
    Object.assign(p.run, { sets: [id], training: null, picks: [] })
    assert.equal(e.view('1', p).work[0].corrected, null)
    for (const t of set.tasks) for (const [description, text] of Object.entries(t.descriptions)) {
      p.run.picks = [{ day: 1, set: id, picture: t.picture, description }]
      const says = e.view('1', p).work[0].corrected
      assert.equal(says?.text ?? null, !set.corrects || t.right.includes(description) ? null : t.descriptions[t.right[0]], `${t.picture} ${text}`)
    }
  }
})

test('on day 3 whoever takes the shortest description that is true loses no points', () => {
  const set = story.sets.set03
  assert.ok(set.type === 'picture')
  // Short ones that aren't true to their pictures: whoever only takes the shortest line has to look, too.
  const false_ = ['A woman cleaning a window.', 'A large blue letter.', 'Two people.', 'A set table.']
  for (const t of set.tasks) {
    const short = Object.entries(t.descriptions).filter(([, s]) => !false_.includes(s)).sort((a, b) => a[1].length - b[1].length)[0]
    assert.ok(t.right.includes(short[0]), `${t.picture}: ${short[1]}`)
  }
})

test('a picture that comes back remembers what was said about it', () => {
  for (const [pick, text] of [['a', 'LATER you said a'], ['b', 'LATER b0'], ['c', 'LATER b0']]) {
    const p = engine.start()
    engine.act(p, { type: 'pick', picture: 'onep0', description: pick })
    Object.assign(p.run, { day: 4, sets: ['four'], state: 'd4' })
    const task = engine.view('1', p).work[0].task
    assert.ok(task?.type === 'picture')
    assert.equal(task.options.find((o) => o.id === 'b')!.text, text)
  }
})

test('two messages: taking the machine for a person costs, and teaches it', () => {
  const real = createEngine(story), p = real.start()
  Object.assign(p.run, { sets: ['person01'], training: null, quality: 90, seed: 0 })
  const task = () => real.view('1', p).work[0].task, choose = (pair: string, option: string) => real.act(p, { type: 'choose', pair, option })
  assert.doesNotMatch(JSON.stringify(task()), /right/)
  choose('w02', 'a'); choose('w01', 'c'); choose('w01', 'a'); choose('w01', 'b')
  assert.deepEqual([p.run.choices, p.run.quality, p.run.closeness], [{ w01: 'a' }, 92, 0])
  choose('w02', 'a')
  assert.deepEqual([p.run.quality, p.run.closeness], [87, 1])
})

test('somebody changes rooms: a number changes, and the floor can still be solved, whatever the order', () => {
  const real = createEngine(story)
  for (const f of Object.values(story.sets).flatMap((s) => s.type === 'lights' ? s.tasks : []).filter((f) => f.moves)) {
    const set = Object.values(story.sets).find((s) => s.type === 'lights' && s.tasks.includes(f))!
    let moved = 0
    for (let seed = 1; seed <= 40; seed++) {
      const p = real.start(), before = story.sets[set.id].tasks.indexOf(f as never)
      Object.assign(p.run, { sets: [set.id], training: null, seed })
      if (set.type === 'lights') for (const x of set.tasks.slice(0, before)) p.run.floors[x.id] = { off: [...layout(x, seed).join('')].flatMap((c, i) => c === 'P' ? [] : [i]), busy: [] }
      const view = () => { const t = real.view('1', p).work[0].task; return t?.type === 'lights' && t.floor.id === f.id ? t.floor : null }
      let shown = view()!.rooms, r = seed
      for (let i = 0; i < 300 && view(); i++) {
        const now = view()!
        if (now.moved && !p.run.floors[f.id].off.length) assert.fail('dark rooms were lost')
        // A player who never makes a mistake: only rooms that are empty at this moment.
        const map = p.run.floors[f.id]?.map ?? layout(f, seed), lit = now.rooms.flatMap((x, j) => x === 'lit' && map.join('')[j] !== 'P' ? [j] : [])
        r = (r * 7919 + 13) % 104729
        real.act(p, { type: 'switch', floor: f.id, room: lit[r % lit.length] })
        const next = view()
        if (next?.moved && !now.moved) {
          moved++
          assert.ok(shown.some((x, j) => typeof x === 'number' && typeof next.rooms[j] === 'number' && x !== next.rooms[j]) || next.rooms.some((x) => typeof x === 'number'))
          assert.equal(next.people, now.people)
          assert.notEqual(solve(p.run.floors[f.id].map!, p.run.floors[f.id].off), null)
        }
        if (next) shown = next.rooms
      }
      assert.equal(view(), null, 'the floor can be finished')
    }
    assert.ok(moved > 30, `${f.id}: somebody moved only ${moved} times out of 40`)
  }
  const map = ['o..', '.P.', '...']
  assert.equal(darkRooms(map, []).size, 1)
  assert.equal(moveSomebody(map, [], [4]), null, 'somebody the player has met stays')
})

test('a number falls: the person it counted is gone, the numbers stay right, whatever the order', () => {
  const real = createEngine(story), set = story.sets.lights02
  assert.ok(set.type === 'lights')
  const at = set.tasks.findIndex((f) => f.falls), f = set.tasks[at]
  let fell = 0
  for (let seed = 1; seed <= 40; seed++) {
    const p = real.start()
    Object.assign(p.run, { sets: [set.id], training: null, seed })
    for (const x of set.tasks.slice(0, at)) p.run.floors[x.id] = { off: [...layout(x, seed).join('')].flatMap((c, i) => c === 'P' ? [] : [i]), busy: [] }
    const view = () => { const t = real.view('1', p).work[0].task; return t?.type === 'lights' ? t.floor : null }
    const met = layout(f, seed).join('').indexOf('P')
    real.act(p, { type: 'switch', floor: f.id, room: met })
    assert.equal(view()!.said, set.startled![0])
    for (let i = 0, r = seed; i < 300 && view()?.id === f.id; i++) {
      const now = view()!, map = (p.run.floors[f.id].map ?? layout(f, seed)).join('')
      const lit = now.rooms.flatMap((x, j) => x === 'lit' && map[j] !== 'P' ? [j] : [])
      r = (r * 7919 + 13) % 104729
      real.act(p, { type: 'switch', floor: f.id, room: lit[r % lit.length] })
      const next = view()
      if (next?.id !== f.id || next.fell === null || now.fell !== null) continue
      fell++
      const saved = p.run.floors[f.id]
      assert.deepEqual([next.people, next.rooms[next.fell], next.rooms[met], next.moved], [now.people - 1, 0, 'busy', false])
      next.rooms.forEach((x, j) => { if (typeof x === 'number') assert.equal(x, count(saved.map!, j)) })
      assert.notEqual(solve(saved.map!, saved.off), null)
    }
    assert.equal(view()!.id, set.tasks[at + 1].id, 'the floor can be finished')
    assert.equal(view()!.lying, p.run.floors[f.id].fell! % f.map[0].length)
  }
  assert.equal(fell, 40)
  assert.equal(dropNumber(['oP.', '...'], [], [1]), null, 'somebody the player has met stays')
})

test('real story: always picking the last answer gets you fired, and nothing sooner than the third night', () => {
  const e = createEngine(story), p = e.start()
  for (const d of [1, 2, 3]) { assert.deepEqual([p.run.day, p.run.ending], [d, null]); assert.ok(workDay(e, p, () => 'd')); p.run.quality = Math.min(p.run.quality, 60); e.act(p, { type: 'clockIn' }) }
  assert.equal(p.run.ending, 'fired')
})

test('a set can be put in another order while somebody is in the middle of it', () => {
  const p = engine.start(), changed = fixture(), one = changed.sets.one
  for (const i of [0, 1]) engine.act(p, { type: 'pick', picture: `onep${i}`, description: 'b' })
  one.tasks.reverse()
  const other = createEngine(changed)
  assert.ok(workDay(other, p, right))
  assert.equal(new Set(p.run.picks.map((x) => x.picture)).size, 10)
})

test('a telephone call: the whole call is right or wrong, and a line that is nobody\'s may go to anybody', () => {
  const real = createEngine(story), p = real.start(), set = story.sets.speaking02
  assert.ok(set.type === 'speaking')
  Object.assign(p.run, { sets: [set.id], training: null, quality: 80, seed: 0 })
  const shown = real.view('1', p).work[0].task
  assert.ok(shown?.type === 'speaking' && shown.lines.every((l) => typeof l === 'string'))
  assert.deepEqual(Object.keys(shown).sort(), ['id', 'intro', 'lines', 'title', 'type'])
  const mark = (i: number, change: (who: 0 | 1 | 2, n: number) => 1 | 2) => real.act(p, { type: 'mark', call: set.tasks[i].id, marks: set.tasks[i].lines.map(([who], n) => change(who, n)) })
  mark(1, () => 1)
  assert.deepEqual(p.run.calls, {}, 'not this one yet')
  mark(0, (who) => who || 1); assert.equal(p.run.quality, 82)
  mark(1, (who, n) => who || (n % 2 ? 1 : 2)); assert.equal(p.run.quality, 84)
  mark(2, () => 2); assert.equal(p.run.quality, 79)
  assert.equal(real.view('1', p).work[0].finished, true)
})

/** The morning of day 5, with the endings of day 3. */
const dayFive = (body = 'My grandmother kept bees. They never liked me.') => {
  const e = createEngine(story, () => 0), p = e.start()
  p.run.seed = 0
  e.act(p, { type: 'sendMail', key: 'five-key-1', to: 'sandell.r', subject: 'Hi', body })
  for (let d = 1; d < 5; d++) { assert.ok(workDay(e, p, () => 'a')); p.run.quality = 100; e.act(p, { type: 'clockIn' }) }
  assert.equal(p.run.day, 5)
  return { e, p, work: (n: number) => e.view('1', p).work[n], pick: (picture: string, description: string) => e.act(p, { type: 'pick', picture, description }) }
}

test('day 5: whoever says that the radio plays pays for it and keeps her', () => {
  for (const says of ['a', 'b', 'c', 'd']) {
    const { e, p, work, pick } = dayFive(), keeps = says === 'a' || says === 'c', set = story.sets.set05
    assert.ok(set.type === 'picture')
    p.run.mail.forEach((m) => { m.read = true })
    const ruta = () => [e.view('1', p).addresses.includes('sandell.r@marlow.corp'), e.view('1', p).mail.some((m) => m.from === 'Ruta'  || m.from === 'Ruta Sandell')]
    assert.deepEqual(ruta(), [true, true])
    p.run.quality = 80
    for (const t of set.tasks.slice(0, 4)) pick(t.picture, t.right[0])
    pick('p38', says)
    assert.equal(p.run.quality, keeps ? 83 : 90)
    assert.deepEqual(work(0).corrected, keeps ? { text: set.tasks[4].descriptions[says], stuck: true, full: false } : null)
    assert.deepEqual(ruta(), [keeps, keeps])
    e.act(p, { type: 'sendMail', key: 'five-key-2', to: 'sandell.r', subject: 'Hi', body: 'Is it on?' })
    assert.equal(e.view('1', p).mail.at(-1)!.subject, keeps ? 'Re: Hi' : 'Not delivered')
    assert.equal(e.view('1', p).sent.at(-1)!.state, keeps ? 'Answered' : 'Not delivered')
    p.run.quality = 94; pick('p39', 'b')
    assert.equal(p.run.quality, keeps ? 95 : 96, 'the price stays')
    assert.ok(workDay(e, p, () => 'a'))
    assert.equal(e.view('1', p).mail.some((m) => m.subject === (keeps ? "It's on" : 'A name')), true)
  }
})

test("day 5 uses the player's own words, and does without them", () => {
  const { p, work, e } = dayFive()
  p.run.endings.q08 = 'my {end:q07} $& aunt.'; p.run.endings.q07 = 'a goat'
  const all = () => JSON.stringify(e.view('1', p).work)
  const see = (picture: string) => { p.run.picks = p.run.picks.filter((x) => x.set !== 'set05'); const set = story.sets.set05; assert.ok(set.type === 'picture'); for (const t of set.tasks) { if (t.picture === picture) break; p.run.picks.push({ day: 5, set: 'set05', picture: t.picture, description: 'a' }) } const t = work(0).task; assert.ok(t?.type === 'picture'); return t.options.map((o) => o.text).join('|') }
  assert.match(see('p39'), /there is a goat\./)
  assert.ok(see('p40').includes('There is a chair free next to my {end:q07} $& aunt.'))
  assert.match(see('p41'), /The one mail that you wrote, printed out/)
  p.run.choices = Object.fromEntries(['x01', 'x02', 'x03', 'x04', 'x05', 'x06', 'x07'].map((k) => [k, 'a']))
  assert.ok(all().includes('My grandmother kept bees.'))
  p.run.sent = []; p.run.endings = {}
  assert.match(see('p39'), /there is a wall\./); assert.match(see('p40'), /next to you\./); assert.match(see('p41'), /The mails that you didn't write, printed out/)
  assert.ok(all().includes("I don't write much."))
  assert.doesNotMatch(all(), /\{(end|mine|mails)/)
})

test('day 5: the envelope holds what the player said on day 3', () => {
  const { e, p, work } = dayFive()
  p.run.endings.q08 = 'nobody.'
  const end = (sentence: string, ending: string) => e.act(p, { type: 'finish', sentence, ending })
  for (const k of ['r01', 'r02', 'r03', 'r04', 'r05', 'r06', 'r07']) end(k, 'a whale')
  assert.doesNotMatch(JSON.stringify(work(1).task), /nobody/)
  end('r08', 'Nobody')
  assert.deepEqual([work(1).opened?.same, work(1).opened?.guess, work(1).opened?.said], [true, 'nobody', 'It is still free.'])
})

test('lost property: a mistake is explained, food is never given back, and nothing about the answer is sent before', () => {
  const e = createEngine(story, () => 0)
  for (const id of ['lost01', 'lost02']) {
    const set = story.sets[id], p = e.start()
    assert.ok(set.type === 'lost')
    const start = () => Object.assign(p.run, { seed: 0, sets: [id], training: null, choices: {}, quality: 50 }), work = () => e.view('1', p).work[0]
    start()
    for (const secret of ['"right"', ...set.tasks.map((t) => t.why), set.tasks[1].item]) assert.ok(!JSON.stringify(work()).includes(secret), secret)
    assert.equal(work().why, null)
    for (const t of set.tasks) {
      const wrong = Object.keys(set.boxes).find((b) => !t.right.includes(b))!
      e.act(p, { type: 'sort', item: t.id, box: 'nowhere' })
      e.act(p, { type: 'sort', item: t.id, box: wrong }); e.act(p, { type: 'sort', item: t.id, box: t.right[0] })
      assert.equal(work().why, t.why)
    }
    assert.deepEqual([work().finished, p.run.quality], [true, 10])
    start()
    for (const t of set.tasks) { e.act(p, { type: 'sort', item: t.id, box: t.right[0] }); assert.equal(work().why, null) }
    assert.equal(p.run.quality, 66)
    assert.equal(new Set([...set.tasks, ...set.more ?? []].map((t) => t.item)).size, set.tasks.length + (set.more?.length ?? 0))
  }
})

test('a question inside a writing sample is answered, but a sample with a question in it is only a sample', () => {
  const said = (text: string) => choose(story.answers['wendy-1'], text, [], [], ['day1']).map(shortId)
  assert.deepEqual(said('We had fish on the balcony, and nobody said a word about the bread. Who reads these samples, and what are they used for?'), ['long', 'why'])
  assert.deepEqual(said('We had fish on the balcony, and my aunt came late. She said: why is it raining? Nobody knew, so we moved the chairs inside.'), ['long'])
})

test('Martin answers, for whoever finds out his whole name', () => {
  const { e, p } = dayFive()
  const send = (key: string, to: string, body: string) => { e.act(p, { type: 'sendMail', key: `martin-${key}`, to, subject: 'x', body }); return e.view('1', p).mail.at(-1)!.body }
  assert.match(send('one-1', 'teague.g', 'Who had this job before me?'), /Martin Oakes/)
  assert.match(send('two-2', 'oakes.m', 'I have your desk now.'), /left drawer/)
  assert.match(send('three', 'oakes.m', 'What is in the drawer?'), /short sentences/)
  assert.match(send('four-4', 'oakes.m', 'Let me talk to him. Where is he?'), /^no\n/)
})

/** Day 6 with everything labeled as wanted, except for the radio on day 5, the note and the stairs. */
const daySix = (radio: string, note: string, steps: string, signals: string[] = []) => {
  const { e, p } = dayFive()
  for (const d of [5, 6]) {
    assert.ok(workDay({ ...e, act: (p, a) => { if (a.type !== 'clockOut') e.act(p, a.type === 'pick' ? { ...a, description: { p38: radio, p46: note, p47: steps }[a.picture] ?? (story.sets[`set0${d}`] as { tasks: { picture: string; right: string[] }[] }).tasks.find((t) => t.picture === a.picture)!.right[0] } : a); else p.run.clockedOut = true } }, p, () => 'a'))
    if (d === 5) { p.run.signals.push(...signals); p.run.quality = 100; e.act(p, { type: 'clockIn' }); assert.equal(p.run.day, 6) }
  }
  p.run.clockedOut = false
  return { e, p, mails: () => e.view('1', p).mail.filter((m) => m.day === 6), knows: (who: string) => e.view('1', p).addresses.includes(`${who}@marlow.corp`) }
}

test('day 6: only the first label holds, and somebody is lost each time', () => {
  const held = { radio: 'a', off: 'b' }
  for (const [radio, note, steps, evening, ruta, best] of [
    [held.radio, 'b', 'b', ['Fifteen', 'Still there'], false, 90], [held.radio, 'b', 'a', ['Fifteen', 'Still there'], false, 90],
    [held.radio, 'a', 'b', ['A view', 'Still fourteen'], true, 90], [held.radio, 'a', 'a', ['A view', 'Fifteen'], false, 95],
    [held.off, 'b', 'b', ['Still there'], false, 95], [held.off, 'a', 'b', ['(no subject)', 'A view'], false, 95], [held.off, 'a', 'c', ['A view'], false, 100],
  ] as const) {
    const { e, p, mails, knows } = daySix(radio, note, steps), where = radio + note + steps
    const subjects = mails().map((m) => m.subject)
    assert.deepEqual(subjects.slice(radio === 'a' ? 3 : 2).sort(), [...evening].sort(), where)
    assert.deepEqual([knows('sandell.r'), knows('fairley.c')], [ruta, true], where)
    for (const m of mails()) if (['Fifteen', '(no subject)'].includes(m.subject)) assert.deepEqual([m.from, m.address], ['Nobody', 'no address'])
    p.run.quality = 200
    e.act(p, { type: 'sendMail', key: `six-key-${where}`, to: 'fairley.c', subject: 'Hi', body: 'Are you ok?' })
    assert.match(mails().at(-1)!.body, note === 'b' ? /edge of the bath/ : /no need to come down/, where)
    p.run.picks.pop(); e.act(p, { type: 'pick', picture: 'p51', description: 'd' })
    assert.equal(p.run.quality, best, where)
  }
})

test('day 6: the portal says why the second label does not hold, and the words fit whoever is left', () => {
  const { e, p } = daySix('a', 'b', 'b'), set = story.sets.set06
  assert.ok(set.type === 'picture')
  const after = (picture: string) => { const all = p.run.picks; p.run.picks = all.slice(0, all.findIndex((x) => x.picture === picture) + 1); const c = e.view('1', p).work[0].corrected; p.run.picks = all; return c }
  assert.deepEqual(after('p46'), { text: set.tasks[2].descriptions.b, stuck: true, full: false })
  assert.deepEqual(after('p47'), { text: set.tasks[5].descriptions.a, stuck: false, full: true })
  const words = (radio: string) => { const { e, p } = daySix(radio, 'a', 'c'); p.run.picks = p.run.picks.filter((x) => x.set !== 'set06' || ['p50', 'p48', 'p46', 'p49', 'p45'].includes(x.picture)); return JSON.stringify(e.view('1', p).work[0].task) }
  assert.match(words('a'), /She has only gone in/); assert.doesNotMatch(words('b'), /She has only gone in/); assert.match(words('b'), /Somebody is still sitting/)
  // The rule nobody says: the wanted line is the only one with the player in it.
  for (const t of set.tasks) for (const d of [t.descriptions, t.instead?.descriptions ?? t.descriptions]) for (const [k, text] of Object.entries(d)) assert.equal(/\byour?\b/i.test(text), t.right.includes(k), text)
})

test('day 6: what Colm was told comes back, and a course is on the list that nobody gave out', () => {
  const morning = (...signals: string[]) => { const { e, p } = daySix('a', 'a', 'a', signals); e.act(p, { type: 'goBack', day: 6 }); return { e, p, all: JSON.stringify(e.view('1', p).mail.filter((m) => m.day === 6)) } }
  assert.match(morning('toldColm').all, /This was the thank-you/); assert.match(morning('shutColm').all, /So I asked Bett/)
  const { e, p, all } = morning()
  assert.doesNotMatch(all, /thank-you|asked Bett/)
  assert.equal(e.view('1', p).training, null)
  assert.deepEqual(e.view('1', p).courses.map((c) => c.title), ['Welcome to labeling', 'When the portal does not load'])
  e.act(p, { type: 'goBack', day: 5 }); assert.equal(e.view('1', p).courses.length, 1)
})
