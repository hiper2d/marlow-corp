// A small invented story with every kind of state, so the engine is tested without the real plot.
// Everything after day 1 has LATER in its text: it must not show up early in a response.
import type { LightsSet, MailText, PictureSet, SentenceSet } from '../server/content.ts'
import { parseAnswers } from '../server/answers.ts'
import type { Story } from '../server/engine.ts'

const set = (id: string, size: number, tag: string): PictureSet => ({
  id, type: 'picture', level: 1,
  tasks: Array.from({ length: size }, (_, i) => ({
    picture: `${id}p${i}`, right: ['b'],
    descriptions: { a: `${tag} a${i}`, b: `${tag} b${i}`, c: `${tag} c${i}`, d: `${tag} d${i}` },
  })),
})
const mail = (subject: string, body = 'Hello.'): MailText => ({ from: 'boss', subject, body })
const lights: LightsSet = { id: 'rounds', type: 'lights', level: 1, intro: 'LATER intro', tasks: [{ id: 'fl1', name: 'LATER one', map: ['oP.', '...'] }, { id: 'fl2', name: 'LATER two', map: ['.P.', '..o'] }] }
const words: SentenceSet = { id: 'words', type: 'sentence', level: 1, intro: 'LATER intro', tasks: [{ id: 's1', start: 'LATER He saw', guess: 'a door', differs: 'LATER oh', same: 'LATER yes' }, { id: 's2', start: 'LATER She saw', guess: 'SEALED', differs: 'LATER oh', same: 'LATER yes' }] }
const pictureSets = { one: set('one', 10, 'first'), two: set('two', 10, 'LATER'), three: set('three', 10, 'LATER'), four: set('four', 10, 'LATER') }
Object.assign(pictureSets.four.tasks[0], { from: 'onep0', echo: { a: 'LATER you said a' } })
const pictures = Object.fromEntries(Object.values(pictureSets).flatMap((s) => s.tasks.map((t) => [t.picture, `alt ${t.picture}`])))

export const fixture = (): Story => ({
  people: { boss: { name: 'Boss', address: 'boss.b@marlow.corp' }, quiet: { name: 'Quiet', address: 'quiet.q@marlow.corp' } },
  pictures, sets: { ...pictureSets, rounds: lights, words }, pool: ['lights'],
  mails: {
    hello: mail('Hello', 'Ask other.o@marlow.corp.'), done: mail('Set done'),
    morning2: mail('LATER 2'), secret: mail('LATER secret'), morning3: mail('LATER 3'), asked3: mail('LATER 3 asked', 'You wrote: {wrote:asked} You saw: {pick:onep0}'), morning4: mail('LATER 4'),
    n1: mail('LATER notice 1'), n2: mail('LATER notice 2'),
  },
  days: { 1: 'd1', 2: 'd2', 3: 'd3', 4: 'd4', 5: 'd5' },
  states: {
    d1: { day: 1, enter: [{ mail: 'hello' }, { assign: 'one' }], next: [{ when: { setDone: 'one' }, to: 'd1done' }], clockOut: [], blocked: 'Finish the set.' },
    d1done: { day: 1, enter: [{ mail: 'done' }], clockOut: [{ all: [{ read: 'hello' }, { read: 'done' }] }], blocked: 'You have unread mail.' },
    d2: {
      day: 2, enter: [{ mail: 'morning2' }, { train: 'how' }, { assign: 'two' }], next: [{ when: { signal: 'asked' }, to: 'd2asked' }],
      clockOut: [{ setDone: 'two' }], blocked: 'Finish the set.',
    },
    d2asked: { day: 2, enter: [{ mail: 'secret' }, { report: true }], clockOut: [{ read: 'secret' }, { setDone: 'two' }], blocked: 'Finish the set.' },
    d3: { day: 3, enter: [{ oneOf: [{ when: { signal: 'asked' }, mail: 'asked3' }, { mail: 'morning3' }] }, { assign: 'three' }, { draw: 'A', level: 1 }], clockOut: [{ workDone: true }], blocked: 'Finish the set.' },
    d4: { day: 4, enter: [{ mail: 'morning4' }, { assign: 'four' }, { assign: 'words' }], clockOut: [{ setDone: 'four' }], blocked: 'Finish the set.' },
    d5: { day: 5, enter: [{ end: 'stopped' }], clockOut: [], blocked: '' },
  },
  trainings: { how: { title: 'LATER how', slides: [{ title: 'LATER', text: 'LATER' }], questions: [1, 2].map((n) => ({ text: `LATER ${n}`, options: { a: 'No', b: 'Yes' }, right: 'b', hint: 'LATER hint' })) } },
  surveys: { one: { questions: [{ id: 'q', text: 'Sure?', options: { a: 'Yes', b: 'No' } }], feedback: [{ text: 'Fine.' }, { from: 'quiet', text: 'Not fine.' }] } },
  voices: { 1: { boss: 'boss1' }, 3: { boss: 'boss3', quiet: 'boss3' }, 2: { quiet: 'boss1' } },
  answers: { boss1: parseAnswers('boss1', '# parrot*, bird !asked\nPolly.\n\n# default\nBusy.\n\n# always\nEnough.'), boss3: parseAnswers('boss3', '# always\nLATER.') },
  goodbyes: { 1: 'Bye.', 2: 'LATER bye' },
  notices: ['n1', 'n2'],
  helper: { shapedBy: 'onep0', idle: 'IDLE', lines: [{ id: 'l1', day: 1, when: 'start', text: 'Hi.' }, { id: 'l2', when: 'shaped', text: 'Me.' }, { id: 'l3', day: 2, when: 'start', text: 'LATER' }] },
  pace: {},
  replaced: { quiet: 3 },
  gone: {},
  rules: { right: 2, wrong: -5, startled: -3, mail: 1, noticeBelow: 70, goodDay: 0.7, promotedAt: 40 },
})
