// node test/points.ts [games]: how the score goes in the second version, for players with a share of wrong labels, who name a colleague every day or never. No model, nothing is saved.
import { HOLD } from '../server/ai.ts'
import { createEngine } from '../server/engine.ts'
import { next } from '../server/next.ts'
import { workDay } from './bot.ts'

const GAMES = Number(process.argv[2] ?? 60), sets = Object.values(next.sets)
const right = new Map<string, string>(sets.flatMap((s) => s.type === 'picture' ? s.tasks.map((t): [string, string] => [t.picture, t.right[0]]) : []))
const pairs = new Map<string, string>(sets.flatMap((s) => s.type === 'person' ? [...s.tasks, ...s.more ?? []].map((t): [string, string] => [t.id, t.right]) : s.type === 'image' ? s.tasks.map((t): [string, string] => [t.id, t.right[0]]) : s.type === 'switch' ? s.tasks.map((t): [string, string] => [t.id, 'off']) : []))
for (const wrong of [0, .25, .4]) for (const naming of [false, true]) {
  const ends: number[] = [], fired: number[] = []; let notices = 0, paid = 0
  for (let g = 0; g < GAMES; g++) {
    const e = createEngine(next, Math.random, Date.now, HOLD), p = e.start(), miss = () => Math.random() < wrong
    const other = (r: string) => [...'abcd'].filter((x) => x !== r)[Math.floor(Math.random() * 3)]
    const engine = { ...e, act: (q: typeof p, a: Parameters<typeof e.act>[1]) => e.act(q, a.type === 'pick' ? { ...a, description: miss() ? other(right.get(a.picture)!) : right.get(a.picture)! } : a.type === 'choose' && !miss() ? { ...a, option: pairs.get(a.pair) ?? a.option } : a) }
    for (;;) {
      if (naming) e.act(p, { type: 'sendMail', key: `points-${g}-${p.run.day}`, to: 'aldous.w', subject: 'Hello', body: 'Do you know Gordon?' })
      if (!workDay(engine, p, () => 'a') || p.run.ending || p.run.day === 7) break
      e.act(p, { type: 'clockIn' })
      if (p.run.ending) break
    }
    if (p.run.ending) fired.push(p.run.day); else ends.push(p.run.quality)
    notices += p.run.notices; paid += (p.run.names ?? []).reduce((n, x) => n + x.cost, 0)
  }
  ends.sort((a, b) => a - b)
  console.log(`${wrong * 100}% wrong, ${naming ? 'names somebody every day' : 'names nobody'}: fired ${fired.length} of ${GAMES}, score on day 7 ${ends[0]} to ${ends.at(-1)}, middle ${ends[Math.floor(ends.length / 2)]}, notices ${(notices / GAMES).toFixed(1)}, paid ${(paid / GAMES).toFixed(0)}`)
}
