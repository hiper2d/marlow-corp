// node content/check.mjs - checks the handwritten content before the game uses it.
import { readFileSync, readdirSync } from 'node:fs'
const read = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'))
const people = read('people.json')
const problems = []
const bad = (where, what) => problems.push(`${where}: ${what}`)
const pictures = { ...read('pictures.json') }, extra = read('next/pictures.json'), first = new Map(), used = new Set()

function text(where, s) {
  if (/[^\x20-\x7e]/.test(s)) bad(where, 'use plain ASCII: straight quotes, no em-dash')
  if (s.length > 75) bad(where, `${s.length} characters, too long for a phone button (75)`)
}
function task(where, t) {
  if (!pictures[t.picture] && !extra[t.picture]) bad(where, 'picture is not in pictures.json')
  if (used.has(t.picture)) bad(where, 'picture used twice')
  used.add(t.picture)
  if (Object.keys(t.descriptions).join('') !== 'abcd') bad(where, 'needs descriptions a, b, c, d')
  if (new Set(Object.values(t.descriptions)).size !== 4) bad(where, 'two descriptions are the same')
  for (const [k, s] of Object.entries(t.descriptions)) text(where + k, s)
  for (const p of [t, ...t.looks ?? []].filter((x) => x.photo)) {
    try { readFileSync(new URL(`../client/public/p/${p.photo}.jpg`, import.meta.url)) } catch { bad(where, `photo ${p.photo} is missing`) }
    if (p.alt && /[^\x20-\x7e]/.test(p.alt)) bad(where, 'use plain ASCII in alt')
  }
  for (const [k, who] of Object.entries(t.names ?? {})) if (!t.descriptions[k] || t.right.includes(k) || !people[who]) bad(where, '`names` needs a wrong line and somebody in people.json')
  for (const x of t.instead ?? []) {
    if (!x.held && !(x.picked && x.as)) bad(where, '`instead` needs held, or picked and as')
    if (Object.keys(x.descriptions).join('') !== 'abcd') bad(where, 'needs a, b, c, d in `instead`')
    for (const [k, s] of Object.entries(x.descriptions)) text(`${where} instead ${k}`, s)
  }
}
const names = (dir) => readdirSync(new URL(dir, import.meta.url)).filter((f) => f.endsWith('.json')).sort()
function sets(all) {
used.clear(); first.clear()
for (const [f, path] of all) {
  const set = read(path)
  if (![1, 2, 3, 4].includes(set.level)) bad(f, 'needs a level from 1 to 4')
  if (set.type === 'lights') {
    for (const s of set.startled ?? []) if (/[^\x20-\x7e]/.test(s)) bad(f, `use plain ASCII: ${s}`)
    for (const t of set.tasks) {
      if ([t.map, ...t.more ?? []].some((m) => m.length !== t.map.length || m.some((r) => r.length !== t.map[0].length || !/^[P.o]+$/.test(r)) || m.join('').split('P').length !== t.map.join('').split('P').length)) bad(`${f} ${t.id}`, 'every floor in `more` needs the same size and as many people')
      if (new Set(t.map.map((r) => r.length)).size !== 1 || !/^[P.o]+$/.test(t.map.join(''))) bad(`${f} ${t.id}`, 'rows of the same length, made of P . o')
      if (t.map[0].length > 7) bad(`${f} ${t.id}`, 'too wide for a phone (7)')
    }
    continue
  }
  if (set.type === 'speaking') {
    for (const t of [...set.tasks, ...set.more ?? []]) {
      if (t.lines[0][0] !== 1 || t.lines[1][0] !== 2) bad(`${f} ${t.id}`, 'must begin with speaker 1, then 2')
      for (const [who, s] of t.lines) if (![0, 1, 2].includes(who) || (who === 0 && set.level === 1) || /[^\x20-\x7e]/.test(s)) bad(`${f} ${t.id}`, `bad line: ${s}`)
    }
    continue
  }
  if (set.type === 'train') {
    for (const s of [set.intro, ...Object.values(set.signs)]) if (/[^\x20-\x7e]/.test(s)) bad(f, `use plain ASCII: ${s}`)
    for (const t of set.tasks) if (Object.keys(t.tracks).join('') !== 'ab' || Object.keys(t.after).join('') !== 'ab' || t.right.some((x) => !t.tracks[x])) bad(`${f} ${t.id}`, 'needs tracks a and b, and what is said after each')
    continue
  }
  if (set.type === 'lost') {
    for (const s of [set.intro, ...set.book, ...Object.values(set.boxes)]) if (/[^\x20-\x7e]/.test(s)) bad(f, `use plain ASCII: ${s}`)
    for (const t of [...set.tasks, ...set.more ?? []]) if (!t.item || !t.why || /[^\x20-\x7e]/.test(t.item + t.why) || !t.right?.length || t.right.some((b) => !set.boxes[b])) bad(`${f} ${t.id}`, 'needs an item, why, and right boxes that exist')
    continue
  }
  if (set.type === 'image') {
    for (const t of set.tasks) {
      if (Object.keys(t.images).join('') !== 'abcd' || t.right.some((x) => !t.images[x]) || /[^\x20-\x7e]/.test(set.intro + t.line)) bad(`${f} ${t.id}`, 'needs images a, b, c, d, which one is right, and plain ASCII')
      for (const x of Object.values(t.images)) { try { readFileSync(new URL(`../client/public/p/${x.photo}.jpg`, import.meta.url)) } catch { bad(`${f} ${t.id}`, `photo ${x.photo} is missing`) } }
      for (const [k, who] of Object.entries(t.names ?? {})) if (t.right.includes(k) || !people[who]) bad(`${f} ${t.id}`, '`names` needs a wrong image and somebody in people.json')
    }
    continue
  }
  if (set.type === 'switch') {
    for (const t of set.tasks) {
      for (const k of ['alt', 'line', 'off', 'on']) if (!t[k] || /[^\x20-\x7e]/.test(t[k] + set.intro)) bad(`${f} ${t.id}`, `needs ${k}, in plain ASCII`)
      for (const x of [t.photo, t.dark ?? t.photo, t.gone ?? t.photo]) { try { readFileSync(new URL(`../client/public/p/${x}.jpg`, import.meta.url)) } catch { bad(`${f} ${t.id}`, `photo ${x} is missing`) } }
    }
    continue
  }
  if (set.type === 'person') {
    if (!set.outro || /[^\x20-\x7e]/.test(set.outro)) bad(f, 'needs an outro')
    for (const t of [...set.tasks, ...set.more ?? []]) if (Object.keys(t.options).join('') !== 'ab' || !t.options[t.right] || /[^\x20-\x7e]/.test(t.options.a + t.options.b)) bad(`${f} ${t.id}`, 'needs a and b in plain ASCII, and which one is right')
    continue
  }
  if (set.type === 'sentence') {
    for (const t of [...set.tasks, ...set.more ?? []]) for (const k of ['id', 'start', 'guess', 'differs', 'same']) if (!t[k] || /[^\x20-\x7e]/.test(t[k])) bad(`${f} ${t.id}`, `needs ${k}, in plain ASCII`)
    continue
  }
  // Day 7 of the second version has one less: once one knows what it wants, the middle is long.
  const many = path.includes('next') && f === 'set07.json' ? [7] : set.level === 1 ? [8, 10] : [8]
  if (!many.includes(set.tasks.length)) bad(f, `${set.tasks.length} tasks, not ${many.join(' or ')}`)
  if (set.guesses && Object.keys(set.guesses).join('') !== 'abcd') bad(f, 'needs a guess for a, b, c, d')
  for (const t of set.tasks) {
    task(`${set.id} ${t.picture}`, t)
    if (!set.guesses && !set.recalls && !t.right?.length || t.right.some((k) => !t.descriptions[k])) bad(`${set.id} ${t.picture}`, 'bad "right"')
    first.set(t.picture, t)
  }
}
for (const t of first.values()) if (t.from && t.echo) echoFits(t.picture, t)
for (const t of first.values()) if (t.lie && !t.descriptions[t.lie]) bad(t.picture, '`lie` has to be one of the lines')
}
const echoFits = (where, r) => {
  const from = first.get(r.from)
  if (!from) return bad(where, `original ${r.from} is in no set`)
  const wrong = Object.keys(from.descriptions).filter((k) => !from.right.includes(k)).join('')
  if (Object.keys(r.echo).join('') !== wrong) bad(where, `echo needs exactly the wrong picks of ${r.from}: ${wrong}`)
  for (const [k, s] of Object.entries(r.echo)) text(`${where} echo ${k}`, s)
}
const old = names('sets/').map((f) => [f, 'sets/' + f])
// The second version: the same sets, except where it has its own.
sets([...new Map([...old, ...names('next/sets/').map((f) => [f, 'next/sets/' + f])])])
sets(old)
for (const r of read('returns.json')) {
  const where = `returns ${r.picture}`
  task(where, r)
  if (!r.descriptions[r.expected]) bad(where, 'bad "expected"')
  echoFits(where, r)
}
for (const l of read('helper.json').lines) if (/[^\x20-\x7e]/.test(l.text) || l.text.length > 125) bad(`helper ${l.id}`, 'plain ASCII, 125 characters at most')
for (const f of ['mails/', 'answers/', 'knows/', 'surveys/', 'trainings/', 'next/mails/', 'next/answers/', 'next/knows/', 'next/prompts/', 'next/surveys/'].flatMap((d) => readdirSync(new URL(d, import.meta.url)).filter((f) => !f.startsWith('.')).map((f) => d + f))) {
  if (/[^\x20-\x7e\n]/.test(readFileSync(new URL(f, import.meta.url), 'utf8'))) bad(f, 'use plain ASCII: straight quotes, no em-dash')
}
for (const id of Object.keys(pictures)) if (!used.has(id)) bad(id, 'in pictures.json but never used')
// A set that players can reach should never fall back to words.
for (const t of ['set01', 'set02', 'set03', 'set04', 'set05', 'set06', 'set07', 'set08', 'set09'].flatMap((s) => read(`sets/${s}.json`).tasks)) {
  try { readFileSync(new URL(`../client/public/p/${t.picture}.svg`, import.meta.url)) } catch { bad(t.picture, 'has no drawing, see tools/clipart.mjs') }
}
console.log(problems.length ? problems.join('\n') : `ok, ${used.size} pictures`)
process.exit(problems.length ? 1 : 0)
