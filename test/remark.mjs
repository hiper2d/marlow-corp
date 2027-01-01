// node test/remark.mjs: the assistant says something of its own, in a real browser, on desktop and phone, with the fake writer. Screenshots land in shots/.
import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { open } from './looks.mjs'
const D = new URL('../shots/', import.meta.url).pathname, PORT = 5398
mkdirSync(D, { recursive: true })
const game = spawn(process.execPath, ['test/strangers.ts', '3', '2'], { cwd: new URL('..', import.meta.url).pathname, env: { ...process.env, STRANGERS_PORT: String(PORT) }, stdio: ['ignore', 'ignore', 'inherit'] })
process.on('exit', () => game.kill())
for (let i = 0; !await fetch(`http://127.0.0.1:${PORT}/api/health`).then((r) => r.ok, () => false); i++) { if (i > 200) throw new Error('the servers did not start'); await new Promise((r) => setTimeout(r, 100)) }
await Promise.all([['desk', 1280, 900, 'localhost', 1], ['phone', 390, 844, '127.0.0.1', 2]].map(async ([size, w, h, host, who]) => {
  const url = `http://${host}:${PORT}/`, p = await open(`${url}?next`, w, h)
  const until = async (js) => { for (let i = 0; i < 200; i++) { if (await p.eval(`!!(${js})`).catch(() => false)) return; await p.wait(50) } await p.shot(`${D}remark-fail-${size}.png`); throw new Error(`${size}, never: ${js}`) }
  const bubble = 'document.querySelector(".helper .bubble:not(.again)")', text = () => p.eval(`${bubble}?.innerText ?? ""`)
  // Every call for a line, to see that nobody is asked in vain.
  await p.eval(`(async () => { const post = (path, body) => fetch('/api/' + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json())
    const { token } = await post('login', { employee: '70000${who}', password: 'stranger-${who}' }); localStorage.clear(); localStorage.setItem('marlow-token', token); sessionStorage.setItem('marlow-on', '1') })()`)
  await p.goto(`${url}?next#inbox`); await until('document.querySelector(".helper")')
  await p.eval(`window.asked = 0, window.real = window.fetch, window.fetch = (u, o) => { if (String(u).endsWith('me/remark')) asked++; return real(u, o) }, window.fill = (e, v) => { Object.getOwnPropertyDescriptor(e.constructor.prototype, "value").set.call(e, v); e.dispatchEvent(new Event("input", { bubbles: true })) }, 1`)
  const quietNow = async () => { for (let i = 0; i < 12; i++) { await p.wait(150); if (!await p.eval(`!!${bubble}`)) return; await p.click('.helper .bubble button').catch(() => {}) /* it can be gone by now */ } throw new Error('it never stops talking') }
  const write = async (to, body) => {
    await p.eval('location.hash = "write", 1'); await until('document.querySelector("form.write textarea")')
    await p.eval(`fill(document.querySelector('form.write input'), ${JSON.stringify(to)}), fill(document.querySelector('form.write textarea'), ${JSON.stringify(body)}), 1`)
    await until('!document.querySelector("form.write .primary").disabled'); await p.click('form.write .primary'); await until('location.hash === "#sent"')
  }
  await quietNow()
  // Told to be quiet, it would like to say something, and nobody is asked.
  await p.click('.helper .face'); await until('document.querySelector(".helper .again")'); await p.click('.helper .again button:last-child'); await until('document.querySelector(".helper.away")')
  await write('kowal.b', 'I dropped my marmalade.'); await p.wait(800)
  const wants = await p.eval(`real('/api/me/view', { headers: { Authorization: 'Bearer ' + localStorage.getItem('marlow-token') } }).then((r) => r.json()).then((v) => !!v.helper.thinking)`)
  if (!wants || await p.eval('asked') || await text()) throw new Error(`${size}: it was told to be quiet (${wants})`)
  // Called back, it says it, once.
  await p.click('.helper .face'); await until(`${bubble}?.innerText.includes("marmalade")`); await p.shot(`${D}remark-${size}.png`)
  if (await p.eval('asked') !== 1) throw new Error('asked more than once')
  await p.click('.helper .bubble button'); await until(`!${bubble}`)
  const errors = p.logs.filter((l) => /^ERROR|^error/.test(l)); if (errors.length) throw new Error(errors.join('\n'))
  console.log(size, 'ok'); await p.close()
}))
process.exit(0)
