// A floor of the "Lights out" task: which rooms are dark, and what a dark room says.
// "P" somebody is working there, "." empty, "o" empty and dark from the start.
export type FloorMap = string[]

export const isBusy = (map: FloorMap, room: number) => map.join('')[room] === 'P'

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

/**
 * Plays like a careful person: only switches off what must be empty. Null if that isn't enough.
 * Otherwise how often it had to compare two rooms, which is what makes a floor hard.
 */
export function solve(map: FloorMap): number | null {
  const off: number[] = [], busy = new Set<number>()
  let hard = 0
  while (!isDone(map, off)) {
    const dark = darkRooms(map, off)
    const rules = [...dark].map((r) => {
      const open = around(map, r).filter((n) => !dark.has(n))
      return { rooms: open.filter((n) => !busy.has(n)), n: count(map, r) - open.filter((n) => busy.has(n)).length }
    }).filter((r) => r.rooms.length)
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
