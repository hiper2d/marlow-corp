// node test/apply.mjs: a guest takes the aptitude test twice, on desktop and phone at once. Screenshots land in shots/.
import { spawn } from 'node:child_process'
import { open } from '../browser.mjs'
import { QUESTIONS } from '../shared/apply.ts'
const PORT = Number(process.env.CLIENT_PORT ?? 5491), D = new URL('../shots/', import.meta.url).pathname
const vite = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'client'], { cwd: new URL('..', import.meta.url).pathname, env: { ...process.env, CLIENT_PORT: String(PORT) }, stdio: ['ignore', 'ignore', 'inherit'] })
process.on('exit', () => vite.kill())
for (let i = 0; !await fetch(`http://127.0.0.1:${PORT}/`).then((r) => r.ok, () => false); i++) { if (i > 100) throw new Error('the server did not start'); await new Promise((r) => setTimeout(r, 100)) }
await Promise.all([['desk', 1280, 900, 'localhost'], ['phone', 390, 844, '127.0.0.1']].map(async ([size, w, h, host]) => {
  const p = await open(`http://${host}:${PORT}/#apply`, w, h)
  const has = async (t) => { for (let i = 0; i < 300; i++) { if (await p.eval(`document.body.innerText.includes(${JSON.stringify(t)})`).catch(() => false)) return; await p.wait(50) } await p.shot(`${D}apply-fail-${size}.png`); throw new Error(`${size}: never saw ${t}`) }
  // Waits until the old page is really gone. An answer that got lost with it must not hang the test.
  const soon = (js) => Promise.race([p.eval(js).catch(() => null), p.wait(1000)])
  const reload = async () => {
    await p.eval('window.old = 1'); await p.cmd('Page.reload')
    for (let i = 0; i < 100; i++) { if (await soon('!window.old && document.readyState === "complete"')) return; await p.wait(50) }
    throw new Error(`${size}: the page did not reload`)
  }
  await p.eval('localStorage.removeItem("marlow-applied"), sessionStorage.clear(), sessionStorage.setItem("marlow-on", "1"), 1'); await reload()
  for (const [round, photo, letter] of [[1, 2, 'Last time you counted seven'], [2, 1, 'Last time you counted six']]) {
    await has('Open positions: 1'); if (round === 1) await p.shot(`${D}apply-start-${size}.png`)
    await p.click('.choices .primary')
    for (const [i, q] of QUESTIONS.entries()) {
      await has(`Question ${i + 1} of`)
      await p.wait(500)
      if (q.again) await has(round === 2 ? q.again : q.text)
      if (q.photo) { await p.wait(200); await p.shot(`${D}apply-photo${round}-${size}.png`) }
      if (q.write) {
        // Coming back in the middle goes on where one was.
        await reload(); await has(`Question ${i + 1} of`); await p.wait(500)
        await p.eval(`(() => { const e = document.querySelector('.test form input'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, 'a small kitchen with a green lamp'); e.dispatchEvent(new Event('input', { bubbles: true })); return 1 })()`)
        if (await p.eval('document.documentElement.scrollWidth > innerWidth || document.querySelector(".test form input").getBoundingClientRect().right > innerWidth - 15')) throw new Error(`${size}: the field is too wide`)
        await p.shot(`${D}apply-room-${size}.png`); await p.click('.test form .primary')
      } else {
        if (q.id === 'mine') { await has('a small kitchen with a green lamp. There is a second chair.'); await p.shot(`${D}apply-mine-${size}.png`) }
        // The first one with a double click, which is one answer.
        const pick = `.choices button:nth-child(${q.photo ? photo : 1})`
        if (i === 0) { await p.eval(`document.querySelector('${pick}').click(), 1`); await p.eval(`document.querySelector('${pick}').click(), 1`); await has('Question 2 of') } else await p.click(pick)
      }
    }
    await has('Nobody fails this test'); await has(letter)
    await reload(); await has(letter); await p.shot(`${D}apply-letter${round}-${size}.png`)
    await p.click('.choices .button:last-child'); await has('A game about'); await p.eval('location.hash = "apply", 1')
  }
  console.log(size, 'errors', p.logs.filter((l) => /^ERROR|^error/.test(l))); await p.close()
}))
process.exit(0)
