// node test/named.mjs: a colleague's name in a mail, in a real browser, on desktop and phone, with the fake writer. Screenshots land in shots/.
import { spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { open } from './looks.mjs'
const D = new URL('../shots/', import.meta.url).pathname, PORT = 5396, API = 8996, dir = mkdtempSync(join(tmpdir(), 'marlow-named-'))
mkdirSync(D, { recursive: true })
const servers = [['test/ai-server.ts'], ['node_modules/vite/bin/vite.js', 'client']].map((args) => spawn(process.execPath, args, { cwd: new URL('..', import.meta.url).pathname, env: { ...process.env, DATA_DIR: dir, PORT: String(API), CLIENT_PORT: String(PORT) }, stdio: ['ignore', 'ignore', 'inherit'] }))
process.on('exit', () => { servers.forEach((s) => s.kill()); rmSync(dir, { recursive: true, force: true }) })
for (let i = 0; !await fetch(`http://127.0.0.1:${PORT}/api/health`).then((r) => r.ok, () => false); i++) { if (i > 100) throw new Error('the servers did not start'); await new Promise((r) => setTimeout(r, 100)) }
await Promise.all([['desk', 1280, 900, 'localhost'], ['phone', 390, 844, '127.0.0.1']].map(async ([size, w, h, host]) => {
  const url = `http://${host}:${PORT}/`, p = await open(`${url}?next`, w, h)
  const until = async (js) => { for (let i = 0; i < 200; i++) { if (await p.eval(`!!(${js})`).catch(() => false)) return; await p.wait(50) } await p.shot(`${D}named-fail-${size}.png`); throw new Error(`${size}, never: ${js}`) }
  const has = (t) => until(`document.body.innerText.includes(${JSON.stringify(t)})`), to = (page) => p.eval(`location.hash = ${JSON.stringify(page)}, 1`)
  const click = async (sel) => { await until(`document.querySelector(${JSON.stringify(sel)})&&!document.querySelector(${JSON.stringify(sel)}).disabled`); await p.click(sel) }
  await p.eval('localStorage.clear(),sessionStorage.clear(),sessionStorage.setItem("marlow-on","1")'); await p.goto(`${url}?next`)
  await click('.icons a:first-child'); await has('It is in the form already'); await click('form .primary'); await has('Inbox (2)')
  await p.eval('window.fill = (e, v) => { Object.getOwnPropertyDescriptor(e.constructor.prototype, "value").set.call(e, v); e.dispatchEvent(new Event("input", { bubbles: true })) }, 1')
  const write = async (who, body) => {
    await to('write'); await until('document.querySelector("form.write textarea")')
    await p.eval(`fill(document.querySelector('form.write input'), ${JSON.stringify(who)}), fill(document.querySelector('form.write textarea'), ${JSON.stringify(body)}), 1`)
    await click('form.write .primary'); await until('location.hash === "#sent"')
  }
  await write('kowal.b', 'Do you know Ruta?'); await p.shot(`${D}named-first-${size}.png`)
  if (await p.eval('document.body.innerText.includes("This cost")')) throw new Error('the first one is free')
  await to('inbox'); await has('A name was seen!'); await p.eval('[...document.querySelectorAll(".list a")].find((a) => a.innerText.includes("A name was seen")).click(), 1')
  await has('I only have one kind of paper'); await p.wait(300); await p.shot(`${D}named-notice-${size}.png`)
  await write('kowal.b', 'And what about Gordon?'); await has('This cost 5 points'); await has('Quality 95%'); await p.shot(`${D}named-cost-${size}.png`)
  await write('HR', 'I meant the one with the radio.'); await has('Quality 95%'); await until('!document.body.innerText.includes("This cost")&&document.querySelector(".list li").innerText.includes("aldous.w")&&document.querySelector(".list li").innerText.includes("(answered)")')
  // One new mail: the news leads straight to it.
  await to('inbox'); await has('Write a mail'); await write('kowal.b', 'Good night!'); await until('document.querySelector("a.news")?.hash.startsWith("#inbox/m")')
  await p.click('a.news'); await has('Back to inbox'); await until('/yellow knitted cardigan/.test(document.querySelector(".badge img")?.alt)')
  const errors = p.logs.filter((l) => /^ERROR|^error/.test(l)); if (errors.length) throw new Error(errors.join('\n'))
  console.log(size, 'ok'); await p.close()
}))
process.exit(0)
