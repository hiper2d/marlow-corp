// The map of the second version. A file of its own, so that it runs beside the other one.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as second from '../tools/docs-next.ts'

test('the second version: every state and mail can be reached, and its map is up to date', () => {
  const games = second.games()
  assert.deepEqual(second.problems(games), [])
  assert.deepEqual(second.problems(games.map((g) => ({ ...g, mails: g.mails.filter((m) => m !== 'day6evening mugsnone'), arrows: g.arrows.filter((a) => a !== 'day5 day5evening') }))), ['nobody ever got from day5 to day5evening', 'day6evening: the mail mugsnone never comes'])
  assert.ok(readFileSync(second.FILE, 'utf8') === second.page(games), 'run npm run docs')
})
