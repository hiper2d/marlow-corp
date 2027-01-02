// npm run docs: writes docs/states-next.html, the map of the second version (server/next.ts), from its own data and from games that were really played.
// When the second version replaces the first, tools/docs.ts, tools/walk.ts and their page can go.
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { HOLD } from '../server/ai.ts'
import { createEngine, TITLES, type Condition, type Effect, type State } from '../server/engine.ts'
import { next as story } from '../server/next.ts'
import { talkOf } from '../server/moods.ts'
import { workDay } from '../test/bot.ts'
import { phrases, signals } from './meanings.ts'

export const FILE = fileURLToPath(new URL('../docs/states-next.html', import.meta.url))
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const first = (person: string) => story.people[person].name.split(' ')[0]
const states = Object.entries(story.states), days = Object.keys(story.days).map(Number)
const mailsOf = (e: Effect): { mail: string; when?: Condition }[] => 'mail' in e ? [e] : 'oneOf' in e ? e.oneOf : 'drawn' in e ? e.drawn.map((mail) => ({ mail })) : []
/** Whoever can be replaced. */
const TAKES = Object.values(story.states).flatMap((s) => (s.enter ?? []).flatMap((e) => 'take' in e ? [{ ...e, day: s.day }] : []))
const AFRAID = Object.keys(story.moods ?? {}).filter((x) => story.moods![x].fear || TAKES.some((t) => t.take === x))

// ---- The games ----

/** How the player treats somebody, day by day: 1 kind, 0 a hello, -1 unkind, null no mail. The last one goes on. */
const WAYS: Record<string, (number | null)[]> = { kind: [1], hello: [0], never: [null], unkind: [-1], 'unkind, then kind': [-1, -1, 1], 'kind, then never': [1, 1, null] }
/** Only for Wendy: friends with her, and then one day without a mail. */
const FORGETS: Record<string, (number | null)[]> = Object.fromEntries([3, 4, 5, 6, 7].map((d) => [`forgets her on day ${d}`, [...Array(d - 1).fill(1), null]]))
/** What the player says in mails that the story remembers, by the state in which they say it. */
const DOES: Record<string, string>[] = [{ day3: 'toldColm' }, { day1: 'sample', day2: 'toldColm' }, { day1: 'refused', day2: 'passedOn', day3cardigan: 'toldColm' }, {}]
export type Played = { states: string[]; arrows: string[]; mails: string[]; taken: string[]; ending: string | null; lastDay: number }

/** One game. `from` picks the labels, `luck` (0 to 1) whatever is drawn, `does`: what the player says in a mail, by state. `careless`: nobody takes the notices back. */
function play(ways: Record<string, string>, from: number, luck: number, does: Record<string, string> = {}, careless = false): Played {
  const e = createEngine(story, () => luck, () => 0, HOLD), p = e.start(), seen = { states: new Set<string>(), arrows: new Set<string>(), mails: new Set<string>(), taken: new Set<string>() }
  let n = 0, last = p.run.state, read = 0, said = false
  const note = () => {
    const now = p.run.state
    if (now !== last) seen.arrows.add(`${last} ${now}`)
    seen.states.add(now)
    if (does[now] && (now !== last || !said)) { said = true; e.signal(p, does[now]) }
    last = now
    for (const m of p.run.mail.slice(read)) if ('text' in m) seen.mails.add(`${now} ${m.text}`)
    read = p.run.mail.length
    for (const x of AFRAID) seen.taken.add(`${now} ${x} ${p.run.taken?.[x] ? 'else' : 'here'}`)
  }
  const engine = { ...e, act: (q: typeof p, a: Parameters<typeof e.act>[1]) => { e.act(q, a.type === 'choose' && a.pair === 's04' ? { ...a, option: from % 2 ? 'on' : 'off' } : a); note() } } // both ends of the last light, whatever the count of the pictures
  note()
  for (;;) {
    const { day } = p.run
    for (const [person, way] of Object.entries(ways)) {
      const plan = WAYS[way] ?? FORGETS[way], step = plan[Math.min(day, plan.length) - 1], answers = story.moods![person].talk!.answers
      if (step === null) continue
      engine.act(p, { type: 'sendMail', key: `map-${++n}-xxxxxx`, to: story.people[person].address.split('@')[0], subject: 'Hello', body: person === 'bett' && luck < .5 ? 'Is that your cardigan?' : 'How are you today?' })
      const sent = p.run.sent.at(-1)
      if (sent?.day === day) p.run.verdicts.push({ day, request: talkOf(person), answer: Object.keys(answers).find((a) => answers[a].step === step)!, sent: sent.id })
    }
    if (!careless) p.run.notices = 0
    if (!workDay(engine, p, (i) => 'abcd'[(i + from) % 4]) || p.run.ending || !story.days[day + 1]) break
    engine.act(p, { type: 'clockIn' })
  }
  return { states: [...seen.states], arrows: [...seen.arrows], mails: [...seen.mails], taken: [...seen.taken], ending: p.run.ending, lastDay: p.run.day }
}
export function games(): Played[] {
  const all: Played[] = [], ways = Object.keys(WAYS)
  for (const ruta of ways) for (const colm of ways) for (let from = 0; from < 4; from++) all.push(play({ ruta, colm, ...(from === 0 ? { dunstan: ruta } : from === 3 ? { wendy: 'unkind' } : from === 1 ? { wendy: 'kind' } : from === 2 ? { bett: 'kind' } : {}) }, from, all.length / 150, DOES[from]))
  for (let from = 0; from < 4; from++) all.push(play({}, from, from / 4, {}, true))
  // Somebody who writes to only one person, and that is whom the last train takes.
  all.push(play({ dunstan: 'kind' }, 0, .5))
  // Ruta and Colm as well, because the trains take the two best friends, and then she writes about that.
  for (const wendy of Object.keys(FORGETS)) all.push(play({ wendy, ruta: 'kind', colm: 'kind' }, 0, .5))
  // Colm tells Bett about somebody who then doesn't answer her.
  all.push(play({ bett: 'kind, then never', colm: 'kind' }, 0, .6))
  return all
}

/** What is wrong with the story or with the map. Nothing, if all is well. */
export function problems(all: Played[]): string[] {
  const bad: string[] = [], seen = (key: 'states' | 'arrows' | 'mails') => new Set(all.flatMap((g) => g[key])), reached = seen('states'), arrows = seen('arrows'), mails = seen('mails')
  for (const [id, s] of states) {
    if (!s.title || !s.about) bad.push(`${id} has no title or description (server/next.ts)`)
    if (!reached.has(id)) bad.push(`${id} can't be reached`)
    if (!s.next?.length && !s.clockOut.length) bad.push(`${id} leads nowhere and is no ending`)
    for (const n of s.next ?? []) if (!arrows.has(`${id} ${n.to}`)) bad.push(`nobody ever got from ${id} to ${n.to}`)
    for (const m of (s.enter ?? []).flatMap(mailsOf)) if (!mails.has(`${id} ${m.mail}`)) bad.push(`${id}: the mail ${m.mail} never comes`)
  }
  if (!all.some((g) => g.ending === 'fired')) bad.push('nobody was ever fired')
  if (!all.some((g) => !g.ending && g.lastDay === Math.max(...days))) bad.push('nobody finished the last day')
  return bad
}

// ---- The page ----

const subject = (id: string) => `"${story.mails[id]?.subject ?? id}" from ${first(story.mails[id].from)}`
const plain = (state: string) => state.replace('_', ' ')
function say(c: Condition, inside = false): string {
  const named = phrases.get(c)
  if (named) return named.replace('Ruta was kept on day 5', 'the player said that the radio plays').replace('Ruta was not kept on day 5', 'the player said that the radio is quiet')
  if ('read' in c) return `${subject(c.read)} is read`
  if ('got' in c) return `${subject(c.got)} has come before`
  if ('trained' in c) return `the training "${story.trainings[c.trained].title}" is finished`
  if ('setDone' in c) return `the task "${TITLES[story.sets[c.setDone].type]}" is finished`
  if ('workDone' in c) return 'all tasks of the day are finished'
  if ('sets' in c) return c.sets === 1 ? 'one task is finished' : `${c.sets} tasks are finished`
  if ('signal' in c) return `the player ${signals[c.signal]?.text ?? c.signal}`
  if ('wroteTo' in c) return `the player has written to ${first(c.wroteTo)}${c.today ? ` today${c.today[0] && ` about ${c.today[0]}`}` : ''}`
  if ('said' in c) return `the player has written something to ${first(c.said)} that counts as "${c.as.map((x) => story.moods![c.said].talk!.answers[x].brief).join('" or "')}"`
  if ('mood' in c) return `${first(c.mood)}'s feelings for the player ${c.yesterday ? 'were' : 'are'} ${[c.from && `${plain(c.from)} or better`, c.to && `${plain(c.to)} or worse`].filter(Boolean).join(' and ')}${c.yesterday ? ' the evening before' : ''}`
  if ('taken' in c) return `${first(c.taken)} has been replaced`
  if ('scoreBelow' in c) return `the quality score is below ${c.scoreBelow}%`
  if ('named' in c) return `the player has said the name of ${first(c.named)} ${c.from} times`
  if ('routed' in c) return `a train took the track of ${first(c.routed)}`
  if ('not' in c) return 'taken' in c.not ? `${first(c.not.taken)} is still there` : 'trained' in c.not ? `the training "${story.trainings[c.not.trained].title}" has not been done yet` : 'got' in c.not ? `${subject(c.not.got)} has not come yet` : `not: ${say(c.not, true)}`
  if ('all' in c || 'any' in c) {
    // "Whoever got it has read it" is one thing, not two.
    if ('any' in c && c.any.length === 2 && 'not' in c.any[0] && 'got' in c.any[0].not && 'read' in c.any[1]) return `${subject(c.any[1].read)} is read, if it came`
    const texts = [...new Set(('all' in c ? c.all : c.any).map((x) => say(x, true)))], text = texts.join('all' in c ? ' and ' : ' or ')
    return inside && texts.length > 1 ? `(${text})` : text
  }
  if ('chose' in c && story.sets.night01.tasks.some((t) => 'id' in t && t.id === c.chose)) return `the player ${c.as.includes('off') ? 'switched off' : 'left on'} the light on the top floor`
  if ('picked' in c) {
    const lines = Object.values(story.sets).flatMap((x) => x.type === 'picture' ? x.tasks : []).findLast((t) => t.picture === c.picked)?.descriptions ?? {}
    return `the player took ${c.as.map((x) => `"${lines[x]}"`).join(' or ')}`
  }
  return JSON.stringify(c)
}
const mailBox = (id: string, when: string) => `<details class="mail"><summary><b>${esc(first(story.mails[id].from))}</b> "${esc(story.mails[id].subject)}"${when && `<span>${esc(when)}</span>`}</summary><pre>${esc(story.mails[id].body)}</pre></details>`
function effect(e: Effect): string {
  if ('mail' in e) return mailBox(e.mail, e.when ? `only if ${say(e.when)}` : '')
  if ('oneOf' in e) return `<div class="one"><p>The first of these that fits:</p>${e.oneOf.map((o) => mailBox(o.mail, o.when ? `if ${say(o.when)}` : 'otherwise')).join('')}</div>`
  if ('drawn' in e) return `<div class="one"><p>One of these by chance:</p>${e.drawn.map((m) => mailBox(m, '')).join('')}</div>`
  if ('assign' in e) return `<p>Task: <b>${TITLES[story.sets[e.assign].type]}</b> (${story.sets[e.assign].tasks.length})</p>`
  if ('draw' in e) return `<p>Task: ${story.pool.map((t) => `<b>${TITLES[t]}</b>`).join(' or ')}</p>`
  if ('train' in e) return `<p>Training: ${esc(story.trainings[e.train].title)}${e.when ? `, but only if ${esc(say(e.when))}` : ''}</p>`
  if ('take' in e) return `<p>Somebody else writes as ${first(e.take)}${e.when ? `, but only if ${esc(say(e.when))}` : ''}</p>`
  if ('free' in e) return `<p>${first(e.free)} is back${e.when ? `, but only if ${esc(say(e.when))}` : ''}</p>`
  if ('course' in e) return `<p>New in the list of trainings: ${esc(story.trainings[e.course].title)}</p>`
  return `<p>${esc(JSON.stringify(e))}</p>`
}
function detail(id: string, s: State, all: Played[]): string {
  const fate = (x: string) => { const now = ['here', 'else'].filter((f) => all.some((g) => g.taken.includes(`${id} ${x} ${f}`))); return now.length > 1 ? 'there or replaced' : now[0] === 'else' ? 'replaced' : 'there' }
  const out = s.clockOut.flatMap((c) => 'all' in c ? c.all : [c])
  return `<details class="state" id="${id}"><summary><b>${esc(s.title ?? id)}</b> <code>${id}</code><span>${esc(s.about ?? '')}</span></summary>
<h4>What comes</h4>${(s.enter ?? []).map(effect).join('') || '<p>Nothing new.</p>'}
<h4>Where it goes</h4><ul>${(s.next ?? []).map((n) => `<li>To <a href="#${n.to}">${esc(story.states[n.to].title ?? n.to)}</a> when ${esc(say(n.when))}</li>`).join('')}${out.length ? `<li>The player can go home when:<ul>${out.map((c) => `<li>${esc(say(c))}</li>`).join('')}</ul></li>` : ''}</ul>
<h4>Who is still there</h4><p>${AFRAID.map((x) => `${first(x)}: ${fate(x)}`).join(' &middot; ')}</p></details>`
}
const steps = (all: Record<string, { step: number; brief: string }>, by: (n: number) => boolean) => Object.values(all).filter((a) => by(a.step)).map((a) => a.brief).join('; ')
const people = () => Object.entries(story.moods ?? {}).map(([x, m]) => `<tr><th>${esc(first(x))}</th><td>${esc(m.talk?.wants ?? '')}</td><td>${esc(m.talk ? steps(m.talk.answers, (n) => n > 0) : '')}</td><td>${esc(m.talk ? steps(m.talk.answers, (n) => n < 0) : '')}</td><td>${Object.values(m.favors?.wishes ?? {}).map((w) => ({ hint: 'a hint', label: 'corrects a label', score: 'lifts the score', notices: 'loses a notice', address: 'gives an address' } as Record<string, string>)[w.does] ?? w.does).join(', ')}</td><td>${esc(m.fear?.about ?? '')}</td></tr>`).join('')

const CSS = `*{box-sizing:border-box}body{margin:0;font:15px/1.5 system-ui,sans-serif;color:#1d2526;background:#f4f5f3}main{max-width:1100px;margin:auto;padding:24px 16px 80px}h1{margin:0;font-size:26px}h2{margin:30px 0 8px;font-size:20px}h4{margin:14px 0 4px}a{color:#0b5f5b}
.warn{background:#fff3c9;border:1px solid #d8bd5c;padding:8px 12px;border-radius:4px}.wide{overflow-x:auto}.map{display:grid;grid-template-columns:repeat(${days.length},minmax(120px,1fr));gap:22px;min-width:900px}.map>div{position:relative}.map>div+div:before{content:"\\2192";position:absolute;left:-19px;top:46px}
.map h3{margin:0 0 8px;background:#1d2526;color:#fff;text-align:center;border-radius:4px;font-size:14px;padding:3px}.map a{display:block;background:#e9f2f1;border:1px solid #5f8f8c;border-radius:4px;padding:10px 8px;text-align:center;text-decoration:none;color:inherit}.map a:hover{background:#cfe5e2}.map a+a{margin-top:26px;position:relative}.map a+a:before{content:"\\2193";position:absolute;top:-25px;left:0;right:0}
.ends{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin-top:16px}.ends div{border:1px solid #b56a5b;background:#f7dfda;border-radius:4px;padding:8px 12px}.ends div+div{background:#fff;border:1px dashed #8a9391}
details{background:#fff;border:1px solid #cdd3d1;border-radius:5px;margin:6px 0;padding:8px 12px}summary{cursor:pointer}summary span{display:block;color:#59605f;font-size:14px}.state[open]{border-color:#0b6e69}.one{border-left:3px solid #5f8f8c;padding-left:10px}p{margin:6px 0}ul{margin:4px 0;padding-left:20px}pre{white-space:pre-wrap;font:14px/1.5 system-ui,sans-serif}
table{border-collapse:collapse;background:#fff;min-width:900px;font-size:14px}th,td{border:1px solid #cdd3d1;padding:6px 9px;text-align:left;vertical-align:top}`

export function page(all: Played[]): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Marlow Corp: the states of the second version</title><style>${CSS}</style></head><body><main>
<h1>The states of the second version</h1>
<p class="warn"><b>Spoilers.</b> Every day and every mail of the second version, as far as it is built: days 1 to ${Math.max(...days)}. It is not open to players yet. The version that is online has <a href="states.html">its own map</a>.</p>
<p>Made from the game's own files with <code>npm run docs</code>. ${all.length} games were played, with other mails and other labels each time, to make sure that everything on it can happen. How a mail was meant was set by the script: no model read any of them.</p>
<h2>The whole game</h2><p>Click a state to open it below. The arrow to the right is the night.</p>
<div class="wide"><div class="map">${days.map((d) => `<div><h3>Day ${d}</h3>${states.filter(([, s]) => s.day === d).map(([id, s]) => `<a href="#${id}">${esc(s.title ?? id)}</a>`).join('')}</div>`).join('')}</div></div>
<div class="ends"><div><b>Fired</b><br>The third bad night. The first two bring a notice.</div><div><b>After day ${Math.max(...days)}</b><br>The story is not written further yet.</div></div>
<h2>Who gets replaced, and when</h2><p>Somebody else answers from their address from that morning on. Only a label can cause it, never a mail that wasn't written. ${AFRAID.filter((x) => story.moods![x].fear).map(first).join(', ')} is the exception: she is lost on day 4 whatever the player does, and labels can bring her back.</p>
<ul>${TAKES.map((t) => `<li>${first(t.take)}, on the morning of day ${t.day}${t.when ? `, if ${esc(say(t.when))}` : ''}</li>`).join('')}</ul>
<h2>A name in a mail</h2><p>Every mail is searched for the names of people who work here, by a plain search. The one it is for may be named, and the player too. The first time this notice comes at once, and the training "${esc(story.trainings.names.title)}" on the next morning. After that a name costs ${story.rules.named} points, once a day at most. It never counts as one of the notices that end the job.</p>${mailBox(story.names!.notice, 'on any day, at once')}<h2>What people want</h2><div class="wide"><table><tr><th></th><th>Wants</th><th>One step up</th><th>One step down</th><th>Does for a friend</th><th>Is afraid</th></tr>${people()}</table></div>
<h2>Day by day</h2>${days.map((d) => `<h3>Day ${d}</h3>${states.filter(([, s]) => s.day === d).map(([id, s]) => detail(id, s, all)).join('')}`).join('')}
</main><script>
function open(){const e=document.getElementById(location.hash.slice(1));if(e&&e.tagName==='DETAILS'){e.open=true;e.scrollIntoView()}}
addEventListener('hashchange',open);document.addEventListener('click',(e)=>{const a=e.target.closest('a[href^="#"]');if(a&&a.hash===location.hash)open()});open()
</script></body></html>
`
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const all = games(), bad = problems(all)
  writeFileSync(FILE, page(all))
  console.log(bad.length ? `docs/states-next.html is written, but:\n${bad.join('\n')}` : 'docs/states-next.html is written')
  process.exit(bad.length ? 1 : 0)
}
