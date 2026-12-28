// Lights out: switch off the empty rooms. The rules of a floor are in shared/floor.ts, here is what happens on it.
import type { Floor } from '../../shared/types.ts'
import { apart, around, closeIn, count, darkRooms, dropNumber, isBusy, isDone, moveSomebody, safeRoom, stepPorter, type FloorMap } from '../../shared/floor.ts'
import type { FloorText, LightsSet } from '../content.ts'
import type { Run, SavedFloor } from '../types.ts'
import type { Kind, Tools } from './kind.ts'

/** One of the floors written for this place, maybe mirrored. */
export function layout(f: FloorText, seed: number): FloorMap {
  const all = [f.map, ...f.more ?? []], map = all[(seed >>> 2) % all.length]
  const wide = seed & 1 ? map.map((row) => [...row].reverse().join('')) : map
  return seed & 2 ? [...wide].reverse() : wide
}

const floorOf = (run: Run, f: FloorText) => {
  const saved: SavedFloor = run.floors[f.id] ?? { off: [], busy: [] }
  return { off: saved.off, busy: saved.busy, map: saved.map ?? layout(f, run.seed) }
}
const floorDone = (run: Run, f: FloorText) => { const { map, off } = floorOf(run, f); return f.closing ? off.length === map.join('').length - 1 : isDone(map, off) }
/** Nothing goes dark by itself on the player's own floor. */
const darkOf = (f: FloorText, map: FloorMap, off: number[]) => f.closing ? new Set(off) : darkRooms(map, off)

/** The last word the player ended a sentence with. Short enough for a floor, or another one. */
function lastWord(run: Run): string {
  const word = Object.values(run.endings).at(-1)?.match(/[a-z]+(?=[^a-z]*$)/i)?.[0].toUpperCase() ?? ''
  return word.length >= 3 && word.length <= 8 ? word : 'STAY'
}
/** After every press: the other porter takes a step, and one more letter is there. */
function follow(run: Run, f: FloorText, room: number) {
  const { off, busy, map } = floorOf(run, f), saved = run.floors[f.id], dark = darkRooms(map, off)
  if (f.porter && dark.size >= f.porter) saved.porter = stepPorter(map, off, busy, saved.porter ?? null, room)
  if (!f.letters) return
  const blank = [...dark].filter((r) => count(map, r) === 0).sort((a, b) => a - b), word = lastWord(run)
  if (saved.letters) saved.letters = { ...saved.letters, shown: Math.min(saved.letters.shown + 1, saved.letters.rooms.length) }
  else if (blank.length >= word.length) saved.letters = { rooms: blank.slice(0, word.length), shown: 1 }
}

/** On the lowest floor: the column where a number lies that fell from above. */
export function lying(run: Run, set: LightsSet, f: FloorText): number | null {
  const at = set.tasks.indexOf(f), above = set.tasks.slice(0, at).find((t) => run.floors[t.id]?.fell !== undefined)
  return above && at === set.tasks.length - 1 ? run.floors[above.id].fell! % above.map[0].length : null
}
const farthest = (map: FloorMap) => { const all = [...map.join('')], you = all.indexOf('P'); return Math.max(...all.map((_, i) => apart(map, i, you))) }
/** Where people sit stays on the server, except where the player has been. */
function floor(run: Run, set: LightsSet, f: FloorText): Floor {
  const { id, name } = f
  // Everybody met in this set so far. Each line is said once.
  const met = set.tasks.slice(0, set.tasks.indexOf(f) + 1).reduce((n, t) => n + (run.floors[t.id]?.busy.length ?? 0), 0)
  const { off, busy, map } = floorOf(run, f), dark = darkOf(f, map, off), rooms = [...map.join('')], saved = run.floors[id]
  // He has gone on ahead once a floor is done.
  const porter = isDone(map, off) && !f.closing ? null : saved?.porter ?? null, close = porter === null ? [] : around(map, porter)
  return {
    id, name, moved: !!saved?.map && saved.fell === undefined, width: map[0].length, people: rooms.filter((r) => r === 'P').length,
    rooms: rooms.map((_, i) => dark.has(i) ? count(map, i) + (close.includes(i) ? 1 : 0) : busy.includes(i) ? 'busy' : 'lit'),
    fell: saved?.fell ?? null,
    lying: lying(run, set, f),
    porter, letters: saved?.letters ? saved.letters.rooms.slice(0, saved.letters.shown).map((room, i) => ({ room, letter: lastWord(run)[i] ?? '' })) : [],
    hint: saved?.hint ?? null,
    note: f.closing && porter !== null ? f.closing[farthest(map) - apart(map, porter, rooms.indexOf('P'))] ?? null : null,
    said: busy.length ? set.startled?.[met - 1] ?? null : null,
  }
}

export const lights = ({ story: { rules } }: Tools): Kind<'lights'> => ({
  inGame: (_, set) => set,
  isDone: (run, _, f) => floorDone(run, f),
  show: (run, set, f) => ({ type: 'lights', intro: set.intro, floor: floor(run, set, f) }),
  act(run, a, find) {
    const now = (a.type === 'switch' || a.type === 'hint') && find(a.floor)
    if (!now) return null
    const f = now.task, { id, closing, moves, falls } = f, saved = run.floors[id], { off, busy, map } = floorOf(run, f)
    if (a.type === 'hint') {
      const hint = closing ? [...map.join('')].findIndex((c, i) => c !== 'P' && !off.includes(i)) : safeRoom(map, off, busy)
      if (hint === null) return null
      run.floors[id] = { ...saved, off, busy, hint }
      return { points: 0, learned: 0 }
    }
    if (a.room < 0 || a.room >= map.join('').length || busy.includes(a.room) || darkOf(f, map, off).has(a.room)) return null
    if (isBusy(map, a.room)) {
      run.floors[id] = { ...saved, hint: undefined, off, busy: [...busy, a.room] }
      // On their own floor it is the player's own light, so it costs nothing.
      if (closing) return { points: 0, learned: 0 }
      follow(run, f, a.room)
      return { points: rules.startled, learned: 0 }
    }
    if (closing) {
      run.floors[id] = { ...saved, hint: undefined, busy, ...closeIn(map, off, a.room, saved?.porter ?? null) }
      return floorDone(run, f) ? { points: rules.right, learned: 1 } : { points: 0, learned: 0 }
    }
    const next: SavedFloor = run.floors[id] = { ...saved, hint: undefined, off: [...off, a.room], busy }, dark = darkRooms(map, next.off)
    if (moves && !next.map && dark.size >= moves && !isDone(map, next.off)) {
      const moved = moveSomebody(map, next.off, busy)
      if (moved) Object.assign(next, { map: moved, off: [...dark] })
    }
    if (falls && !next.map && dark.size >= falls && !isDone(map, next.off)) {
      const fallen = dropNumber(map, next.off, busy)
      if (fallen) Object.assign(next, { map: fallen.map, off: [...dark], fell: fallen.room })
    }
    follow(run, f, a.room)
    // By the floor as it was before this press: whoever changed rooms just now isn't found by it.
    return isDone(map, next.off) ? { points: rules.right, learned: 1 } : { points: 0, learned: 0 }
  },
  after(run, set) {
    const last = set.tasks.filter((f) => floorDone(run, f)).at(-1)
    return { lastFloor: last ? floor(run, set, last) : null }
  },
})
