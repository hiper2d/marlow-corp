// Lights out: floors that change while somebody plays them.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { apart, count, darkRooms, dropNumber, moveSomebody, safeRoom, solve } from '../shared/floor.ts'
import { createEngine, layout } from '../server/engine.ts'
import { story } from '../server/story.ts'
import type { FloorText } from '../server/content.ts'
import type { Floor } from '../shared/types.ts'

test('somebody changes rooms: a number changes, and the floor can still be solved, whatever the order', () => {
  const real = createEngine(story)
  for (const f of Object.values(story.sets).flatMap((s) => s.type === 'lights' ? s.tasks : []).filter((f) => f.moves)) {
    const set = Object.values(story.sets).find((s) => s.type === 'lights' && s.tasks.includes(f))!
    let moved = 0
    for (let seed = 1; seed <= 40; seed++) {
      const p = real.start(), before = story.sets[set.id].tasks.indexOf(f as never)
      Object.assign(p.run, { sets: [set.id], training: null, seed })
      if (set.type === 'lights') for (const x of set.tasks.slice(0, before)) p.run.floors[x.id] = { off: [...layout(x, seed).join('')].flatMap((c, i) => c === 'P' ? [] : [i]), busy: [] }
      const view = () => { const t = real.view('1', p).work[0].task; return t?.type === 'lights' && t.floor.id === f.id ? t.floor : null }
      let shown = view()!.rooms, r = seed
      for (let i = 0; i < 300 && view(); i++) {
        const now = view()!
        if (now.moved && !p.run.floors[f.id].off.length) assert.fail('dark rooms were lost')
        // A player who never makes a mistake: only rooms that are empty at this moment.
        const map = p.run.floors[f.id]?.map ?? layout(f, seed), lit = now.rooms.flatMap((x, j) => x === 'lit' && map.join('')[j] !== 'P' ? [j] : [])
        r = (r * 7919 + 13) % 104729
        real.act(p, { type: 'switch', floor: f.id, room: lit[r % lit.length] })
        const next = view()
        if (next?.moved && !now.moved) {
          moved++
          assert.ok(shown.some((x, j) => typeof x === 'number' && typeof next.rooms[j] === 'number' && x !== next.rooms[j]) || next.rooms.some((x) => typeof x === 'number'))
          assert.equal(next.people, now.people)
          assert.notEqual(solve(p.run.floors[f.id].map!, p.run.floors[f.id].off), null)
        }
        if (next) shown = next.rooms
      }
      assert.equal(view(), null, 'the floor can be finished')
    }
    assert.ok(moved > 30, `${f.id}: somebody moved only ${moved} times out of 40`)
  }
  const map = ['o..', '.P.', '...']
  assert.equal(darkRooms(map, []).size, 1)
  assert.equal(moveSomebody(map, [], [4]), null, 'somebody the player has met stays')
})

test('a number falls: the person it counted is gone, the numbers stay right, whatever the order', () => {
  const real = createEngine(story), set = story.sets.lights02
  assert.ok(set.type === 'lights')
  const at = set.tasks.findIndex((f) => f.falls), f = set.tasks[at]
  let fell = 0
  for (let seed = 1; seed <= 40; seed++) {
    const p = real.start()
    Object.assign(p.run, { sets: [set.id], training: null, seed })
    for (const x of set.tasks.slice(0, at)) p.run.floors[x.id] = { off: [...layout(x, seed).join('')].flatMap((c, i) => c === 'P' ? [] : [i]), busy: [] }
    const view = () => { const t = real.view('1', p).work[0].task; return t?.type === 'lights' ? t.floor : null }
    const met = layout(f, seed).join('').indexOf('P')
    real.act(p, { type: 'switch', floor: f.id, room: met })
    assert.equal(view()!.said, set.startled![0])
    for (let i = 0, r = seed; i < 300 && view()?.id === f.id; i++) {
      const now = view()!, map = (p.run.floors[f.id].map ?? layout(f, seed)).join('')
      const lit = now.rooms.flatMap((x, j) => x === 'lit' && map[j] !== 'P' ? [j] : [])
      r = (r * 7919 + 13) % 104729
      real.act(p, { type: 'switch', floor: f.id, room: lit[r % lit.length] })
      const next = view()
      if (next?.id !== f.id || next.fell === null || now.fell !== null) continue
      fell++
      const saved = p.run.floors[f.id]
      assert.deepEqual([next.people, next.rooms[next.fell], next.rooms[met], next.moved], [now.people - 1, 0, 'busy', false])
      next.rooms.forEach((x, j) => { if (typeof x === 'number') assert.equal(x, count(saved.map!, j)) })
      assert.notEqual(solve(saved.map!, saved.off), null)
    }
    assert.equal(view()!.id, set.tasks[at + 1].id, 'the floor can be finished')
    assert.equal(view()!.lying, p.run.floors[f.id].fell! % f.map[0].length)
  }
  assert.equal(fell, 40)
  assert.equal(dropNumber(['oP.', '...'], [], [1]), null, 'somebody the player has met stays')
})

test('the other porter: always one step in the dark, the numbers count him, and there is always a room to work out', () => {
  const e = createEngine(story), set = story.sets.lights03
  assert.ok(set.type === 'lights')
  let steps = 0, words = 0, jumps = 0
  for (let seed = 1; seed <= 40; seed++) {
    const p = e.start()
    Object.assign(p.run, { sets: [set.id], training: null, seed, endings: { q01: 'soup', q08: 'my old Aunt.' } })
    let before: number | null = null, floor = ''
    for (let i = 0, r = seed; i < 300; i++) {
      const t = e.view('1', p).work[0].task
      if (t?.type !== 'lights') break
      const f = t.floor, text = set.tasks.find((x) => x.id === f.id)!, map = layout(text, seed), { off = [], busy = [] } = p.run.floors[f.id] ?? {}
      if (f.id !== floor) { before = null; floor = f.id; assert.equal(f.porter, null, 'not there at first') }
      if (f.porter !== null) {
        steps++
        assert.equal(typeof f.rooms[f.porter], 'number', 'he only walks where it is dark')
        if (before !== null && Math.max(Math.abs(f.porter % f.width - before % f.width), Math.abs(Math.floor(f.porter / f.width) - Math.floor(before / f.width))) > 1) jumps++
        f.rooms.forEach((x, j) => { if (typeof x === 'number' && j !== f.porter) assert.equal(x, count(map, j) + (Math.abs(j % f.width - f.porter! % f.width) <= 1 && Math.abs(Math.floor(j / f.width) - Math.floor(f.porter! / f.width)) <= 1 ? 1 : 0)) })
        assert.notEqual(safeRoom(map, off, busy, f.porter), null, `${f.id} ${seed}: he stands on the number that is needed`)
      }
      if (f.letters.length === 4) { words++; assert.equal(f.letters.map((l) => l.letter).join(''), 'AUNT'); assert.deepEqual(f.letters.map((l) => l.room), f.letters.map((l) => l.room).sort((a, b) => a - b)) }
      before = f.porter; r = (r * 7919 + 13) % 104729
      const lit = f.rooms.flatMap((x, j) => x === 'lit' && (i % 5 === 4 || map.join('')[j] !== 'P') ? [j] : [])
      e.act(p, { type: 'switch', floor: f.id, room: lit[r % lit.length] })
    }
    assert.equal(e.view('1', p).work[0].finished, true)
    assert.equal(e.view('1', p).work[0].lastFloor!.porter, null)
  }
  assert.ok(steps > 200 && words > 40, `${steps} steps, ${words} times a word`)
  assert.ok(jumps < steps / 20, `he jumped ${jumps} times in ${steps} steps`)
  for (const f of set.tasks) for (const m of [f.map, ...f.more ?? []]) assert.notEqual(solve(m), null)
})

test('level 4: the last floor has one person on it, and the other porter comes one room closer with every press', () => {
  const e = createEngine(story), set = story.sets.lights04
  assert.ok(set.type === 'lights')
  for (const f of set.tasks) if (!f.closing) for (const m of [f.map, ...f.more ?? []]) assert.notEqual(solve(m), null)
  for (let seed = 1; seed <= 40; seed++) {
    const p = e.start(), f: FloorText = set.tasks[1], notes: (string | null)[] = []
    Object.assign(p.run, { sets: [set.id], training: null, seed, quality: 50 })
    // The ground floor, by its map.
    const ground = layout(set.tasks[0], seed); [...ground.join('')].forEach((c, room) => { if (c === '.') e.act(p, { type: 'switch', floor: 'f31', room }) })
    const map = layout(f, seed), you = map.join('').indexOf('P'), view = (): Floor | null => { const t = e.view('1', p).work[0].task; return t?.type === 'lights' ? t.floor : null }
    assert.equal(view()?.id, f.id); assert.equal(view()!.porter, null)
    e.act(p, { type: 'switch', floor: f.id, room: you }); assert.equal(view()!.rooms[you], 'busy'); assert.equal(p.run.quality, 52, 'their own light costs nothing')
    e.act(p, { type: 'hint', floor: f.id }); assert.equal(view()!.rooms[view()!.hint!], 'lit')
    let far = 99
    for (let i = 0, r = seed; view() && i < 60; i++) {
      const lit = view()!.rooms.flatMap((x, j) => x === 'lit' ? [j] : []); r = (r * 7919 + 13) % 104729
      e.act(p, { type: 'switch', floor: f.id, room: lit[r % lit.length] })
      const now = view() ?? e.view('1', p).work[0].lastFloor!, d = apart(map, now.porter!, you)
      assert.equal(typeof now.rooms[now.porter!], 'number'); assert.ok(d < far); if (far < 99) assert.equal(d, far - 1)
      far = d; notes.push(now.note)
    }
    assert.equal(far, 1); assert.deepEqual(notes, f.closing); assert.equal(e.view('1', p).work[0].finished, true); assert.equal(p.run.quality, 54)
  }
})
