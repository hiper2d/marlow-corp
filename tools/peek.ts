// node tools/peek.ts 3 out.png: a picture of the map for somebody who has played up to that day. Later days are only counted, not told.
// node tools/peek.ts 3 out.png people: how people feel about the player, in place of the days.
// Needs the headless Chrome (browser.mjs). For the channel; docs/states.html is the whole map.
import { createServer } from 'node:http'
import { type AddressInfo } from 'node:net'
import { TITLES, type Effect } from '../server/engine.ts'
import { story } from '../server/story.ts'
import { decisions, say, TREE_CSS, trees } from './docs.ts'

const upTo = Number(process.argv[2]), file = process.argv[3]
if (!upTo || !file) throw new Error('node tools/peek.ts <last day played> <picture.png>')

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const days = Object.keys(story.days).map(Number), ofDay = (day: number) => Object.values(story.states).filter((s) => s.day === day)
const mail = (id: string) => `${esc(story.people[story.mails[id].from].name.split(' ')[0])}: "${esc(story.mails[id].subject)}"`

function comes(e: Effect): string {
  if ('mail' in e) return `<li>Mail from ${mail(e.mail)}${e.when ? `, if ${esc(say(e.when))}` : ''}</li>`
  if ('oneOf' in e) return `<li class="one"><b>One of these mails</b><ul>${e.oneOf.map((o) => `<li>${mail(o.mail)} <i>${o.when ? `if ${esc(say(o.when))}` : 'otherwise'}</i></li>`).join('')}</ul></li>`
  if ('drawn' in e) return `<li class="one"><b>One of these mails, drawn</b><ul>${e.drawn.map((m) => `<li>${mail(m)}</li>`).join('')}</ul></li>`
  if ('assign' in e) return `<li>Task: ${TITLES[story.sets[e.assign].type]}</li>`
  if ('draw' in e) return '<li>Task: one that was drawn for this game</li>'
  return 'train' in e ? '<li>Training</li>' : ''
}

const column = (day: number) => `<section><h2>Day ${day}</h2>${ofDay(day).map((s) => `<div class="state"><h3>${esc(s.title ?? '')}</h3><p>${esc(s.about ?? '')}</p><ul>${(s.enter ?? []).map(comes).join('')}</ul></div>
${(s.next ?? []).map((n) => `<p class="why">&darr; when ${esc(say(n.when))}</p>`).join('')}${s.clockOut.map((c) => `<p class="why night">&rarr; next day, when ${esc(say(c))}</p>`).join('')}`).join('')}</section>`

const later = days.filter((d) => d > upTo)
const kept = decisions.filter((d) => d.day <= upTo && d.uses.some((u) => u.state)).map((d) => {
  const at = [...new Set(d.uses.flatMap((u) => u.state ? [story.states[u.state].day] : []))]
  return `<li>${esc(d.title)} <i>matters on ${at.map((n) => `day ${n}`).join(' and ')}</i></li>`
})

const people = `<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;padding:22px 26px;font:15px/1.42 system-ui,sans-serif;color:#1d2526;background:#f4f5f3}h1{margin:0 0 12px;font-size:23px}${TREE_CSS}</style><h1>How they feel about the player, up to day ${upTo}</h1>${trees(upTo)}`
const html = process.argv[4] === 'people' ? people : `<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box}body{margin:0;padding:26px;font:15px/1.42 system-ui,sans-serif;color:#1d2526;background:#f4f5f3}h1{margin:0 0 16px;font-size:25px}h1 small{font-size:15px;font-weight:400;color:#59605f;margin-left:12px}
.row{display:grid;grid-template-columns:repeat(${upTo},1fr) 170px;gap:16px;align-items:start}h2{margin:0 0 10px;background:#1d2526;color:#fff;border-radius:4px;padding:6px 12px;font-size:16px}h3{margin:0 0 4px;font-size:16px}
.state{background:#e9f2f1;border:1px solid #5f8f8c;border-radius:5px;padding:11px 13px}.state p{margin:0 0 7px}ul{margin:0;padding-left:18px}.one ul{border-left:3px solid #5f8f8c;padding-left:22px}i{color:#7a4a00;font-style:normal}
.why{margin:9px 4px;color:#0b5f5b;font-weight:600}.night{color:#4d5480}.later div{background:#fff;border:1px dashed #8a9391;border-radius:5px;padding:8px 12px;margin-bottom:8px}.later b{display:block}
.low{display:grid;grid-template-columns:1.5fr 1fr;gap:16px;margin-top:20px}.box{background:#fff;border:1px solid #cdd3d1;border-radius:5px;padding:12px 15px}.end{background:#f7dfda;border-color:#b56a5b}.end p{margin:0 0 6px}</style>
<h1>Marlow Corp: the states of the game<small>Days 1 to ${upTo} in full. The later days are only counted.</small></h1>
<div class="row">${Array.from({ length: upTo }, (_, i) => column(i + 1)).join('')}<section class="later"><h2>Later</h2>${later.map((d) => `<div><b>Day ${d}</b>${ofDay(d).length} states</div>`).join('')}</section></div>
<div class="low"><div class="box"><h3>What the player decides by day ${upTo}, and where it comes back</h3><ul>${kept.join('')}</ul></div>
<div class="box end"><h3>Every night</h3><p>The work is reviewed. A bad night brings a notice.</p><p><b>Third notice:</b> fired, the game ends.</p><p><b>The machine knows the player well enough:</b> promoted, the game ends.</p></div></div>`

const { open } = await import(new URL('../browser.mjs', import.meta.url).href)
const server = createServer((_, r) => { r.setHeader('content-type', 'text/html'); r.end(html) }).listen(0, '127.0.0.1')
await new Promise((ok) => server.once('listening', ok))
const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`
let page = await open(url, 1500, 900)
const height = await page.eval('Math.ceil(document.documentElement.getBoundingClientRect().height)')
await page.close()
page = await open(url, 1500, height)
await page.shot(file); await page.close(); server.close()
