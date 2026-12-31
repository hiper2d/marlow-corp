// npm run sheet: every kind of screen, both versions, computer and phone, side by side in a few big pictures (shots/sheet-*.png).
// It plays nothing itself. It takes the newest pictures of the browser plays and says which ones are missing or old, so run those first.
import { existsSync, readdirSync, rmSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { open } from '../browser.mjs'
const D = new URL('../shots/', import.meta.url).pathname, HOURS = Number(process.argv[2] ?? 2)
/** The version that is online: pictures are called desk-inbox and phone-inbox. */
const FIRST = 'boot start desk menu inbox write sent slide trainings 1 feedback survey bounce ticket lights1 lights5 pair8 lost corrected2 hint helper sentence1 fall1 out0 day3-end day5-inbox day6-3 day6-course day7-door day8-pair day8-survey day9-box day9-end promoted white black'.split(' ')
/** The second one: next-work-desk and next-work-phone. */
const SECOND = 'apply-start apply-letter1 apply-photo1 apply-room apply-mine next-work next-hint next-label next-newbett next-pair next-pike next-day5 next-whisper next-train1 next-train7 next-survey7 next-building dinner-table dinner-changed dinner-evening dinner-v02 night-start night-1 night-4 night-end night-terminal pages-write pages-attitudes'.split(' ')
/** The plays take these on the computer only. */
const DESK = ['boot', 'black', 'day9-box']
const missing = []
const pick = (size, names, file) => names.map((n) => file(n, size)).filter((f) => {
  const ok = existsSync(D + f) && Date.now() - statSync(D + f).mtimeMs < HOURS * 3600_000
  if (!ok) missing.push(f); return ok
})
for (const f of readdirSync(D)) if (/^sheet-/.test(f)) rmSync(D + f)
const server = createServer(async (q, r) => { const f = decodeURIComponent(q.url.slice(1)); if (!/^[\w-]+\.png$/.test(f)) return r.end('<!doctype html>'); r.setHeader('Content-Type', 'image/png'); r.end(await readFile(D + f)) })
await new Promise((ok) => server.listen(5439, '127.0.0.1', ok))
for (const [size, per, w, h, cols] of [['desk', 6, 640, 450, 2], ['phone', 8, 300, 649, 4]]) {
  const all = [...pick(size, FIRST.filter((n) => size === 'desk' || !DESK.includes(n)), (n, s) => /^\d/.test(n) ? `${s}${n}.png` : `${s}-${n}.png`), ...pick(size, SECOND, (n, s) => `${n}-${s}.png`)]
  for (let i = 0; i * per < all.length; i++) {
    const part = all.slice(i * per, i * per + per), rows = Math.ceil(part.length / cols)
    const p = await open('http://127.0.0.1:5439/', cols * (w + 12) + 12, rows * (h + 34) + 12)
    await p.eval(`document.body.style.cssText='margin:12px;display:grid;gap:12px;grid-template-columns:repeat(${cols},${w}px);background:#fff;font:14px sans-serif',document.body.innerHTML=${JSON.stringify(part.map((f) => `<div>${f.replace('.png', '')}<img src="/${f}" style="display:block;width:${w}px;height:${h}px;object-fit:contain;object-position:top;outline:1px solid #f0f"></div>`).join(''))},Promise.all([...document.images].map((i)=>i.decode())).then(()=>1)`)
    await p.shot(`${D}sheet-${size}-${i + 1}.png`); await p.close()
  }
  console.log(size, all.length, 'screens')
}
if (missing.length) console.log('missing or older than', HOURS, 'hours:', missing.join(' '))
process.exit(missing.length ? 1 : 0)
