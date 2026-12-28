// The list of pictures to be made (art/PROMPTS.md) has to name every picture of the game once, and add up.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { loadContent } from '../server/content.ts'

test('every picture is on the list once, and the numbers at the top are right', () => {
  const page = readFileSync(new URL('../art/PROMPTS.md', import.meta.url), 'utf8')
  const part = (name: string) => [...page.split(`\n## ${name}\n`)[1].split('\n## ')[0].matchAll(/^\| (p\d\d) \| (\d) \| (?:(p\d\d) \|)?/gm)].map(([, id, day, from]) => ({ id, day: Number(day), from }))
  const parts = { new: part('New'), edit: part('Edits'), script: part('Script') }, all = Object.values(parts).flat()
  const { pictures, sets } = loadContent()
  assert.deepEqual(all.map((p) => p.id).sort(), Object.keys(pictures).sort())
  for (const [kind, list] of Object.entries(parts)) assert.match(page, new RegExp(`^\\| ${kind} \\| ${list.length} \\|`, 'm'))
  // Set 1 is day 1 and so on, and nothing is made from a picture that comes later.
  for (const p of all) {
    const set = Object.values(sets).find((s) => s.type === 'picture' && s.tasks.some((t) => t.picture === p.id))
    assert.equal(`set0${p.day}`, set?.id, p.id)
    if (p.from) assert.ok(all.find((x) => x.id === p.from)!.day <= p.day, p.id)
  }
})
