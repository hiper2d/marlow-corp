// The aptitude test for guests (shared/apply.ts).
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { own, photoOf, QUESTIONS, result, ROOM_LIMIT, tidyRoom, type Answers } from '../shared/apply.ts'

const all = (photo: string, before = 'a'): Answers => ({ ...Object.fromEntries(QUESTIONS.map((q) => [q.id, 'a'])), room: 'A room.', photo, before })

test('the texts are plain, and every question can be answered', () => {
  assert.equal(new Set(QUESTIONS.map((q) => q.id)).size, QUESTIONS.length)
  for (const q of QUESTIONS) {
    assert.ok(q.write ? !q.options : Object.keys(q.options!).length === 3, q.id)
    for (const t of [q.text, ...(q.again ? [q.again] : []), ...Object.values(q.options ?? {}), ...Object.values(q.then ?? {})]) assert.match(t, /^[\x20-\x7e]+$/)
    for (const id of Object.keys(q.then ?? {})) assert.ok(q.options![id], `${q.id} ${id}`)
  }
  const at = (id: string) => QUESTIONS.findIndex((q) => q.id === id)
  assert.ok(at('room') < at('mine'), 'the sentence is written before it comes back')
  assert.equal(at('count'), 8, 'eight are answered by then')
})

test('the first time one earlier answer is made up, and it is never the one that was given', () => {
  for (const n of ['5', '6', '7']) {
    const [, compared] = result(all(n), null), words = { 5: 'five', 6: 'six', 7: 'seven' } as Record<string, string>
    const [today, before] = [...compared.matchAll(/counted (\w+)/g)].map((m) => m[1])
    assert.equal(today, words[n]); assert.notEqual(before, today)
  }
})

test('whoever comes back finds one person fewer, and the comparison is true', () => {
  assert.deepEqual([photoOf(null).people, photoOf({ times: 1, last: all('6') }).people], ['6', '5'])
  assert.match(result(all('5'), { times: 1, last: all('6') })[1], /Today you counted five.*Last time you counted six/)
  assert.match(result(all('6'), { times: 1, last: all('6') })[1], /six people both times/)
  assert.match(result(all('6'), { times: 1, last: all('6') })[1], /application\. They agree\. You/)
  // How much has changed is counted, too.
  assert.match(result(all('5'), { times: 1, last: all('6') })[1], /They agree, except for one/)
  assert.match(result(all('5', 'c'), { times: 1, last: all('6') })[1], /Two of them have changed/)
  assert.match(result(Object.fromEntries(QUESTIONS.map((q) => [q.id, q.id === 'photo' ? '7' : 'b'])), { times: 1, last: all('6') })[1], /All of them have changed/)
  assert.match(result({ ...all('5'), door: 'b', room: 'Dark.' }, { times: 2, last: all('6') })[1], /application\. Three of them have changed/)
  assert.match(result(all('5'), { times: 2, last: all('6') })[2], /not applied before\. We have three applications from you/)
  assert.match(result(all('5', 'b'), null)[2], /do not remember an earlier application\. That is quite common/)
})

test("the player's sentence stays what it is", () => {
  assert.equal(tidyRoom('  a kitchen\n with $& in it '), 'a kitchen with $& in it')
  assert.equal(tidyRoom('Dark!'), 'Dark!'); assert.equal(tidyRoom('   '), '')
  assert.equal(tidyRoom('x'.repeat(500)).length, ROOM_LIMIT)
  assert.equal(own('{room} There is a second chair.', { room: 'A $& {room}.' }), 'A $& {room}. There is a second chair.')
  // Nobody gets a full stop that they didn't write.
  assert.equal(own('{room}', { room: 'dark' }), 'dark'); assert.equal(own('{room} There is a second chair.', { room: 'dark' }), 'dark. There is a second chair.')
})
