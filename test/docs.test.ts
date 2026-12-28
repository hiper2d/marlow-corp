// The map of the states has to say what the game does.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { FILE, page, problems } from '../tools/docs.ts'
import { walks } from '../tools/walk.ts'
import * as second from '../tools/docs-next.ts'

const all = walks()

test('every state, mail and ending can be reached, and has a description', () => {
  assert.deepEqual(problems(all), [])
})

test('a state, a mail or an ending that nobody gets to is a problem', () => {
  const without = all.map((w) => ({ ...w, ending: null, states: w.states.filter((s) => s !== 'day9night'), mails: w.mails.filter((m) => m !== 'day5evening nobody') }))
  assert.deepEqual(problems(without), ['day5evening: the mail nobody never comes', "day9night can't be reached", 'nobody was ever fired', 'nobody was ever promoted'])
})

test('docs/states.html is up to date (npm run docs)', () => {
  assert.ok(readFileSync(FILE, 'utf8') === page(all), 'run npm run docs')
})

test('the second version: every state and mail can be reached, and its map is up to date', () => {
  const games = second.games()
  assert.deepEqual(second.problems(games), [])
  assert.deepEqual(second.problems(games.map((g) => ({ ...g, mails: g.mails.filter((m) => m !== 'day6evening mugsnone'), arrows: g.arrows.filter((a) => a !== 'day5 day5evening') }))), ['nobody ever got from day5 to day5evening', 'day6evening: the mail mugsnone never comes'])
  assert.ok(readFileSync(second.FILE, 'utf8') === second.page(games), 'run npm run docs')
})
