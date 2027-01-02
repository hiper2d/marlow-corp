// npm run docs: writes docs/states.html, the map of the game's states, from the story itself and from games that were really played (walk.ts).
// test/docs.test.ts fails when the page is out of date or `problems` finds something.
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { TITLES, type Condition, type Effect, type State } from '../server/engine.ts'
import { story } from '../server/story.ts'
import { choices, phrases, signals } from './meanings.ts'
import { FATED, raisedBy, walks, type Walk } from './walk.ts'

export const FILE = fileURLToPath(new URL('../docs/states.html', import.meta.url))

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const first = (person: string) => story.people[person].name.split(' ')[0]
const states = Object.entries(story.states), days = Object.keys(story.days).map(Number), lastDay = Math.max(...days)
const ofDay = (day: number) => states.filter(([, s]) => s.day === day)
const subject = (id: string) => `"${story.mails[id]?.subject ?? id}"`
const mailsOf = (e: Effect): { mail: string; when?: Condition }[] => 'mail' in e ? [e] : 'oneOf' in e ? e.oneOf : 'drawn' in e ? e.drawn.map((mail) => ({ mail })) : []

/** Everything a condition asks about, nested ones too. */
function parts(c: Condition): Condition[] {
  return [c, ...('all' in c ? c.all.flatMap(parts) : 'any' in c ? c.any.flatMap(parts) : 'not' in c ? parts(c.not) : [])]
}
const conditionsOf = (s: State): Condition[] => [
  ...(s.enter ?? []).flatMap((e) => [...mailsOf(e).flatMap((m) => m.when ?? []), ...('white' in e && e.when ? [e.when] : [])]), ...(s.next ?? []).map((n) => n.when), ...s.clockOut,
].flatMap(parts)

const lines = (picture: string, as: string[]) => Object.values(story.sets).flatMap((s) => s.type === 'picture' ? s.tasks : []).filter((t) => t.picture === picture).flatMap((t) => as.map((k) => `"${t.descriptions[k]}"`)).join(' or ')
const message = (pair: string, option: string) => Object.values(story.sets).flatMap((s) => s.type === 'person' ? [...s.tasks, ...s.more ?? []] : []).find((t) => t.id === pair)?.options[option] ?? option

const plain = (state: string) => state.replace('_', ' ')
/** A condition in plain words. */
export function say(c: Condition, inside = false): string {
  const named = phrases.get(c)
  if (named) return named
  if ('read' in c) return `${subject(c.read)} is read`
  if ('got' in c) return `${subject(c.got)} has come`
  if ('setDone' in c) return `the task "${TITLES[story.sets[c.setDone].type]}" is finished`
  if ('workDone' in c) return 'all tasks of the day are finished'
  if ('sets' in c) return c.sets === 1 ? 'one task is finished' : `${c.sets} tasks are finished`
  if ('signal' in c) return `the player ${signals[c.signal]?.text ?? c.signal}`
  if ('wroteTo' in c) return `the player has written to ${first(c.wroteTo)}`
  if ('picked' in c) return c.as.length === 4 ? `${choices[c.picked]?.name} is labeled` : `the player said ${lines(c.picked, c.as)}`
  if ('chose' in c) return `the player took "${c.as.map((o) => message(c.chose, o)).join('" or "')}" for the message from a person`
  if ('said' in c) return `the player has written to ${first(c.said)} before` // only the second version asks
  if ('mood' in c) return `${first(c.mood)}'s feelings for the player are ${[c.from && `${plain(c.from)} or better`, c.to && `${plain(c.to)} or worse`].filter(Boolean).join(' and ')}`
  if ('held' in c) return `the label on ${choices[c.held]?.name} holds`
  if ('loose' in c) return `the label on ${choices[c.loose]?.name} does not hold`
  if ('taken' in c) return `somebody else answers for ${first(c.taken)} now`
  if ('scoreBelow' in c) return `the quality score is below ${c.scoreBelow}%`
  if ('named' in c) return `the player has said the name of ${first(c.named)} ${c.from} times`
  if ('routed' in c) return `a train took the track of ${first(c.routed)}`
  if ('trained' in c) return `the training ${c.trained} is finished`
  if ('not' in c) return `not: ${say(c.not, true)}`
  // Two mails can have the same subject, and once is enough.
  const texts = [...new Set(('all' in c ? c.all : c.any).map((x) => say(x, true)))], text = texts.join('all' in c ? ' and ' : ' or ')
  return inside && texts.length > 1 ? `(${text})` : text
}

/** What the player decides, where, and what reads it. */
type Decision = { id: string; day: number; days: number[]; title: string; how: string; uses: { state?: string; text: string }[]; later?: string }
export const decisions: Decision[] = (() => {
  const asks = (test: (c: Condition) => boolean) => [
    ...states.filter(([, s]) => conditionsOf(s).some(test)).map(([id, s]) => ({ state: id, text: `Day ${s.day}: ${s.title}` })),
    ...Object.entries(story.gone).filter(([, c]) => parts(c).some(test)).map(([p]) => ({ text: `whether ${first(p)} is gone` })),
    ...Object.entries(story.replacedWhen ?? {}).filter(([, c]) => parts(c).some(test)).map(([p]) => ({ text: `whether ${first(p)} is replaced` })),
  ]
  const fromMail = Object.entries(signals).map(([id, m]): Decision => {
    const by = raisedBy[id] ?? [], who = [...new Set(by.map((b) => first(b.person.replace(/-new$/, ''))))]
    const white = states.filter(([, s]) => s.enter?.some((e) => 'white' in e)).map(([, s]) => s.day)
    const at = [...new Set(by.length ? by.map((b) => b.day) : m.day ? [m.day] : id === 'wroteWord' ? [1] : white)]
    const answers = [...new Set(Object.values(story.answers).flat().filter((a) => a.needs.some((n) => n.replace('-', '') === id)).map((a) => a.file.split('-')[0]))]
    return {
      id, day: at[0], days: at, title: `The player ${m.text}`, how: by.length ? `In a mail to ${who.join(' or ')}, from day ${at[0]} on` : `Noticed by ${m.by}, from day ${at[0]} on`,
      uses: [...asks((c) => 'signal' in c && c.signal === id), ...answers.map((a) => ({ text: `what ${story.people[a] ? first(a) : a} answers` }))], later: m.later,
    }
  })
  const fromTasks = Object.entries(choices).map(([id, m]): Decision => {
    const set = Object.values(story.sets).find((s) => s.type === 'picture' ? s.tasks.some((t) => t.picture === id) : s.type === 'person' && s.tasks.some((t) => t.id === id))!
    const at = states.find(([, s]) => s.enter?.some((e) => 'assign' in e && e.assign === set.id))![1].day
    return { id, day: at, days: [at], title: m.name[0].toUpperCase() + m.name.slice(1), how: m.text, uses: asks((c) => ('picked' in c && c.picked === id) || ('held' in c && c.held === id) || ('loose' in c && c.loose === id) || ('chose' in c && c.chose === id)) }
  })
  return [...fromTasks, ...fromMail].sort((a, b) => a.day - b.day)
})()

/** What is wrong with the story or with the map. Nothing, if all is well. */
export function problems(all: Walk[]): string[] {
  const bad: string[] = [], seen = (key: 'states' | 'mails' | 'sets') => new Set(all.flatMap((w) => w[key]))
  const reached = seen('states'), mails = seen('mails'), sets = seen('sets'), arrows = new Set(all.flatMap((w) => w.arrows))
  // Two states in one step count as both arrows.
  for (const a of [...arrows]) {
    const [from, to] = a.split(' ')
    for (let at = from, i = 0; at !== to && i < 9; i++) { const next = story.states[at]?.next?.find((n) => n.to === to) ?? story.states[at]?.next?.[0]; if (!next) break; arrows.add(`${at} ${next.to}`); at = next.to }
  }
  for (const [id, s] of states) {
    if (!s.title || !s.about) bad.push(`${id} has no title or description (server/story.ts)`)
    if (!reached.has(id)) bad.push(`${id} can't be reached`)
    if (!s.next?.length && !s.clockOut.length && !s.enter?.some((e) => 'end' in e)) bad.push(`${id} leads nowhere and is no ending`)
    for (const n of s.next ?? []) if (!story.states[n.to]) bad.push(`${id} leads to ${n.to}, which does not exist`); else if (!arrows.has(`${id} ${n.to}`)) bad.push(`nobody ever got from ${id} to ${n.to}`)
    for (const m of (s.enter ?? []).flatMap(mailsOf)) if (!story.mails[m.mail]) bad.push(`${id}: there is no mail ${m.mail}`); else if (!mails.has(`${id} ${m.mail}`)) bad.push(`${id}: the mail ${m.mail} never comes`)
    for (const c of conditionsOf(s)) {
      if ('signal' in c && !signals[c.signal]) bad.push(`${id} asks for ${c.signal}, which is not in tools/meanings.ts`)
      const choice = 'picked' in c ? c.picked : 'held' in c ? c.held : 'loose' in c ? c.loose : 'chose' in c ? c.chose : null
      if (choice && !choices[choice]) bad.push(`${id} asks for ${choice}, which is not in tools/meanings.ts`)
    }
  }
  for (const s of Object.keys(raisedBy)) if (!signals[s]) bad.push(`the signal ${s} is not in tools/meanings.ts`)
  for (const s of Object.keys(signals)) if (!raisedBy[s] && !signals[s].by) bad.push(`nothing raises the signal ${s}`)
  for (const d of decisions) if (!d.uses.length && !d.later) bad.push(`nothing reads ${d.id}, and tools/meanings.ts does not say why it is saved`)
  for (const s of Object.keys(story.sets)) if (!sets.has(s)) bad.push(`nobody ever got the set ${s}`)
  if (story.favor && !mails.has(`night ${story.favor.mail}`)) bad.push(`the mail ${story.favor.mail} never comes`)
  for (const [x, m] of Object.entries(story.moods ?? {})) for (const { id } of m.states) if (!all.some((w) => w.moods.some((y) => y.endsWith(` ${x}_${id}`)))) bad.push(`${x} never feels ${id}`)
  for (const m of Object.values(story.moods ?? {})) for (const r of m.motives.flatMap((x) => x.requests)) {
    for (const x of Object.keys(r.asked)) if (![...mails].some((y) => y.endsWith(` ${x}`))) bad.push(`${r.id}: nobody ever got ${x}`)
    for (const s of Object.values(r.signals ?? {})) if (!signals[s]) bad.push(`the signal ${s} is not in tools/meanings.ts`)
  }
  for (const e of ['fired', 'promoted']) if (!all.some((w) => w.ending === e)) bad.push(`nobody was ever ${e}`)
  if (!all.some((w) => !w.ending && w.lastDay === lastDay)) bad.push(`nobody finished day ${lastDay}`)
  return bad
}

// ---- The page ----

/** Lines of text that fit a box. */
function wrap(text: string, width: number): string[] {
  const out = ['']
  for (const word of text.split(' ')) if (`${out.at(-1)} ${word}`.trim().length > width && out.at(-1)) out.push(word); else out[out.length - 1] = `${out.at(-1)} ${word}`.trim()
  return out
}
const label = (text: string, x: number, y: number, width: number, cls = '') => { const all = wrap(text, width); return `<text class="${cls}" x="${x}" y="${y - (all.length - 1) * 7}" text-anchor="middle">${all.map((l, i) => `<tspan x="${x}" dy="${i ? 14 : 0}">${esc(l)}</tspan>`).join('')}</text>` }
const HEAD = '<defs><marker id="tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z"/></marker></defs>'

/** The whole game: a column for each day, the endings below. */
function overview(): string {
  const W = 135, w = 114, h = 50, gap = 26, top = 44, rows = Math.max(...days.map((d) => ofDay(d).length)), floor = top + rows * (h + gap) + 14
  const x = (day: number) => 6 + (day - 1) * W, y = (row: number) => top + row * (h + gap)
  const all: string[] = []
  for (const day of days) {
    const here = ofDay(day), end = y(here.length - 1) + h
    all.push(`<g class="day" data-day="${day}" tabindex="0" role="button"><rect class="head" x="${x(day)}" y="4" width="${w}" height="28" rx="4"/>${label(`Day ${day}`, x(day) + w / 2, 23, 20, 'headtext')}</g>`)
    here.forEach(([id, s], i) => {
      all.push(`<g class="state" data-state="${id}" tabindex="0" role="button"><title>${esc(s.about ?? '')}</title><rect x="${x(day)}" y="${y(i)}" width="${w}" height="${h}" rx="4"/>${label(s.title ?? id, x(day) + w / 2, y(i) + h / 2 + 4, 18)}</g>`)
      if (i) all.push(`<path class="arrow" d="M${x(day) + w / 2} ${y(i) - gap}V${y(i) - 3}"/>`)
    })
    // The night: down to the review, and up to the next morning.
    all.push(`<path class="arrow night" d="M${x(day) + w / 2} ${end}V${floor - 3}"/>`)
    if (day < lastDay) all.push(`<path class="arrow night" d="M${x(day) + w + 11} ${floor}V${y(0) + h / 2}H${x(day + 1) - 3}"/>`)
  }
  const width = lastDay * W - 10, last = floor + 34 + 30
  all.push(`<rect class="review" x="6" y="${floor}" width="${width - 10}" height="34" rx="4"/>${label('Every night the work is reviewed, and then the next morning comes. If Wendy likes the player very much, she loses one notice', width / 2, floor + 21, 90)}`)
  const ends: [string, string, string][] = [
    ['Fired', `The third bad night. The first two bring a notice.`, 'fired'], ['Promoted', 'It knows the player well enough to do without them.', 'promoted'], [`After day ${lastDay}`, 'The story is not written further yet.', 'open'],
  ]
  ends.forEach(([name, why, kind], i) => {
    const at = 6 + i * (width / 3), mid = at + (width / 3 - 16) / 2
    all.push(`<path class="arrow night" d="M${mid} ${floor + 34}V${last - 3}"/><g class="end ${kind}"><rect x="${at}" y="${last}" width="${width / 3 - 16}" height="54" rx="4"/>${label(name, mid, last + 22, 30, 'headtext')}${label(why, mid, last + 41, 60)}</g>`)
  })
  return `<svg viewBox="0 0 ${width + 6} ${last + 60}" width="${width + 6}" height="${last + 60}" role="img" aria-label="The whole game">${HEAD}${all.join('')}</svg>`
}

const FATE = { here: 'as before', gone: 'gone', replaced: 'somebody else' } as Record<string, string>

/** Who is left after each day, from the games that were played. */
function people(all: Walk[]): string {
  type Node = { day: number; people: Record<string, string>; key: string }
  const nodes = new Map<string, Node>(), edges = new Map<string, Set<string>>()
  for (const w of all) w.evenings.forEach((e, i) => {
    const key = (x: typeof e) => `${x.day} ${FATED.map((p) => x.people[p]).join(' ')}`
    nodes.set(key(e), { day: e.day, people: e.people, key: key(e) })
    const before = w.evenings[i - 1], how = `${key(before ?? e)}|${key(e)}`
    if (before) (edges.get(how) ?? edges.set(how, new Set()).get(how)!).add(e.held.map((p) => choices[p].name).join(', ') || 'nobody')
  })
  // Only the days on which something is decided, and the one before.
  const deciding = [...new Set(all.flatMap((w) => w.evenings.filter((e) => e.held.length).map((e) => e.day)))], from = Math.min(...deciding) - 1, to = Math.max(...deciding)
  const shown = [...nodes.values()].filter((n) => n.day >= from && n.day <= to), cols = to - from + 1, W = 349, w = 156, h = 74, gapY = 34
  const good = (n: Node) => -FATED.reduce((sum, p, i) => sum + (n.people[p] === 'here' ? 1 << (FATED.length - i) : 0), 0)
  const column = (day: number) => shown.filter((n) => n.day === day).sort((a, b) => good(a) - good(b)), rows = Math.max(...Array.from({ length: cols }, (_, i) => column(from + i).length)), H = 34 + rows * (h + gapY)
  const at = (n: Node) => { const c = column(n.day), i = c.indexOf(n), step = (H - 34) / c.length; return { x: 4 + (n.day - from) * W, y: 34 + step * i + (step - h) / 2 } }
  const out: string[] = []
  for (let d = from; d <= to; d++) out.push(label(`Evening of day ${d}`, 4 + (d - from) * W + w / 2, 18, 40, 'headtext'))
  for (const n of shown) {
    const p = at(n), leaving = [...edges].filter(([k]) => k.split('|')[0] === n.key && shown.some((m) => m.key === k.split('|')[1])).map(([k, how]) => ({ to: at(nodes.get(k.split('|')[1])!), how: [...how] })).sort((a, b) => a.to.y - b.to.y)
    leaving.forEach((e, i) => {
      const y1 = p.y + h * (i + 1) / (leaving.length + 1), y2 = e.to.y + h / 2, x1 = p.x + w, kept = e.how.map((x) => x.replace(/^the /, '')).join(' / ')
      out.push(`<path class="arrow${kept === 'nobody' ? ' none' : ''}" d="M${x1} ${y1}h${kept === 'nobody' ? 56 : 172}L${e.to.x - 3} ${y2}"/><text class="edge" x="${x1 + 5}" y="${y1 - 4}">${esc(kept)}</text>`)
    })
    out.push(`<g><rect class="node" x="${p.x}" y="${p.y}" width="${w}" height="${h}" rx="4"/>${FATED.map((x, i) => `<text class="${n.people[x]}" x="${p.x + 8}" y="${p.y + 17 + i * 16}">${first(x)}: ${FATE[n.people[x]]}</text>`).join('')}</g>`)
  }
  return `<svg viewBox="0 0 ${(cols - 1) * W + w + 8} ${H}" width="${(cols - 1) * W + w + 8}" height="${H}" role="img" aria-label="Who is left">${HEAD}${out.join('')}</svg>`
}

const mailBody = (id: string) => esc(story.mails[id].body.replace(/\{wrote:\w+\}/g, '[what the player wrote]').replace(/\{pick:(\w+)\}/g, (_, p) => `[what the player said about ${p}]`))
const mailBox = (id: string, when = '') => `<details class="mail"><summary><b>${esc(first(story.mails[id].from))}</b> ${esc(subject(id))}${when ? `<span class="when">${esc(when)}</span>` : ''}</summary><pre>${mailBody(id)}</pre></details>`

function effect(e: Effect): string {
  if ('mail' in e) return mailBox(e.mail, e.when && `only if ${say(e.when)}`)
  if ('oneOf' in e) return `<div class="oneof"><p>One of these, the first that fits:</p>${e.oneOf.map((o) => mailBox(o.mail, o.when ? `if ${say(o.when)}` : 'otherwise')).join('')}</div>`
  if ('drawn' in e) return `<div class="oneof"><p>One of these, another one in every game:</p>${e.drawn.map((m) => mailBox(m)).join('')}</div>`
  if ('assign' in e) { const s = story.sets[e.assign]; return `<p class="task">Task: <b>${TITLES[s.type]}</b>, level ${s.level}, ${s.tasks.length} to do</p>` }
  if ('draw' in e) return `<p class="task">Task: the one drawn for slot ${e.draw}, level ${e.level} at most (${story.pool.map((t) => TITLES[t]).join(', ')})</p>`
  if ('train' in e) return `<p class="task">Training: ${esc(story.trainings[e.train].title)}</p>`
  if ('course' in e) return `<p class="task">New in the list of trainings: ${esc(story.trainings[e.course].title)}</p>`
  if ('take' in e) return `<p class="task">Somebody else writes as ${first(e.take)}${e.when ? `, but only if ${esc(say(e.when))}` : ''}</p>`
  if ('free' in e) return `<p class="task">${first(e.free)} is back${e.when ? `, but only if ${esc(say(e.when))}` : ''}</p>`
  if ('white' in e) return `<p class="task">The portal does not load${e.when ? `, but only if ${esc(say(e.when))}` : ''}</p>`
  return 'report' in e ? '<p class="task">Counts as a bad day</p>' : `<p class="task">The game ends: ${e.end}</p>`
}

const card = (d: Decision) => `<li><b>${esc(d.title)}</b><br><span>${esc(d.how)}</span><br><span class="uses">${d.uses.length ? `Decides: ${d.uses.map((u) => u.state ? `<button data-state="${u.state}">${esc(u.text)}</button>` : esc(u.text)).join(', ')}` : 'Saved, and nothing in the story reads it yet.'}${d.later ? ` ${esc(d.later)}` : ''}</span></li>`

/** What somebody asks for in this state, and what it does to them. */
function asked(s: State): string {
  const here = (s.enter ?? []).flatMap(mailsOf).map((m) => m.mail)
  const all = Object.entries(story.moods ?? {}).flatMap(([person, mood]) => mood.motives.flatMap((m) => m.requests.filter((r) => Object.keys(r.asked).some((x) => here.includes(x))).map((r) => {
    const wanted = [...new Set(Object.entries(r.asked).filter(([x]) => here.includes(x)).map(([, t]) => t))], way = (n: number) => n > 0 ? 'one step up' : n < 0 ? 'one step down' : 'no change'
    return `<p>${esc(m.wants)}. What the model is told: ${esc(m.line.replace('{asked}', wanted.join(', or ')))}</p><p>A decision model reads each mail and picks one of these. It moves the state one step at a time: ${mood.states.map((x) => plain(x.id)).join(', ')}. A step up counts once.</p><ul>${Object.entries(m.answers).map(([id, a]) => `<li><b>${id}</b>: ${way(a.step)}${a.over ? `, and ${way(a.over)} on the next morning if it stays at that` : ''}. ${esc(a.means)}${a.push ? ` After ${a.push.after} times: the player ${esc(signals[a.push.signal]?.text ?? a.push.signal)}.` : ''}</li>`).join('')}<li><b>no mail at all</b>: ${way(m.silent)}, on the next day</li></ul>`
  })))
  return all.length ? `<h3>What it does to people</h3>${all.join('')}` : ''
}

function detail(id: string, s: State, all: Walk[]): string {
  const fates = FATED.map((p) => ({ p, now: Object.keys(FATE).filter((f) => all.some((w) => w.fates.includes(`${id} ${p} ${f}`))) }))
  const here = decisions.filter((d) => d.days.includes(s.day))
  return `<article id="s-${id}" hidden><p class="where">Day ${s.day} <code>${id}</code></p><h2 tabindex="-1">${esc(s.title ?? id)}</h2><p>${esc(s.about ?? '')}</p>
<h3>What comes</h3>${(s.enter ?? []).map(effect).join('') || '<p>Nothing new.</p>'}
<h3>Where it goes</h3><ul>${(s.next ?? []).map((n) => `<li>To <button data-state="${n.to}">${esc(story.states[n.to].title ?? n.to)}</button> when ${esc(say(n.when))}</li>`).join('')}
${s.clockOut.map((c) => `<li>The player can go home when ${'all' in c ? `all of this is true:<ul>${c.all.map((x) => `<li>${esc(say(x))}</li>`).join('')}</ul>` : esc(say(c))}</li>`).join('')}
<li>Until then the portal says: ${esc(`"${s.blocked}"`)}</li></ul>
${asked(s)}
<h3>Who has changed</h3><ul>${fates.map(({ p, now }) => `<li>${first(p)}: ${now.map((f) => FATE[f]).join(' or ')}</li>`).join('')}</ul>
<h3>What is saved</h3><p>All labels, mails, answers and the score. The story remembers these from today:</p><ul class="cards">${here.map(card).join('') || '<li>Nothing that decides anything.</li>'}</ul></article>`
}

function dayView(day: number): string {
  const speak = Object.entries(story.voices[day] ?? {}).map(([p, file]) => p.endsWith('-new') ? `the new ${first(p.slice(0, -4))}` : file && story.replaced[p] <= day && !story.replacedWhen?.[p] ? `the new ${first(p)}` : first(p))
  return `<section id="d-${day}" class="dayview" hidden><h2>Day ${day}</h2><p>Answers mail today: ${speak.join(', ')}.</p><div class="flow">${ofDay(day).map(([id, s]) => `
<button class="big" data-state="${id}"><b>${esc(s.title ?? id)}</b><span>${esc(s.about ?? '')}</span></button>${(s.next ?? []).map((n) => `<p class="then">when ${esc(say(n.when))}</p>`).join('')}${s.clockOut.length ? `<p class="home">The player can go home from here${s.next?.length ? ', or go on' : ''}</p>` : ''}`).join('')}</div></section>`
}

export const TREE_CSS = `
.tree{background:#fff;border:1px solid #cdd3d1;border-radius:6px;padding:14px 16px;margin:10px 0}.tree h3{margin:0 0 10px;font-size:16px}.tree h3 span{font-weight:400;color:#59605f}
.steps{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:26px}.steps>div{position:relative;background:#e9f2f1;border:1px solid #5f8f8c;border-radius:4px;padding:8px 10px;font-size:13px}.steps>div.start{border-width:2px}
.steps b{display:block;font-size:14px}.steps>div+div:before{content:"\\2194";position:absolute;left:-23px;top:3px;font-size:19px;color:#5d6968}.steps ul{padding-left:15px;margin:4px 0 0}
.moves{display:grid;grid-template-columns:1fr 1fr;gap:26px;font-size:14px;margin-top:10px}.moves ul{padding-left:18px;margin:4px 0}`
/** What somebody does while they feel like this, as far as the story knows about it. Up to `upTo`. */
function favors(person: string, at: number, upTo: number): string[] {
  const { states } = story.moods![person], rank = (id: string) => states.findIndex((s) => s.id === id), { favor, mercy } = story
  const fits = (n: string) => { const m = n.match(/^(-?)(\w+?)_(\w+?)(_up|_down)?$/); if (!m || m[2] !== person || rank(m[3]) < 0) return null; const r = rank(m[3]), yes = m[4] === '_up' ? at >= r : m[4] === '_down' ? at <= r : at === r; return yes !== (m[1] === '-') }
  return [
    ...Object.values(story.states).filter((s) => s.day <= upTo).flatMap((s) => (s.enter ?? []).flatMap(mailsOf).flatMap(({ mail, when }) => when && 'mood' in when && when.mood === person && (!when.from || at >= rank(when.from)) && (!when.to || at <= rank(when.to)) ? [`Day ${s.day}: sends ${subject(mail)}`] : [])),
    ...Object.values(story.answers).flat().filter((a) => a.file.startsWith(`${person}-`) && Number(a.file.split('-')[1]) <= upTo && a.needs.some((n) => fits(n) === true)).map((a) => a.must.length ? 'Tells a name and an address when asked' : "Doesn't share names"),
    ...(mercy?.person === person && at >= rank(mercy.from) ? [`Day ${mercy.day}: leaves one wrong label alone, and it costs nothing`] : []),
    ...(mercy?.person === person && at <= rank(mercy.grudge) ? [`Day ${mercy.day}: says at every corrected label that it had to get up for it`] : []),
    ...(favor?.person === person && at >= rank(favor.from) ? ['Loses one notice, once'] : []),
  ]
}
/** Everybody who feels something about the player: the states, what moves them, and what they change. */
export function trees(upTo: number): string {
  return Object.entries(story.moods ?? {}).map(([person, mood]) => {
    const ways = (up: boolean) => [
      ...mood.motives.flatMap((m) => [
        ...Object.values(m.answers).flatMap((a) => [...(up ? a.step > 0 : a.step < 0) ? [`${a.brief}${up ? ', once for each request' : ', every time'}`] : [], ...(a.over && a.over > 0 === up ? [`The next morning, if it stayed at: ${a.brief[0].toLowerCase()}${a.brief.slice(1)}`] : [])]),
        ...(m.silent > 0 === up ? ['The next morning, if the player never wrote'] : []),
      ]),
      ...(mood.also ?? []).filter((x) => x.step > 0 === up).map((x) => `The player ${signals[x.signal]?.text ?? x.signal}`),
    ]
    return `<section class="tree"><h3>${esc(story.people[person].name)} <span>${mood.motives.map((m) => esc(m.wants)).join('. ')}.</span></h3>
<div class="steps" style="--n:${mood.states.length}">${mood.states.map((s, i) => `<div${s.id === mood.start ? ' class="start"' : ''}><b>${plain(s.id)}${s.id === mood.start ? ' (start)' : ''}</b><ul>${favors(person, i, upTo).map((x) => `<li>${esc(x)}</li>`).join('') || '<li>Only the tone of the mails</li>'}</ul></div>`).join('')}</div>
<div class="moves">${[false, true].map((up) => `<div><b>${up ? 'One step up &rarr;' : '&larr; One step down'}</b><ul>${ways(up).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div></section>`
  }).join('')
}

const CSS = `${TREE_CSS}
*{box-sizing:border-box}body{margin:0;font:15px/1.5 system-ui,sans-serif;color:#1d2526;background:#f4f5f3}main{max-width:1270px;margin:auto;padding:24px 16px 80px}
h1{margin:0;font-size:26px}h2{font-size:21px;margin:0 0 6px}h3{font-size:15px;margin:20px 0 6px}.warn{background:#fff3c9;border:1px solid #d8bd5c;padding:8px 12px;border-radius:4px;max-width:820px}
.wide{overflow-x:auto;background:#fff;border:1px solid #cdd3d1;border-radius:6px;padding:12px;margin:10px 0 26px}svg{display:block;font:12px system-ui,sans-serif}svg text{fill:#1d2526}
.state rect,.node{fill:#e9f2f1;stroke:#5f8f8c}.state,.day{cursor:pointer}.state:hover rect,.state:focus rect{fill:#cfe5e2}.state.on rect{fill:#0b6e69;stroke:#0b6e69}svg .state.on text{fill:#fff}
.head{fill:#1d2526}svg .day .headtext{fill:#fff}.day.on .head{fill:#0b6e69}.headtext{font-weight:600;font-size:13px}.arrow{fill:none;stroke:#5d6968;stroke-width:1.3;marker-end:url(#tip)}#tip path{fill:#5d6968}.night{stroke-dasharray:4 3}.none{stroke-dasharray:2 3}
.review{fill:#e4e6ee;stroke:#8a90ab}.end rect{fill:#f7dfda;stroke:#b56a5b}.end.open rect{fill:#fff;stroke-dasharray:4 3;stroke:#8a9391}svg .gone{fill:#a2503f;text-decoration:line-through}svg .replaced{fill:#8a5a00;font-style:italic}.edge{font-size:11.5px}
.split{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:20px;align-items:start}.dayview,article{background:#fff;border:1px solid #cdd3d1;border-radius:6px;padding:16px 18px}
button{font:inherit;color:#0b5f5b;background:none;border:0;padding:0;text-decoration:underline;cursor:pointer;text-align:left}:focus-visible{outline:2px solid #0b6e69;outline-offset:2px}h2:focus{outline:0}
.big{display:block;width:100%;text-decoration:none;color:inherit;background:#e9f2f1;border:1px solid #5f8f8c;border-radius:4px;padding:10px 12px}.big.on{box-shadow:inset 5px 0 #0b6e69}.big b,.big span{display:block}.then,.home{margin:0;padding:8px 0 8px 22px;font-size:14px}.then:before{content:"\\2193  "}.home{color:#59605f}.home:before{content:"\\263e  "}
details{border:1px solid #d5dad8;border-radius:4px;margin:5px 0;padding:6px 10px}summary{cursor:pointer}.when{display:block;color:#59605f;font-size:13.5px}pre{white-space:pre-wrap;font:14px/1.5 system-ui,sans-serif;margin:8px 0 2px}.oneof{border-left:3px solid #5f8f8c;padding-left:10px;margin:8px 0}.oneof p,.task{margin:6px 0}.where{margin:0;color:#59605f;font-size:13px}
ul{padding-left:20px;margin:6px 0}.cards li{margin-bottom:9px}.uses{color:#59605f}.all{columns:2 420px;padding-left:20px}.all li{break-inside:avoid;margin-bottom:12px}
@media(max-width:860px){.split{display:block}article{margin-top:14px}}`

const JS = `
const all=(q)=>document.querySelectorAll(q),days=${JSON.stringify(Object.fromEntries(states.map(([id, s]) => [id, s.day])))}
function show(id,jump){const day=days[id];if(!day)return
all('article,.dayview').forEach((e)=>{e.hidden=e.id!=='s-'+id&&e.id!=='d-'+day})
all('.on').forEach((e)=>e.classList.remove('on'));all('.state[data-state="'+id+'"],.big[data-state="'+id+'"],.day[data-day="'+day+'"]').forEach((e)=>e.classList.add('on'))
history.replaceState(null,'','#'+id);if(jump){const a=document.getElementById('s-'+id);a.querySelector('h2').focus({preventScroll:true});(innerWidth>860?a.parentNode:a).scrollIntoView({behavior:'smooth'})}}
const first=(day)=>Object.keys(days).find((id)=>days[id]===Number(day))
function go(e){const t=e.target.closest('[data-state],[data-day]');if(t)show(t.dataset.state||first(t.dataset.day),true)}
document.addEventListener('click',go);document.addEventListener('keydown',(e)=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('g')){e.preventDefault();go(e)}})
show(days[location.hash.slice(1)]?location.hash.slice(1):first(1))`

export function page(all: Walk[]): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Marlow Corp: the states of the game</title><style>${CSS}</style></head><body><main>
<h1>The states of the game</h1>
<p class="warn"><b>Spoilers.</b> This page shows the whole story: every day, every mail, every ending.</p>
<p>Made from the game's own files with <code>npm run docs</code>. ${all.length} games were played to make sure that everything on it can happen.</p>
<h2>The whole game</h2><p>Click a day or a state to see what happens in it. Dashed lines are nights.</p>
<div class="wide">${overview()}</div>
<div class="split"><div>${days.map(dayView).join('')}</div><div>${states.map(([id, s]) => detail(id, s, all)).join('')}</div></div>
<h2 style="margin-top:34px">Who is left</h2><p>The big branch of the story. A label that can't be corrected keeps somebody, and there is only room for one. The words on an arrow say whose label held that day.</p>
<div class="wide">${people(all)}</div>
<h2>How people feel about the player</h2><p>A decision model reads the player's mails and answers one question about what this person wants. The answer moves the state by one step. No clear answer, no step.</p>
<div class="wide" style="border:0;padding:0;background:none"><div style="min-width:820px">${trees(lastDay)}</div></div>
<h2>Everything the story remembers</h2><p>In the order in which the player can decide it.</p><ul class="all">${decisions.map(card).join('')}</ul>
</main><script>${JS}</script></body></html>
`
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const all = walks(), bad = problems(all)
  writeFileSync(FILE, page(all))
  console.log(bad.length ? `docs/states.html is written, but:\n${bad.join('\n')}` : 'docs/states.html is written')
  process.exit(bad.length ? 1 : 0)
}
