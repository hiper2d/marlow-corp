// node test/keys.mjs: the second version with the keyboard alone, first day and the way through the mails. Where is the focus after every step? About ten seconds.
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { open } from './looks.mjs'
import { next } from '../server/next.ts'

const PORT = 5394, API = 8994, dir = mkdtempSync(join(tmpdir(), 'marlow-keys-'))
const servers = [['test/ai-server.ts'], ['node_modules/vite/bin/vite.js', 'client']].map((args) => spawn(process.execPath, args, { cwd: new URL('..', import.meta.url).pathname, env: { ...process.env, MARLOW_NEXT: 'on', DATA_DIR: dir, PORT: String(API), CLIENT_PORT: String(PORT) }, stdio: ['ignore', 'ignore', 'inherit'] }))
process.on('exit', () => { servers.forEach((s) => s.kill()); rmSync(dir, { recursive: true, force: true }) })
const url = `http://127.0.0.1:${PORT}/`
for (let i = 0; !await fetch(`${url}api/health`).then((r) => r.ok, () => false); i++) { if (i > 100) throw new Error('the servers did not start'); await new Promise((r) => setTimeout(r, 100)) }

const p = await open(`${url}?next`, 1280, 800)
await p.eval('localStorage.clear(),sessionStorage.clear(),sessionStorage.setItem("marlow-on","1")'); await p.goto(`${url}?next`)
const KEYS = { Tab: 9, Enter: 13, Escape: 27 }
const press = async (key) => { for (const type of ['keyDown', 'keyUp']) await p.cmd('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode: KEYS[key], ...(key === 'Enter' && type === 'keyDown' && { text: '\r' }) }) }
const focus = () => p.eval('(() => { const e = document.activeElement; return { tag: e.tagName, text: (e.innerText || e.value || "").slice(0, 60) } })()')
const until = async (js) => { for (let i = 0; i < 80; i++) { if (await p.eval(`!!(${js})`).catch(() => false)) return; await p.wait(50) } await p.shot('shots/keys-fail.png'); throw new Error(`never: ${js}, focus on ${JSON.stringify(await focus())}`) }
const has = (t) => until(`document.body.innerText.includes(${JSON.stringify(t)})`)
/** Tab until the text has the focus, then Enter. Returns how many times. */
const go = async (text, most = 25) => {
  await until(`[...document.querySelectorAll('a,button')].some((e) => !e.disabled && (e.innerText || '').includes(${JSON.stringify(text)}))`)
  for (let i = 1; i <= most; i++) { await press('Tab'); const f = await focus(); if (/^(A|BUTTON)$/.test(f.tag) && f.text.includes(text)) { await press('Enter'); return i } }
  throw new Error(`"${text}" can't be reached with ${most} Tabs`)
}
const at = async (tag, what) => { await p.wait(80); const f = await focus(); if (f.tag !== tag) throw new Error(`${what}: the focus is on ${JSON.stringify(f)} and not on ${tag}`) }

// Other tabs may be open beside this one, and the menu needs a moment.
await p.cmd('Emulation.setFocusEmulationEnabled', { enabled: true })
await go('New game'); await has('It is in the form already'); await go('Log in'); await has('Inbox (2)')
await go('Welcome'); await has('Back to inbox'); await at('MAIN', 'after opening a mail')
await go('Back to inbox'); await has('Write a mail'); await at('H2', 'back in the inbox')
await go('Write a mail'); await has('Subject'); await go('Training')
await until('document.querySelector(".slide")')
while (await p.eval('!!document.querySelector(".slide")')) { await go('Next'); await p.wait(60) }
await at('H2', 'after the slides')
for (const q of next.trainings.welcome.questions) { await has(q.text); await go(Object.entries(q.options).find(([id]) => id !== q.right)[1]); await has(q.hint); await at('H2', 'after a wrong answer in the training'); await go(q.options[q.right]) }
await go('Go to labeling')
const tabs = []
for (const t of next.sets.set01.tasks) {
  await until(`document.querySelector('.choices button:not(:disabled)')?.offsetParent && document.body.innerText.includes(${JSON.stringify(t.descriptions[t.right[0]])})`)
  if (tabs.length) await at('H2', 'on the next picture')
  tabs.push(await go(t.descriptions[t.right[0]]))
}
await has('Set finished'); await at('H2', 'on the questions')
// With the arrows to the very last answer: it must not end up behind the bar with the button.
await p.cmd('Emulation.setDeviceMetricsOverride', { width: 1280, height: 560, deviceScaleFactor: 1, mobile: false })
for (let i = 0; i < 3; i++) await press('Tab')
KEYS.ArrowDown = 40; await press('ArrowDown'); await press('ArrowDown'); await p.wait(200)
const [low, bar] = await p.eval('[document.activeElement.getBoundingClientRect().bottom, document.querySelector(".survey .send").getBoundingClientRect().top]')
if (await p.eval('document.activeElement.type') !== 'radio' || low > bar) throw new Error(`the last answer is hidden: ${low} below ${bar}`)
await p.shot('shots/keys-desk.png'); await p.close()
// The first one comes from the menu. After that one of four answers is never more than four away.
if (Math.max(...tabs.slice(1)) > 4) throw new Error(`Tabs to the answer: ${tabs}`)
console.log('keyboard: done, Tabs to the answers:', tabs.join(' ')); process.exit()
