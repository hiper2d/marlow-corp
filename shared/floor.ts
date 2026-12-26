// A floor of the "Lights out" task: which rooms are dark, and what a dark room says.
// "P" somebody is working there, "." empty, "o" empty and dark from the start.
export type FloorMap = string[]

export const isBusy = (map: FloorMap, room: number) => map[Math.floor(room / map[0].length)]?.[room % map[0].length] === 'P'

/** The up to eight rooms around one. */
export function around(map: FloorMap, room: number): number[] {
  const w = map[0].length, x = room % w, y = Math.floor(room / w), found: number[] = []
  for (let b = y - 1; b <= y + 1; b++) for (let a = x - 1; a <= x + 1; a++) {
    if ((a !== x || b !== y) && a >= 0 && a < w && b >= 0 && b < map.length) found.push(b * w + a)
  }
  return found
}
export const count = (map: FloorMap, room: number) => around(map, room).filter((r) => isBusy(map, r)).length

/** All dark rooms after these were switched off. Around a zero everything goes dark by itself. */
export function darkRooms(map: FloorMap, off: number[]): Set<number> {
  const dark = new Set<number>()
  const todo = [...off, ...[...map.join('')].flatMap((c, i) => c === 'o' ? [i] : [])]
  for (let r = todo.pop(); r !== undefined; r = todo.pop()) {
    if (dark.has(r) || isBusy(map, r)) continue
    dark.add(r)
    if (count(map, r) === 0) todo.push(...around(map, r))
  }
  return dark
}

export const isDone = (map: FloorMap, off: number[]) => darkRooms(map, off).size === [...map.join('')].filter((c) => c !== 'P').length

/** How many steps two rooms are apart, corners included. */
export const apart = (map: FloorMap, a: number, b: number) => {
  const w = map[0].length
  return Math.max(Math.abs(a % w - b % w), Math.abs(Math.floor(a / w) - Math.floor(b / w)))
}

/**
 * The floor with only one person on it, the player: everything that is as far from them as the farthest light goes dark, and the room they pressed.
 * The other porter comes one room closer. Nothing goes dark by itself here. `at` is null before he has come.
 */
export function closeIn(map: FloorMap, off: number[], room: number, at: number | null): { off: number[]; porter: number } {
  const all = [...map.join('')].map((_, i) => i), you = all.find((r) => isBusy(map, r))!
  const lit = all.filter((r) => r !== you && !off.includes(r)), far = Math.max(...lit.map((r) => apart(map, r, you)))
  const dark = [...off, ...lit.filter((r) => r === room || apart(map, r, you) === far)]
  const ways = (at === null ? dark.filter((r) => apart(map, r, you) === far) : [at, ...around(map, at)]).filter((r) => dark.includes(r))
  return { off: dark, porter: ways.sort((a, b) => apart(map, a, you) - apart(map, b, you) || (at === null ? 0 : apart(map, a, at) - apart(map, b, at)) || a - b)[0] }
}

/** What the dark rooms say: so many people in these lit rooms, without those we know. */
const numbers = (map: FloorMap, dark: Set<number>, busy: Set<number>, hidden?: number) => [...dark].filter((r) => r !== hidden).map((r) => {
  const open = around(map, r).filter((n) => !dark.has(n))
  return { rooms: open.filter((n) => !busy.has(n)), n: count(map, r) - open.filter((n) => busy.has(n)).length }
}).filter((r) => r.rooms.length)

/** A room that must be empty, by what the player can see. Null if nothing on the floor proves one. `hidden` is a dark room whose number can't be read. */
export function safeRoom(map: FloorMap, off: number[], seen: number[], hidden?: number): number | null {
  const dark = darkRooms(map, off), busy = new Set(seen)
  for (;;) {
    const rules = numbers(map, dark, busy, hidden)
    // The whole number first, then what is left after taking a smaller one out of it.
    const parts = [...rules, ...rules.flatMap((a) => rules.filter((b) => a !== b && a.rooms.every((r) => b.rooms.includes(r)))
      .map((b) => ({ rooms: b.rooms.filter((r) => !a.rooms.includes(r)), n: b.n - a.n })))].filter((r) => r.rooms.length)
    const safe = parts.find((r) => r.n === 0)
    if (safe) return safe.rooms[0]
    const full = parts.find((r) => r.n === r.rooms.length)
    if (!full) return null
    full.rooms.forEach((r) => busy.add(r))
  }
}

/**
 * Plays like a careful person: only switches off what must be empty. Null if that isn't enough.
 * Otherwise how often it had to compare two rooms, which is what makes a floor hard.
 */
export function solve(map: FloorMap, start: number[] = []): number | null {
  const off = [...start], busy = new Set<number>()
  let hard = 0
  while (!isDone(map, off)) {
    const dark = darkRooms(map, off)
    const rules = numbers(map, dark, busy)
    const learn = (rooms: number[], n: number) => {
      if (rooms.length && n === 0) { off.push(...rooms); return true }
      if (rooms.length && n === rooms.length) { rooms.forEach((r) => busy.add(r)); return true }
      return false
    }
    if (rules.filter((r) => learn(r.rooms, r.n)).length) continue
    const step = rules.some((a) => rules.some((b) => a !== b && a.rooms.every((r) => b.rooms.includes(r)) && learn(b.rooms.filter((r) => !a.rooms.includes(r)), b.n - a.n)))
    if (!step) return null
    hard++
  }
  return hard
}

/**
 * Somebody gets up and sits down in another lit room, next to a dark one, so that a number the player has read changes.
 * `seen` are people the player has met; they stay. Null if no move leaves a floor that can be solved without guessing.
 */
export function moveSomebody(map: FloorMap, off: number[], seen: number[]): FloorMap | null {
  const dark = darkRooms(map, off), rooms = [...map.join('')], w = map[0].length
  const lit = rooms.flatMap((_, i) => dark.has(i) ? [] : [i])
  const near = (r: number) => around(map, r).filter((n) => dark.has(n)).length
  const people = lit.filter((r) => rooms[r] === 'P' && !seen.includes(r)).sort((a, b) => near(b) - near(a))
  for (const from of people) for (const to of around(map, from).filter((r) => lit.includes(r) && rooms[r] !== 'P')) {
    const next = [...rooms]
    next[from] = '.'; next[to] = 'P'
    const moved = map.map((_, y) => next.slice(y * w, y * w + w).join(''))
    // Nothing may go dark by itself, and something the player sees has to change.
    if (darkRooms(moved, [...dark]).size !== dark.size || ![...dark].some((r) => count(map, r) !== count(moved, r))) continue
    if (solve(moved, [...dark]) !== null) return moved
  }
  return null
}

/**
 * A 1 falls out of its dark room, because the person it counted is gone. Their light goes out by itself.
 * Never somebody the player has met. Null if no 1 can fall and leave a floor that can be solved without guessing.
 */
export function dropNumber(map: FloorMap, off: number[], seen: number[]): { map: FloorMap; room: number } | null {
  const dark = darkRooms(map, off), w = map[0].length
  const changed = (person: number) => around(map, person).filter((r) => dark.has(r)).length
  const ones = [...dark].filter((r) => count(map, r) === 1).map((room) => ({ room, person: around(map, room).find((r) => isBusy(map, r))! }))
    .filter((o) => !seen.includes(o.person))
    // The fewer other numbers change, the clearer it is. Then the longest way down.
    .sort((a, b) => changed(a.person) - changed(b.person) || a.room - b.room)
  for (const { room, person } of ones) {
    const next = map.map((row, y) => y === Math.floor(person / w) ? row.slice(0, person % w) + '.' + row.slice(person % w + 1) : row)
    if (!isDone(next, [...dark]) && solve(next, [...dark]) !== null) return { map: next, room }
  }
  return null
}

/**
 * The other porter takes one step through the dark rooms, towards the room `to`. He stands on a number, so he never stops where that one is needed:
 * the player can always work out an empty room from the others. `at` is null before he has come. Then he comes in as far away as he can.
 */
export function stepPorter(map: FloorMap, off: number[], seen: number[], at: number | null, to: number): number {
  const dark = darkRooms(map, off), w = map[0].length
  const far = (r: number) => Math.max(Math.abs(r % w - to % w), Math.abs(Math.floor(r / w) - Math.floor(to / w)))
  const fits = (r: number) => isDone(map, off) || safeRoom(map, off, seen, r) !== null
  const near = (rooms: number[]) => rooms.filter((r) => dark.has(r)).sort((a, b) => far(a) - far(b) || a - b)
  const ways = at === null ? near([...dark]).reverse() : near([...around(map, at), at])
  return ways.find(fits) ?? near([...dark]).find(fits) ?? at ?? ways[0]
}
