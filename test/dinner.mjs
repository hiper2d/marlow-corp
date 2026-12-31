// node test/dinner.mjs: the dinner all the way, in a real browser. Bett's name is clicked wherever she is in the picture, and on the evening of day 6 she writes.
// "desk" says her name three times, only after Ruta has explained the rule, and "phone" twice, so both endings of it are seen. Screenshots land in shots/.
import { spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { open } from '../browser.mjs'
import { next } from '../server/next.ts'
const IMAGES = next.sets.image01.tasks
const tasks = Object.values(next.sets).flatMap((s) => s.type === 'picture' ? s.tasks : []), taskOf = (id) => tasks.find((t) => t.picture === id)
const D = new URL('../shots/', import.meta.url).pathname, PORT = 5397, API = 8997, dir = mkdtempSync(join(tmpdir(), 'marlow-dinner-'))
mkdirSync(D, { recursive: true })
const servers = [['test/ai-server.ts'], ['node_modules/vite/bin/vite.js', 'client']].map((args) => spawn(process.execPath, args, { cwd: new URL('..', import.meta.url).pathname, env: { ...process.env, DATA_DIR: dir, PORT: String(API), CLIENT_PORT: String(PORT) }, stdio: ['ignore', 'ignore', 'inherit'] }))
process.on('exit', () => { servers.forEach((s) => s.kill()); rmSync(dir, { recursive: true, force: true }) })
for (let i = 0; !await fetch(`http://127.0.0.1:${PORT}/api/health`).then((r) => r.ok, () => false); i++) { if (i > 100) throw new Error('the servers did not start'); await new Promise((r) => setTimeout(r, 100)) }

await Promise.all([['desk', 1280, 900, 'localhost', ['n07', 'v04', 'n06'], 'who had my CUP'], ['phone', 390, 844, '127.0.0.1', ['p24', 'v04'], 'Dinner']].map(async ([size, w, h, host, named, last]) => {
  const url = `http://${host}:${PORT}/?next`, p = await open(url, w, h), seen = []
  const until = async (js) => { for (let i = 0; i < 300; i++) { if (await p.eval(`!!(${js})`).catch(() => false)) return; await p.wait(50) } await p.shot(`${D}dinner-fail-${size}.png`); throw new Error(`${size}, never: ${js}`) }
  const has = (t) => until(`document.body.innerText.includes(${JSON.stringify(t)})`)
  const to = (page) => p.eval(`location.hash = ${JSON.stringify(page)}, 1`)
  const reload = async () => { await p.eval('location.reload(), 1').catch(() => 0); await p.wait(300) }
  await p.eval('localStorage.clear(),sessionStorage.clear(),sessionStorage.setItem("marlow-on","1")'); await p.goto(url)
  await until('document.querySelector(".icons a")'); await p.click('.icons a:first-child'); await has('It is in the form already'); await p.click('form .primary'); await has('Inbox (2)')
  const token = await p.eval('localStorage.getItem("marlow-token")')
  const act = async (a) => (await fetch(`http://${host}:${API}/api/me/action`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(a) })).json()
  let view = await act({ type: 'look' })
  for (;;) {
    for (let i = 0; i < 200 && !view.clockedOut; i++) {
      const unread = view.mail.find((m) => !m.read), open = view.work.find((x) => !x.finished), t = open?.task
      if (unread) view = await act({ type: 'readMail', id: unread.id })
      else if (view.training) for (const o of view.training.options) view = await act({ type: 'train', number: view.training?.number ?? 0, option: o.id })
      else if (t?.type === 'picture' && named.includes(t.picture)) {
        // The lines change with what has happened to her, so the words come from the server.
        const line = Object.keys(taskOf(t.picture).names)[0], text = t.options.find((o) => o.id === line).text, words = JSON.stringify(text)
        await reload(); await to(`labeling/${open.number}`); await has(text); await until('document.querySelector("img.picture")?.naturalWidth>0')
        await p.shot(`${D}dinner-${t.picture}-${size}.png`)
        await p.eval(`[...document.querySelectorAll('button')].find((b) => b.innerText.includes(${words})).click(), 1`)
        for (let j = 0; ; j++) { view = await act({ type: 'look' }); if (view.work.find((x) => x.number === open.number).task?.picture !== t.picture) break; if (j > 100) throw new Error(`${size}: the click on ${t.picture} did nothing`); await p.wait(50) }
        seen.push(t.picture)
        // What is still to do is on the page for clocking out.
        if (seen.length === 1) { await reload(); await to('clock-out'); await until('document.querySelector(".left a")'); await p.shot(`${D}dinner-left-${size}.png`) }
      }
      else if (t?.type === 'picture') view = await act({ type: 'pick', picture: t.picture, description: taskOf(t.picture).right[0] })
      else if (t?.type === 'image') {
        const her = t.id === 'v04' && named.includes('v04')
        if (t.id === 'v04' || t.id === 'v02') { await reload(); await to(`labeling/${open.number}`); await has(t.line); await until('[...document.querySelectorAll(".images img")].every((i) => i.naturalWidth>0)'); await p.shot(`${D}dinner-${t.id}-${size}.png`) }
        view = await act({ type: 'choose', pair: t.id, option: her ? 'a' : IMAGES.find((x) => x.id === t.id).right[0] }); if (her) { seen.push('v04'); await reload(); await until('document.querySelector(".changed img")?.naturalWidth>0'); await p.shot(`${D}dinner-changed-${size}.png`) }
      }
      else if (t?.type === 'person') view = await act({ type: 'choose', pair: t.id, option: 'a' })
      else if (t?.type === 'lost') view = await act({ type: 'sort', item: t.id, box: t.boxes[i % t.boxes.length].id })
      else if (t?.type === 'train') view = await act({ type: 'route', train: t.id, track: 'a' })
      else if (open?.survey) view = await act({ type: 'survey', work: open.number, answers: open.survey.map((q) => q.options[0].id) })
      else if (view.day === 6) break // the portal closes with the day, and her mail is still to be seen
      else view = await act({ type: 'clockOut' })
    }
    if (view.day === 6 || view.ending) break
    view = await act({ type: 'clockIn' })
  }
  console.log(size, 'day', view.day, 'score', view.quality, 'ending', view.ending, 'said her name in', seen.join(' '))
  if (seen.length !== named.length) throw new Error(`${size}: only ${seen}`)
  const m = view.mail.find((x) => x.subject === last && x.day !== 1); if (!m) throw new Error(`${size}: no mail "${last}" in ${view.mail.map((x) => x.subject)}`)
  await reload(); await to(`inbox/${m.id}`)
  await has(m.body.split('\n')[0]); await until('document.querySelector(".badge img")?.naturalWidth>0'); await p.shot(`${D}dinner-evening-${size}.png`)
  // The table, for the last time. Whoever said Bett's name there didn't say seven, so Ruta isn't on the second chair.
  view = await act({ type: 'clockOut' }); if (view.closing?.photo !== (named.length > 2 ? 'f01' : 'f11')) throw new Error(`${size}: ${JSON.stringify(view.closing)}`)
  await reload(); await until('document.querySelector(".closing img")?.naturalWidth>0'); await p.shot(`${D}dinner-table-${size}.png`)
  const errors = p.logs.filter((l) => /^ERROR|^error/.test(l)); console.log(size, 'page errors:', errors); if (errors.length) throw new Error('page errors')
  await p.close()
}))
process.exit(0)
