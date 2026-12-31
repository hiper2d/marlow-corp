// node test/pages.mjs: the lost things, the mail form and the debug page, on a desktop and a phone. Says if a text can't be read on what is behind it: a style for one page has hit another one before. Screenshots land in shots/.
import { tmpdir } from 'node:os'
import { spawn } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { join } from 'node:path'
const R = new URL('../', import.meta.url).pathname
const { open } = await import(R+'browser.mjs'), { next } = await import(R+'server/next.ts'), { createEngine } = await import(R+'server/engine.ts'), { FileStore, SAVE_VERSION } = await import(R+'server/store.ts'), { HOLD } = await import(R+'server/ai.ts')
const dir = mkdtempSync(join(tmpdir(), 'pages-')), PORT = 5434, API = 8434, store = new FileStore(dir)
for (const n of [1, 2]) { const p = createEngine(next, () => 0, Date.now, HOLD).start(); Object.assign(p.run, { training: null, sets: ['lost01'] }); await store.create({ version: SAVE_VERSION, employee: '80000' + n, password: 'pages-' + n, tokens: [], progress: p }) }
const servers = [['test/ai-server.ts'], ['node_modules/vite/bin/vite.js', 'client']].map((a) => spawn(process.execPath, a, { cwd: R, env: { ...process.env, MARLOW_NEXT: 'on', MARLOW_DEBUG: 'on', DATA_DIR: dir, PORT: String(API), CLIENT_PORT: String(PORT) }, stdio: ['ignore', 'ignore', 'inherit'] }))
process.on('exit', () => servers.forEach((s) => s.kill()))
for (let i = 0; i < 100 && !await fetch(`http://127.0.0.1:${PORT}/api/health`).then((r) => r.ok, () => false); i++) await new Promise((r) => setTimeout(r, 100))
/** Every text on the page whose color is too close to the first solid color behind it. */
const PALE = `(() => {
  const rgb = (c) => c.match(/[\\d.]+/g).map(Number), light = (c) => rgb(c).slice(0, 3).map((v) => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((n, v, i) => n + v * [.2126, .7152, .0722][i], 0)
  const behind = (e) => { for (; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage !== 'none') return null; const c = rgb(s.backgroundColor); if (c.length < 4 || c[3] === 1) return s.backgroundColor } return 'rgb(255,255,255)' }
  return [...document.querySelectorAll('main *')].filter((e) => !e.disabled && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())).filter((e) => { const b = behind(e); if (!b) return false; const [x, y] = [light(getComputedStyle(e).color), light(b)].sort((a, b) => b - a); return (x + .05) / (y + .05) < 3 }).map((e) => e.textContent.slice(0, 40))
})()`
await Promise.all([['desk', 1280, 900, 'localhost', 1], ['phone', 390, 844, '127.0.0.1', 2]].map(async ([size, w, h, host, n]) => {
  const url = `http://${host}:${PORT}/?next`, p = await open(url, w, h)
  const until = async (js) => { for (let i = 0; i < 200; i++) { if (await p.eval(`!!(${js})`).catch(() => 0)) return; await p.wait(50) } await p.shot(R + `shots/pages-fail-${size}.png`); throw new Error('never ' + js) }
  const check = async (page) => { await p.shot(R + `shots/pages-${page}-${size}.png`); const pale = await p.eval(PALE); if (pale.length) throw new Error(`${page}, ${size}: can't be read: ${pale.join(' | ')}`) }
  const { token } = await fetch(`http://${host}:${API}/api/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ employee: '80000' + n, password: 'pages-' + n }) }).then((r) => r.json())
  await p.eval(`localStorage.clear(),sessionStorage.clear(),sessionStorage.setItem("marlow-on","1"),localStorage.setItem("marlow-token",${JSON.stringify(token)})`); await p.goto(url + '#labeling')
  await until('document.querySelector(".book li")'); await check('lost')
  await p.eval('location.hash="write",1'); await until('document.querySelector(".known")')
  const names = await p.eval('[...document.querySelectorAll(".known button")].map((b) => b.textContent).join()'); if (names !== 'HR,Helpdesk') throw new Error('buttons: ' + names)
  await p.click('.known button:nth-child(2)'); await until('document.querySelector(".to input").value === "helpdesk"'); await check('write')
  await p.click('textarea'); await p.type('How is the beer?'); await p.click('.write .primary'); await until('document.querySelector(".list a")')
  await p.eval('location.hash="attitudes",1'); await until('document.querySelector(".attitude summary")'); await p.click('.attitude summary'); await check('attitudes')
  console.log(size, p.logs.filter((l) => /error/i.test(l))); await p.close()
}))
process.exit(0)
