// The real story from day 5 on, and the tasks that belong to it.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { choose, shortId } from '../server/answers.ts'
import { createEngine } from '../server/engine.ts'
import { prompts } from '../server/ai.ts'
import { story } from '../server/story.ts'
import { isWord } from '../server/terminal.ts'
import { workDay } from './bot.ts'

/** The morning of day 5, with the endings of day 3. */
const dayFive = (body = 'My grandmother kept bees. They never liked me.') => {
  const e = createEngine(story, () => 0), p = e.start()
  p.run.seed = 0
  e.act(p, { type: 'sendMail', key: 'five-key-1', to: 'sandell.r', subject: 'Hi', body })
  for (let d = 1; d < 5; d++) { assert.ok(workDay(e, p, () => 'a')); p.run.quality = 100; e.act(p, { type: 'clockIn' }) }
  assert.equal(p.run.day, 5)
  return { e, p, work: (n: number) => e.view('1', p).work[n], pick: (picture: string, description: string) => e.act(p, { type: 'pick', picture, description }) }
}

test('day 4: Ruta does not introduce herself to somebody who has written to her', () => {
  const evening = (writes: boolean) => {
    const e = createEngine(story, () => 0), p = e.start()
    if (writes) e.act(p, { type: 'sendMail', key: 'four-key-1', to: 'sandell.r', subject: 'Hi', body: 'My grandmother kept bees.' })
    for (let d = 1; d < 5; d++) { if (d > 1) e.act(p, { type: 'clockIn' }); p.run.quality = 100; assert.ok(workDay(e, p, () => 'a')) }
    return e.view('1', p).mail.find((m) => m.subject === 'Did Bett write to you?')!.body
  }
  assert.match(evening(false), /^I'm Ruta/); assert.match(evening(true), /^It's me again/)
})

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

test('a long first mail to Wendy that is about no meal is not a writing sample', () => {
  const said = (text: string) => choose(story.answers['wendy-1'], text, [], [], ['day1']).map(shortId)
  for (const text of [
    'Hello! I started today and wanted to introduce myself. My cat walked over the keyboard twice while I wrote this. Do you have pets?',
    'Hello Wendy, I am new here and I wanted to say that everything works so far and that I like the portal very much.',
    'What is this form for, and why do you need to know about a meal? Who reads these samples, and what are they used for?',
    "I'd rather not write about that. It's private, and I really don't see why a company needs to know such things about me.",
  ]) assert.ok(!said(text).includes('long'), text)
  assert.deepEqual(said("I'd rather not write about that. It's private, and I really don't see why a company needs to know such things about me."), ['no?day1', 'why'])
  for (const text of ['We sat outside until it got dark, and my sister ate everything that the rest of us had left over. It was a warm evening.', 'It was my birthday. There was a cake from the shop, and my father sang too early, and then again at the right time.']) assert.deepEqual(said(text), ['long'], text)
})

test('giving Colm a name and asking why is not a refusal, and a name given later ends one', () => {
  const said = (text: string) => choose(story.answers['colm-5'], text, [], [], ['day5']).flatMap((a) => a.signals)
  assert.deepEqual(said('I write with Ruta. Why do you want to know, and where do the names go?'), ['toldColm'])
  assert.deepEqual(said("I'm not telling you. Why do you ask?"), ['shutColm'])
  assert.deepEqual(said('Why do you want to know?'), [])
  assert.ok(!daySix('a', 'b', 'b', ['shutColm', 'toldColm']).mails().some((m) => /So I asked Bett/.test(m.body)))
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
  for (const t of set.tasks) for (const d of [t.descriptions, ...(t.instead ?? []).map((x) => x.descriptions)]) for (const [k, text] of Object.entries(d)) assert.equal(/\byour?\b/i.test(text), t.right.includes(k), text)
})

test('day 6: Colm is himself until his own mail has come', () => {
  const { e, p } = daySix('a', 'a', 'b'), write = (key: string) => { e.act(p, { type: 'sendMail', key: `colm-key-${key}`, to: 'fairley.c', subject: 'Hi', body: 'What is the view like upstairs?' }); return e.view('1', p).mail.at(-1)!.body }
  const survey = p.run.surveys.set06; delete p.run.surveys.set06
  assert.match(write('one'), /you can see the sea/)
  p.run.surveys.set06 = survey
  assert.match(write('two'), /a desk with one drawer open/)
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

test('levels 3 and 4 of the drawn tasks are ready for whatever was drawn, and no earlier day reaches them', () => {
  for (const type of story.pool) assert.deepEqual(Object.values(story.sets).filter((s) => s.type === type).map((s) => s.level).sort(), [1, 2, 3, 4], type)
  for (const s of Object.values(story.states)) for (const x of s.enter ?? []) if ('draw' in x) assert.ok(x.level < (s.day < 7 ? 3 : s.day < 9 ? 4 : 5))
  const e = createEngine(story), p = e.start()
  Object.assign(p.run, { sets: ['lost03'], training: null, seed: 0, choices: Object.fromEntries(['n01', 'n02', 'n03', 'n04', 'n05', 'n06'].map((k) => [k, 'keep'])) })
  const task = e.view('1', p).work[0].task
  assert.ok(task?.type === 'lost'); assert.equal(task.item, "The mails that you didn't write, tied up with string.")
})

test('finish the sentence, level 3: whoever always says the same thing is guessed, whoever thinks of something new is not', () => {
  const { e, p } = dayFive(), play = (say: (i: number) => string) => {
    p.run.sets = ['sentence03']; p.run.endings = { q01: 'soup.', q08: 'my aunt' }
    const guesses: string[] = []
    for (let i = 1; i <= 8; i++) { e.act(p, { type: 'finish', sentence: `t0${i}`, ending: say(i) }); guesses.push(e.view('1', p).work[0].opened!.guess) }
    return { guesses, surprises: e.view('1', p).work[0].surprises }
  }
  assert.deepEqual(play(() => 'a whale').surprises, 3, 'twice, until it knows, and the chair')
  assert.deepEqual(play((i) => `word ${i}`), { guesses: ['chair', 'on', "I'm fine", 'nobody', 'lock the door', 'my mother', 'a word', 'my aunt'], surprises: 8 })
  for (const g of play((i) => i < 5 ? 'A whale!' : 'x' + i).guesses) assert.doesNotMatch(g, /[{}]/)
})

test('the portal does not load: one word opens the machine, anything else only waits, and reloading is always possible', () => {
  const { e, p } = daySix('a', 'a', 'a'), type = (line: string) => { e.act(p, { type: 'type', line }); return e.view('1', p).screen }
  assert.equal(type('open'), null, 'not while the portal is there')
  p.run.screen = { open: false, lines: [] }
  for (const x of ['hello', 'close']) assert.deepEqual(type(x), { open: false, lines: [] })
  assert.match(type('open the door')!.lines[0], /in Training/, 'a hint after three wrong words'); assert.equal(type('reopen')!.open, false)
  e.act(p, { type: 'reload' }); assert.equal(e.view('1', p).screen, null)
  p.run.screen = { open: false, lines: [] }
  assert.equal(type(' Open.')!.lines[0], 'bureau'); assert.ok(p.run.signals.includes('opened'))
  const list = type('list')!.lines.join('|')
  for (const name of ['Oakes M', 'Pike D', 'Kowal B', 'Sandell R', 'Fairley C']) assert.ok(list.includes(name), name)
  assert.match(list, /YOU\.+ 1, not written yet/); assert.doesNotMatch(list, /Teague|Lund|undefined/)
  for (const x of ['rm -rf /', 'read kowal', 'constructor', '', '%$', 'x'.repeat(40), 'count']) assert.ok(type(x)!.lines.length <= 40)
  assert.equal(type('close'), null)
  assert.equal(JSON.parse(JSON.stringify(p)).run.screen, undefined)
  const kept = daySix('a', 'a', 'b'); kept.p.run.screen = { open: true, lines: [] }; kept.e.act(kept.p, { type: 'type', line: 'list' })
  assert.doesNotMatch(kept.e.view('1', kept.p).screen!.lines.join(), /Sandell/)
})

/** Day 7 after its pictures, with the note, the stairs, the kettle and the door labeled like this. */
const daySeven = (note: string, steps: string, kettle: string, door: string, radio = 'a') => {
  const { e, p } = daySix(radio, note, steps)
  p.run.clockedOut = true; e.act(p, { type: 'clockIn' })
  assert.equal(p.run.day, 7)
  const morning = e.view('1', p).mail.filter((m) => m.day === 7), set = story.sets.set07
  assert.ok(set.type === 'picture')
  const doors: string[] = []
  for (const t of set.tasks) {
    const now = e.view('1', p).work[0].task
    if (t.picture === 'p56' && now?.type === 'picture') doors.push(...now.options.map((o) => o.text))
    e.act(p, { type: 'pick', picture: t.picture, description: { p55: kettle, p56: door }[t.picture] ?? t.right[0] })
  }
  e.act(p, { type: 'survey', work: 1, answers: ['a', 'a', 'a'] })
  return { e, p, morning, doors, mails: () => e.view('1', p).mail.filter((m) => m.day === 7).map((m) => m.subject) }
}

test('day 7: no mail in the morning, and one of two can be kept', () => {
  for (const [note, steps, kettle, door, mails, line] of [
    ['b', 'a', 'b', 'b', ['The list', 'Tea', 'A view'], /His good shoes/], ['b', 'a', 'a', 'b', ['The list', 'Good evening!', 'Somebody knocked'], /His good shoes/],
    ['a', 'b', 'b', 'a', ['I went inside', 'Tea', "at my sister's"], /She put it on herself/], ['a', 'b', 'a', 'b', ['I went inside', 'Good evening!', 'Somebody knocked'], /She put it on herself/],
    ['a', 'a', 'b', 'a', ['There is no mail for you', 'Tea'], /Somebody did that/], ['a', 'a', 'a', 'b', ['There is no mail for you', 'Good evening!'], /Somebody did that/],
  ] as const) {
    const d = daySeven(note, steps, kettle, door), where = note + steps + kettle + door
    assert.deepEqual(d.morning, [], where)
    assert.deepEqual(d.mails(), mails, where)
    assert.match(d.doors.join('|'), line)
    assert.deepEqual(d.e.view('1', d.p).screen, { open: false, lines: [] })
    d.e.act(d.p, { type: 'reload' })
    d.e.act(d.p, { type: 'sendMail', key: `gordon-${where}`, to: 'teague.g', subject: 'Hi', body: 'Are you Gordon? What happened to the mugs?' })
    assert.equal(/finally arrived|only stains/.test(d.e.view('1', d.p).mail.at(-1)!.body), kettle === 'a', where)
    for (const [who, there] of [['sandell.r', steps === 'b' && door === 'b'], ['fairley.c', true]] as const) assert.equal(d.e.view('1', d.p).addresses.includes(`${who}@marlow.corp`), there, where + who)
    assert.equal(d.e.view('1', d.p).courses.length, 2)
    assert.ok(workDay(d.e, d.p, () => 'a'), where)
  }
})

test('day 7: the wanted line is the only one that says "we", and two of three tasks are enough', () => {
  const set = story.sets.set07
  assert.ok(set.type === 'picture')
  for (const t of set.tasks) for (const d of [t.descriptions, ...(t.instead ?? []).map((x) => x.descriptions)]) for (const [k, text] of Object.entries(d)) assert.equal(/\bwe\b/i.test(text), t.right.includes(k), text)
  const { e, p } = daySeven('b', 'a', 'b', 'a')
  e.act(p, { type: 'reload' })
  for (const m of p.run.mail) m.read = true
  assert.match(e.view('1', p).clockOutBlocked!, /Two of your three/)
  for (let i = 1; i <= 8; i++) { const t = e.view('1', p).work[1].task; assert.ok(t?.type === 'sentence'); e.act(p, { type: 'finish', sentence: t.id, ending: `x${i}` }) }
  assert.equal(e.view('1', p).clockOutBlocked, null)
})

test('day 7: Records and the servers answer the right question, and the story remembers that it was asked', () => {
  const { e, p } = daySeven('b', 'a', 'b', 'a'), ask = (key: string, to: string, body: string) => { e.act(p, { type: 'sendMail', key: `ask-key-${key}`, to, subject: 'x', body }); return e.view('1', p).mail.at(-1)!.body }
  e.act(p, { type: 'reload' })
  assert.match(ask('1', 'lund.p', 'Tell me everything!'), /one question at a time/)
  assert.deepEqual(p.run.signals.filter((s) => s.startsWith('asked')), [])
  assert.match(ask('2', 'lund.p', 'Where is the first letter?'), /shelf 14/)
  assert.match(ask('3', 'pike.d', 'What would you have asked?'), /where the backup goes/)
  assert.match(ask('4', 'pike.d', 'Where does the backup go?'), /next post/)
  for (const s of ['askedLetter', 'askedBackup']) assert.ok(p.run.signals.includes(s), s)
})

test('whoever writes so much that MARLOW knows them is told so twice before it is too late', () => {
  const { e, p } = daySix('a', 'a', 'a'), line = () => e.view('1', p).helper.line?.id, limit = story.rules.promotedAt
  p.run.heard = story.helper.lines.filter((l) => l.day).map((l) => l.id)
  for (const [closeness, id] of [[limit * .5, false], [limit * .55, 'known1'], [limit * .8, 'known2']] as const) { p.run.closeness = closeness; assert.equal(line()?.startsWith('known') ? line() : false, id) }
})

test('finish the sentence, level 3: something said twice a week ago is not guessed forever', () => {
  const { e, p } = dayFive()
  Object.assign(p.run, { sets: ['sentence03'], endings: { q01: 'the window', r01: 'the window' } })
  const guesses = [1, 2, 3].map((i) => { e.act(p, { type: 'finish', sentence: `t0${i}`, ending: `new ${i}` }); return e.view('1', p).work[0].opened!.guess })
  assert.deepEqual(guesses, ['the window', 'on', "I'm fine"])
})

/** Day 8 in the morning. `pick` chooses the next line by what it has written down. */
const dayEight = (note: string, steps: string, kettle: string, door: string, signals: string[] = []) => {
  const { e, p } = daySeven(note, steps, kettle, door)
  p.run.signals.push(...signals); p.run.quality = 90; delete p.run.screen
  p.run.clockedOut = true; e.act(p, { type: 'clockIn' })
  assert.equal(p.run.day, 8)
  const work = () => e.view('1', p).work[0], subjects = () => e.view('1', p).mail.filter((m) => m.day === 8).map((m) => m.subject)
  const pictures = (choose: (i: number) => string) => { for (let i = 0; i < 8; i++) { const t = work().task; assert.ok(t?.type === 'picture'); e.act(p, { type: 'pick', picture: t.picture, description: choose(i) }) } return work().guessed! }
  const pairs = (last: string) => { for (let i = 0; i < 8; i++) { const t = e.view('1', p).work[1].task; assert.ok(t?.type === 'person'); e.act(p, { type: 'choose', pair: t.id, option: t.id === 'y08' ? last : 'a' }) } }
  return { e, p, work, subjects, pictures, pairs }
}

test('day 8: whoever stays the same is known, whoever changes is not, and it says what it thinks of them', () => {
  const set = story.sets.set08
  assert.ok(set.type === 'picture' && set.guesses)
  for (const k of ['a', 'b', 'c', 'd']) {
    const d = dayEight('b', 'a', 'b', 'a'), end = d.pictures(() => k)
    assert.ok(end.known >= 6 && end.same, `${k}: ${end.known}`); assert.equal(end.why, set.guesses[k])
    assert.ok(d.p.run.quality >= 80); assert.equal(d.work().corrected?.text ?? null, null)
  }
  const d = dayEight('b', 'a', 'b', 'a'), end = d.pictures((i) => 'ab'[i % 2])
  assert.ok(end.known <= 1, `${end.known}`); assert.ok(d.p.run.quality < 65); assert.equal(end.same, false)
  // What it had written down does not change afterwards.
  const before = JSON.stringify(d.work().guessed); d.e.act(d.p, { type: 'survey', work: 1, answers: ['a', 'a', 'a'] }); assert.equal(JSON.stringify(d.work().guessed), before)
  // The first guess comes from the days before: this player held a radio, a note and a kettle.
  const first = dayEight('b', 'a', 'b', 'a'); first.e.act(first.p, { type: 'pick', picture: 'p61', description: 'a' }); assert.equal(first.work().guessed!.why, set.guesses.c)
})

test('day 8: the mail fits whoever is left, and what was asked for on day 7 has come', () => {
  for (const [note, steps, kettle, door, morning, noon] of [
    ['b', 'a', 'b', 'a', 'None of them fit', 'What I thought about over the second half of the cup'], ['b', 'a', 'a', 'b', 'A special day!', 'A new list'],
    ['a', 'b', 'a', 'b', 'A special day!', 'If nobody takes it'], ['a', 'a', 'a', 'b', 'A special day!', 'There is nobody else'], ['b', 'a', 'a', 'a', 'A special day!', 'There is nobody else'],
  ] as const) {
    const d = dayEight(note, steps, kettle, door), where = note + steps + kettle + door
    assert.deepEqual(d.subjects(), [morning], where)
    d.pictures(() => 'a'); d.e.act(d.p, { type: 'survey', work: 1, answers: ['a', 'a', 'a'] })
    assert.deepEqual(d.subjects(), [morning, noon], where)
    d.pairs(note)
    assert.equal(d.subjects().at(-1), note === 'b' ? 'Thank you for finding her' : 'you picked the other one', where)
    assert.deepEqual(d.e.view('1', d.p).screen, { open: false, lines: [] }, 'the white page comes back for whoever did not know the word')
    assert.ok(workDay(d.e, d.p, () => 'a'), where)
    assert.ok(!d.e.view('1', d.p).addresses.some((a) => !a.includes('@')))
  }
  const d = dayEight('b', 'a', 'b', 'a', ['askedLetter', 'askedBackup', 'askedHow', 'opened'])
  assert.deepEqual(d.subjects(), ['Box 1, shelf 14', 'Out of office: the key', 'You asked how we are', 'None of them fit'])
  d.pictures(() => 'a'); d.e.act(d.p, { type: 'survey', work: 1, answers: ['a', 'a', 'a'] }); d.pairs('a')
  assert.equal(d.e.view('1', d.p).screen, null)
})

test('day 8: Bett says yes, and the others hear about it', () => {
  const d = dayEight('b', 'a', 'b', 'a', ['askedHow']); let n = 0
  const ask = (to: string, body: string) => { d.e.act(d.p, { type: 'sendMail', key: `eight-key-${n++}`, to, subject: 'x', body }); return d.e.view('1', d.p).mail.at(-1)!.body }
  assert.match(ask('teague.g', 'What about Bett?'), /straight out/)
  assert.match(ask('kowal.b', 'Would you leave a set lying there with us?'), /I would leave it there, if you do/); assert.ok(d.p.run.signals.includes('bettIn'))
  assert.match(ask('teague.g', 'I asked her, and Bett said yes'), /Three, then/)
  assert.match(ask('letters', 'I really wanted to know. I am waiting.'), /there is nobody in it/); assert.ok(d.p.run.signals.includes('waitedRest'))
})

test('day 9: whoever reads where the answer goes can pick that address', () => {
  const { e, p } = dayNine('b', 'a', 'b', 'a', ['askedLetter'])
  const mail = e.view('1', p).mail.find((m) => m.subject === 'The box is open')!
  assert.ok(!e.view('1', p).addresses.includes('box1@marlow.corp'))
  e.act(p, { type: 'readMail', id: mail.id })
  assert.ok(e.view('1', p).addresses.includes('box1@marlow.corp'))
})

test('day 9: what the last test player got stuck on', () => {
  // Letters said "tomorrow" on day 8, too, and has to keep that.
  const d = dayNine('b', 'a', 'b', 'a', ['askedHow'])
  assert.equal(d.e.view('1', d.p).mail.filter((m) => m.subject === 'You asked how we are').length, 1)
  d.p.run.mail = d.p.run.mail.filter((m) => !('text' in m && m.text === 'howweare')); d.p.run.day = 8; d.p.run.clockedOut = true; d.p.run.quality = 90
  d.e.act(d.p, { type: 'clockIn' })
  assert.ok(d.subjects().includes('You asked how we are'))
  assert.match(d.send('teague.g', 'What does he say when the toaster is on?'), /something you sit on/)
  const list = () => { d.p.run.screen = { open: true, lines: [] }; d.e.act(d.p, { type: 'type', line: 'list' }); return d.e.view('1', d.p).screen!.lines.at(-1)! }
  assert.match(list(), /not written yet/)
  d.p.run.signals.push('answeredLetter')
  assert.match(list(), /not opened yet/)
})

/** Day 9 in the evening light. `signals` are what was asked for before. */
const dayNine = (note: string, steps: string, kettle: string, door: string, signals: string[] = [], last = 'a') => {
  const d = dayEight(note, steps, kettle, door, signals), { e, p } = d
  d.pictures((i) => 'abcd'[i % 4]); e.act(p, { type: 'survey', work: 1, answers: ['a', 'a', 'a'] }); d.pairs(last)
  p.run.quality = 90; delete p.run.screen; p.run.clockedOut = true; e.act(p, { type: 'clockIn' })
  assert.equal(p.run.day, 9)
  let n = 0
  return { e, p, work: () => e.view('1', p).work[0], subjects: () => e.view('1', p).mail.filter((m) => m.day === 9).map((m) => m.subject),
    send: (to: string, body: string) => { e.act(p, { type: 'sendMail', key: `nine-key-${n++}`, to, subject: 'x', body }); return e.view('1', p).mail.filter((m) => m.answers).at(-1)!.body } }
}

test('day 9: it shows the old lines again, and wants what the player said then', () => {
  const { e, p, work } = dayNine('b', 'a', 'b', 'a'), set = story.sets.set09
  assert.ok(set.type === 'picture'); p.run.quality = 50
  for (const [i, t] of set.tasks.entries()) {
    const said = p.run.picks.find((x) => x.picture === t.from)!.description, now = work().task
    assert.ok(now?.type === 'picture' && now.picture === t.picture)
    const pick = i === 3 ? (said === 'a' ? 'b' : 'a') : said, text = now.options.find((o) => o.id === said)!.text
    e.act(p, { type: 'pick', picture: t.picture, description: pick })
    assert.deepEqual(work().corrected, i === 3 ? { text, stuck: false, full: false } : null, t.picture)
  }
  assert.equal(p.run.quality, 50 + 7 * 2 - 5)
})

test('day 9: everybody gets the mail that fits, also with things that were only asked for on day 8', () => {
  for (const [note, steps, kettle, door, last, subject] of [['b', 'a', 'b', 'a', 'a', 'Tomorrow'], ['b', 'a', 'a', 'b', 'b', 'You are invited'], ['a', 'b', 'a', 'b', 'b', 'Tomorrow, then'], ['a', 'a', 'a', 'a', 'a', 'I read the calendar']] as const) {
    const d = dayNine(note, steps, kettle, door, [], last)
    assert.deepEqual(d.subjects(), ['It is late', ...last === 'a' ? ['from the inside'] : [], subject])
    assert.ok(workDay(d.e, d.p, () => 'a'), subject); assert.ok(d.subjects().includes('Has somebody forgotten to ask me')); assert.equal(d.subjects().at(-1), 'What you will do tomorrow')
  }
  assert.deepEqual(dayNine('b', 'a', 'b', 'a', ['askedLetter', 'askedBackup', 'bettIn'], 'b').subjects(), ['It is late', 'The box is open', 'Tomorrow'], 'nothing comes twice')
  const late = dayEight('b', 'a', 'b', 'a'); late.pictures(() => 'a'); late.e.act(late.p, { type: 'survey', work: 1, answers: ['a', 'a', 'a'] }); late.pairs('b'); late.p.run.signals.push('askedLetter', 'askedBackup')
  late.p.run.quality = 90; delete late.p.run.screen; late.p.run.clockedOut = true; late.e.act(late.p, { type: 'clockIn' })
  assert.deepEqual(late.e.view('1', late.p).mail.filter((m) => m.day === 9).map((m) => m.subject), ['It is late', 'Box 1, shelf 14', 'Out of office: the key', 'The box is open', 'Tomorrow'])
})

test('day 9: the box takes a real answer once, never from a model, and the day still ends without one', () => {
  const d = dayNine('b', 'a', 'b', 'a', ['askedLetter', 'bettIn']), answer = 'I hear somebody who has written so many letters for others that they no longer know what they sound like themselves.'
  assert.match(d.send('box1', 'I hear you.'), /very short/); assert.match(d.send('box1', 'I will do it later.'), /seventeen times/); assert.ok(!d.p.run.signals.includes('answeredLetter'))
  assert.match(d.send('box1', answer), /^Received/); assert.ok(d.p.run.signals.includes('answeredLetter')); assert.match(d.send('box1', answer + ' And more.'), /closed/)
  assert.match(d.send('lund.p', 'Did it read my answer?'), /I have looked/)
  assert.ok(workDay(d.e, d.p, () => 'a')); assert.deepEqual(d.subjects().filter((s) => /Collected|practiced|will do/.test(s)), ['I have practiced', 'What you will do tomorrow', 'Collected'])
  const slow = createEngine(story, () => 0, () => 0, 1000), q = structuredClone(dayNine('b', 'a', 'b', 'a', ['askedLetter']).p)
  slow.act(q, { type: 'sendMail', key: 'to-the-box', to: 'box1', subject: 'x', body: answer }); assert.equal(q.run.waiting.length, 0); assert.ok(q.run.signals.includes('answeredLetter'))
})

test('the word: many spellings count, the machine learns it from the second time, and nobody in the game writes it down', () => {
  for (const x of ['arsebasket', 'Arse basket!', 'ass-basket', 'BUMBASKET', 'is it "butt basket"?']) assert.ok(isWord(x), x)
  for (const x of ['basket', 'a bread basket', 'grass basket', 'class basketball', 'arse']) assert.ok(!isWord(x), x)
  const written = JSON.stringify([story.mails, story.sets, story.surveys, story.trainings, story.helper, Object.values(story.answers).flat().map((a) => a.body), Object.values(prompts())])
  assert.ok(!isWord(written))
  const { e, p } = dayNine('b', 'a', 'b', 'a'), type = (line: string) => { p.run.screen ??= { open: true, lines: [] }; e.act(p, { type: 'type', line }); return e.view('1', p).screen!.lines.at(-1)! }
  assert.match(type('count'), /except the first one/); p.run.signals.push('answeredLetter'); assert.match(type('count'), /That is new/)
  assert.match(type('key'), /still writing/)
  assert.match(type('arsebasket'), /do not know that word/); assert.ok(!p.run.signals.includes('taughtWord'))
  assert.match(type('arse basket'), /have it now/); assert.ok(p.run.signals.includes('taughtWord'))
  delete p.run.screen; e.act(p, { type: 'sendMail', key: 'the-word-1', to: 'kowal.b', subject: 'Is it', body: 'arsebasket?' }); assert.ok(p.run.signals.includes('wroteWord'))
  assert.match(e.view('1', p).mail.at(-1)!.body, /hand over that line/)
})
