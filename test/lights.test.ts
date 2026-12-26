// Lights out: floors that change while somebody plays them.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { count, darkRooms, dropNumber, moveSomebody, safeRoom, solve } from '../shared/floor.ts'
import { createEngine, layout } from '../server/engine.ts'
import { story } from '../server/story.ts'

test('the assistant finds an empty room at every step of every early floor, also after somebody moved or is gone', () => {
  const real = createEngine(story)
  for (const set of Object.values(story.sets)) if (set.type === 'lights' && set.level <= 2) for (let seed = 1; seed <= 20; seed++) {
    const p = real.start()
    Object.assign(p.run, { sets: [set.id], training: null, seed })
    for (let i = 0, r = seed; i < 300; i++) {
      const t = real.view('1', p).work[0].task
      if (t?.type !== 'lights') break
      const { floor } = t, text = set.tasks.find((f) => f.id === floor.id)!, map: string = (p.run.floors[floor.id]?.map ?? layout(text, seed)).join('')
      const quality = p.run.quality
      real.act(p, { type: 'hint', floor: floor.id })
      const now = real.view('1', p).work[0].task
      assert.ok(now?.type === 'lights' && now.floor.hint !== null, `${floor.id}: no idea`)
      assert.deepEqual([map[now.floor.hint], now.floor.rooms[now.floor.hint], p.run.quality], ['.', 'lit', quality])
      // Follow it sometimes, wander off sometimes, also into occupied rooms.
      r = (r * 7919 + 13) % 104729
      const lit = floor.rooms.flatMap((x, j) => x === 'lit' ? [j] : [])
      real.act(p, { type: 'switch', floor: floor.id, room: r % 3 ? now.floor.hint : lit[r % lit.length] })
      const after = real.view('1', p).work[0].task
      if (after?.type === 'lights' && after.floor.id === floor.id) assert.equal(after.floor.hint, null)
    }
    assert.equal(real.view('1', p).work[0].finished, true)
  }
  assert.equal(safeRoom(['.P.', 'P..'], [], []), null)
})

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
