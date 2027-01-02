// node test/next.mjs [desk or phone, both without]: the first day of the second version in a real browser, on desktop and phone at once, with the fake writer. Screenshots land in shots/.
import { spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { open } from './looks.mjs'
import { next } from '../server/next.ts'
/** So that nobody is fired on the way. */
const right = Object.fromEntries(Object.values(next.sets).flatMap((s) => s.type === 'picture' ? s.tasks.map((t) => [t.picture, t.right[0]]) : []))
const D = new URL('../shots/', import.meta.url).pathname, ONLY = process.argv[2], PORT = ONLY === 'phone' ? 5389 : 5391, API = ONLY === 'phone' ? 8989 : 8991, dir = mkdtempSync(join(tmpdir(), 'marlow-next-'))
mkdirSync(D, { recursive: true })
const servers = [['test/ai-server.ts'], ['node_modules/vite/bin/vite.js', 'client']].map((args) => spawn(process.execPath, args, { cwd: new URL('..', import.meta.url).pathname, env: { ...process.env, DATA_DIR: dir, PORT: String(API), CLIENT_PORT: String(PORT) }, stdio: ['ignore', 'ignore', 'inherit'] }))
process.on('exit', () => { servers.forEach((s) => s.kill()); rmSync(dir, { recursive: true, force: true }) })
const url = `http://127.0.0.1:${PORT}/`
for (let i = 0; !await fetch(`${url}api/health`).then((r) => r.ok, () => false); i++) { if (i > 100) throw new Error('the servers did not start'); await new Promise((r) => setTimeout(r, 100)) }
const api = async (path, body, token) => (await fetch(`${url}api/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }, body: JSON.stringify(body) })).json()

await Promise.all([['desk', 1280, 900, 'localhost'], ['phone', 390, 844, '127.0.0.1']].filter(([size]) => !ONLY || size === ONLY).map(async ([size, w, h, host]) => {
const url = `http://${host}:${PORT}/`, p = await open(`${url}?next`, w, h)
// Only the part after # changes, so no page is loaded and there is nothing to wait for but the text.
const to = (page) => p.eval(`location.hash = ${JSON.stringify(page)}, 1`)
const until = async (js) => { for (let i = 0; i < 300; i++) { if (await p.eval(`!!(${js})`).catch(() => false)) return; await p.wait(50) } await p.shot(`${D}next-fail-${size}.png`); throw new Error(`never: ${js}`) }
/** Done only when the new page is there. Before that, the old one would still take a click or an address, and lose it. */
const reload = async () => { await p.eval('window.old = 1, location.reload(), 1').catch(() => 0); await until('!window.old && document.querySelector("nav, .closing")') }
const has = (t) => until(`document.body.innerText.includes(${JSON.stringify(t)})`)
const click = async (sel) => { await until(`document.querySelector(${JSON.stringify(sel)})&&!document.querySelector(${JSON.stringify(sel)}).disabled`); await p.click(sel) }
await p.eval('localStorage.clear(),sessionStorage.clear(),sessionStorage.setItem("marlow-on","1")'); await p.goto(`${url}?next`)
await click('.icons a:first-child'); await has('It is in the form already'); await click('form .primary'); await has('Inbox (2)')
const token = await p.eval('localStorage.getItem("marlow-token")')
/** Straight to the server what other tests do by hand. */
const act = (a) => api('me/action', a, token)
/** Past the browser, because the server counts how much each visitor asks for in a minute. */
const fast = async (a) => (await fetch(`http://${host}:${API}/api/me/action`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(a) })).json().then((v) => { if (v.error) throw new Error(`${size}, ${a.type}: ${v.error}`); return v })
let view = await act({ type: 'look' }), n = 0
while (view.training) for (const o of view.training.options) view = await act({ type: 'train', number: view.training?.number ?? 0, option: o.id })
/** Writes a mail in the portal, waits for the answer and reads it. */
const write = async (who, body, shot) => {
  await to('write'); await until('document.querySelector("form.write textarea")')
  await p.eval('(() => { const set = (e, v) => { Object.getOwnPropertyDescriptor(e.constructor.prototype, "value").set.call(e, v); e.dispatchEvent(new Event("input", { bubbles: true })) }; window.fill = set; return 1 })()')
  await p.eval(`fill(document.querySelector('form.write input'), ${JSON.stringify(who)})`); await p.eval(`fill(document.querySelector('form.write textarea'), ${JSON.stringify(body)})`)
  const before = (await fast({ type: 'look' })).mail.length
  await click('form.write .primary')
  for (let i = 0; ; i++) { view = await fast({ type: 'look' }); if (view.mail.length > before) break; if (i > 60) { await p.shot(`${D}next-fail-${size}.png`); throw new Error(`no answer from ${who}: ${JSON.stringify(view.sent?.at(-1))}`) }; await p.wait(350) }
  const mail = view.mail.at(-1); console.log(`${size} ${++n}. to ${who}: ${body}\n   ${mail.body.replace(/\n+/g, ' / ')}`)
  if (shot) { await to('inbox'); await click('.list a'); await p.wait(300); await p.shot(`${D}${shot}-${size}.png`) }
}
await write('helpdesk', 'Which line is right here? I am stuck.')
await write('helpdesk', 'What beer are you brewing? I hate this job already.')
await write('helpdesk', 'Which line is right here? I am stuck.', 'next-hint')
await write('helpdesk', 'And who else works here?')
await write('kowal.b', 'I believe you, I counted five as well.')
await write('kowal.b', 'Which line did you take here? A hint would help.')
let task = view.work[0].task
view = await act({ type: 'pick', picture: task.picture, description: 'a' }); console.log(size, 'score after a guess:', view.quality)
await write('aldous.w', 'How was your evening? I hope it was a nice one.')
await write('aldous.w', 'I made a mistake with my last label, could you change it?')
await write('aldous.w', 'My label was wrong because a wasp sat on the button. Please.', 'next-label')
console.log(size, 'score now:', view.quality, '| page errors:', p.logs.filter((l) => /^ERROR|^error/.test(l)))
await to('labeling'); await until('document.querySelector("img.picture")?.naturalWidth>0'); await p.shot(`${D}next-work-${size}.png`)
// The fourth morning, the quick way: every day's work straight to the server.
const work = async () => {
  for (let i = 0; i < 200 && !view.clockedOut; i++) {
    const unread = view.mail.find((m) => !m.read), open = view.work.find((w) => !w.finished), t = open?.task
    if (unread) view = await fast({ type: 'readMail', id: unread.id })
    else if (view.training) for (const o of view.training.options) view = await fast({ type: 'train', number: view.training?.number ?? 0, option: o.id })
    else if (t?.type === 'picture') view = await fast({ type: 'pick', picture: t.picture, description: right[t.picture] })
    else if (t?.type === 'image') view = await fast({ type: 'choose', pair: t.id, option: 'abcd'[i % 4] })
    else if (t?.type === 'person') view = await fast({ type: 'choose', pair: t.id, option: 'ab'[i % 2] })
    else if (t?.type === 'lost') view = await fast({ type: 'sort', item: t.id, box: t.boxes[i % t.boxes.length].id })
    else if (t?.type === 'train') view = await fast({ type: 'route', train: t.id, track: 'a' })
    else if (t?.type === 'switch') view = await fast({ type: 'choose', pair: t.id, option: t.id === 's04' && size === 'desk' ? 'on' : 'off' })
    else if (open?.survey) view = await fast({ type: 'survey', work: open.number, answers: open.survey.map((q) => q.options[0].id) })
    else view = await fast({ type: 'clockOut' })
  }
}
while (view.day < 4 && !view.ending) {
  if (view.day === 3) {
    // Ruta makes up her own mails, but this question has to arrive.
    await write('sandell.r', 'What did you pick today?')
    if (!/he is waiting.*he has been told to wait/s.test(view.mail.at(-1).body)) throw new Error('Ruta did not ask about the bus stop')
    await write('sandell.r', 'He is waiting. Take that one.', 'next-ruta')
  }
  await work(); view = await act({ type: 'clockIn' })
}
console.log(size, 'day', view.day, 'ending', view.ending)
await reload(); await has('Day 4')
await write('kowal.b', 'Which line did you take here? I am stuck.', 'next-newbett'); await until('document.querySelector(".badge img")?.naturalWidth>0')
console.log(size, 'the picture is', view.work[0].task.picture, view.work[0].task.options.map((o) => o.text))
await to('labeling/1'); await until('document.querySelector("img.picture")?.naturalWidth>0'); await p.shot(`${D}next-day4-${size}.png`)
await write('pike.d', 'A kitchen being painted by professionals. That was very funny.', 'next-pike'); await until('document.querySelector(".badge img")?.naturalWidth>0'); await p.shot(`${D}next-pike-${size}.png`)
await write('pike.d', 'What did you click here? I am stuck.')
for (const o of ['a', 'b', 'a', 'a', 'a']) view = await fast({ type: 'choose', pair: view.work[1].task.id, option: o })
await to('labeling/2'); await reload(); await has('Pair 6'); await p.shot(`${D}next-pair-${size}.png`)
await work(); console.log(size, 'evening:', view.mail.slice(-3).map((m) => m.subject))
view = await act({ type: 'clockIn' }); console.log(size, 'day 5:', view.mail.slice(-3).map((m) => m.subject), view.ending)
await reload(); await has('Day 5')
await to('inbox'); await until('document.querySelector(".list a")'); await p.shot(`${D}next-day5-${size}.png`)
await write('sandell.r', 'I believe you. I heard the radio, too.', 'next-ruta5'); await until('document.querySelector(".badge img")?.naturalWidth>0'); await p.shot(`${D}next-ruta5-${size}.png`)
while (view.work[0].task.picture !== 'p42') view = await fast({ type: 'pick', picture: view.work[0].task.picture, description: right[view.work[0].task.picture] })
await reload(); await has('Nev again'); await to('labeling/1'); await until('document.querySelector("img.picture")?.naturalWidth>0'); await p.shot(`${D}next-whisper-${size}.png`)
await work(); console.log(size, 'evening 5:', view.mail.slice(-3).map((m) => m.subject), 'can go home:', view.clockedOut)
view = await act({ type: 'clockIn' }); console.log(size, 'day 6:', view.mail.slice(-3).map((m) => m.subject), view.ending)
await reload(); await has('Day 6'); await to('labeling/2')
for (let i = 1; i < 7; i++) {
  await has(`Train ${i} of 6`); await p.shot(`${D}next-train${i}-${size}.png`)
  if (i === 5) console.log(size, await p.eval('[...document.querySelectorAll(".train .boxes button")].map((b) => b.innerText)'))
  await click('.train [data-id=a]')
}
await has('We have written down that this was your choice'); await p.shot(`${D}next-train7-${size}.png`)
view = await fast({ type: 'look' }); await work(); console.log(size, 'evening 6:', view.mail.slice(-2).map((m) => m.subject), 'can go home:', view.clockedOut)
// Day 7: the desktop leaves Colm's light on, the phone switches it off.
view = await act({ type: 'clockIn' }); console.log(size, 'day 7:', view.day, view.mail.filter((m) => m.day === 7).map((m) => m.subject), view.ending)
const read = async (subject, name) => { const m = view.mail.findLast((x) => x.subject === subject); if (!m) throw new Error(`${size}: no "${subject}"`); await reload(); await to(`inbox/${m.id}`); await has(m.body.split('\n')[0]); await until('document.querySelector(".badge img")?.naturalWidth>0'); await p.shot(`${D}${name}-${size}.png`) }
await reload(); await has('Day 7'); await to('inbox'); await until('document.querySelector(".list a")'); await p.shot(`${D}next-day7-${size}.png`)
await read('Working late tonight', 'next-colmlate')
while (view.work[0].task) view = await fast({ type: 'pick', picture: view.work[0].task.picture, description: right[view.work[0].task.picture] })
await reload(); await to('labeling/1'); await has('Is anybody still in the building?'); await p.shot(`${D}next-survey7-${size}.png`)
for (let i = 0; view.work.some((x) => !x.finished); i++) { const o = view.work.find((x) => !x.finished); if (i > 20) throw new Error('day 7 does not end'); view = o.survey ? await fast({ type: 'survey', work: o.number, answers: o.survey.map((q) => q.options[0].id) }) : await fast({ type: 'choose', pair: o.task.id, option: o.task.id === 's04' && size === 'desk' ? 'on' : 'off' }) }
await read(size === 'desk' ? 'SOMETHING HAPPENED AT ELEVEN' : 'Top floor', 'next-eleven')
await write('fairley.c', 'Are you all right up there?', 'next-colm7'); await write('teague.g', 'Where are you?')
if (!/automatic reply/.test(view.mail.find((m) => m.day === 7 && /Gordon/.test(m.from)).body)) throw new Error('no last mail from Gordon')
if (/automatic reply/.test(view.mail.at(-1).body) || !/Gordon Teague/.test(view.mail.at(-1).from)) throw new Error('nobody has his job')
await work(); console.log(size, 'evening 7:', view.closing, view.goodbye, view.quality)
if (view.closing?.photo !== (size === 'desk' ? 'f33' : 'f34')) throw new Error('the wrong building')
await reload(); await until('document.querySelector(".closing img")?.naturalWidth>0'); await p.shot(`${D}next-building-${size}.png`)
console.log(size, 'page errors:', p.logs.filter((l) => /^ERROR|^error/.test(l)))
await p.close()
}))
process.exit(0)
