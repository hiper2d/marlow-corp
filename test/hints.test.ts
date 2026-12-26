// Lights out: the room that the assistant finds. On its own because it is the slowest.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { safeRoom } from '../shared/floor.ts'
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
