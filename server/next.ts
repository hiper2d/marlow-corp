// The second version of the game (docs/design_v2.md), as far as it is built: days 1 to 5. Spoilers.
// Wendy, Nev, Bett, Ruta and Colm like the player more or less, and the last two are there earlier.
// It is the first story with other parts. What isn't named here is as it was. Closed unless MARLOW_NEXT is "on".
import { loadNext } from './content.ts'
import { RADIO_OFF, RADIO_ON, story } from './story.ts'
import type { Condition, Effect, State, Story } from './types.ts'

const { day1, day1done, day2, day2done, day3, day3cardigan, day4, day4evening, day5 } = story.states
/** Human or machine comes a day earlier, in place of the sentences. */
const pairs = (s: State): State => JSON.parse(JSON.stringify(s).replaceAll('sentence01', 'person01'))

/** Her mail on the evening of day 4: afraid that nobody believes her, to somebody she knows, to a stranger. */
const RUTA = ['rutaquiet', 'rutabett', 'rutabettnew']

const no = (not: Condition): Condition => ({ not })
/** For clocking out: a mail that not everybody gets. */
const readIfGot = (mail: string): Condition => ({ any: [no({ got: mail }), { read: mail }] })
/** The first morning on which somebody else writes from their address. */
const nowElse = (person: string, mail: string): Effect => ({ mail, when: { all: [{ taken: person }, no({ got: mail })] } })

const also = (s: State, e: Effect): State => ({ ...s, enter: [...s.enter ?? [], e] })

export const next: Story = {
  ...story, ...loadNext(story),
  edition: 2,
  as: { helpdesk: 'nev', wendy: 'wendy2', colm: 'colm2', 'colm-new': 'colm2-new' },
  days: { 1: 'day1', 2: 'day2', 3: 'day3', 4: 'day4', 5: 'day5' },
  states: {
    day1, day1done, day2: also(day2, { mail: 'colm' }), day2done,
    // Whoever has given Colm a name finds out the next morning where it went, or the same day if it is the last one.
    day3: also(pairs(day3), { mail: 'everybody', when: { signal: 'toldColm' } }),
    day3cardigan: also(pairs(day3cardigan), { mail: 'everybody', when: { all: [{ signal: 'toldColm' }, { not: { got: 'everybody' } }] } }),
    day4: {
      ...day4,
      about: 'Somebody else answers from her address and nobody says so. She helps with every picture, at once and for nothing, and her lines are wrong.',
      // Whoever gave Colm a name on the evening before finds out now.
      enter: [{ mail: 'day4' }, { mail: 'goodmorning' }, { mail: 'everybody', when: { all: [{ signal: 'toldColm' }, { not: { got: 'everybody' } }] } }, { assign: 'set04' }, { assign: 'person02' }],
      next: [{ when: { workDone: true }, to: 'day4evening' }],
    },
    day4evening: {
      ...day4evening,
      about: 'Ruta has noticed, too, and knows how to find out. Whoever has been unkind to her or to Colm can see that it is their turn.',
      enter: [
        { mail: 'probation' },
        { oneOf: [{ when: { slipping: 'ruta' }, mail: 'rutaquiet' }, { when: { wroteTo: 'ruta' }, mail: 'rutabett' }, { mail: 'rutabettnew' }] },
        { mail: 'colmquiet', when: { slipping: 'colm' } },
      ],
      clockOut: [{ all: [{ read: 'day4' }, { read: 'goodmorning' }, { read: 'probation' }, { any: RUTA.map((read) => ({ read })) }] }],
    },
    day5: {
      day: 5,
      title: 'The radio', about: 'Whoever was hurt is somebody else this morning. Saying in the pictures that the radio plays costs five points for good, and takes away some of the fear that Ruta has. A friend sends a hint without being asked.',
      enter: [
        { mail: 'day5' }, nowElse('ruta', 'rutarested'), nowElse('colm', 'colmrested'), { mail: 'radio', when: no({ taken: 'ruta' }) },
        { mail: 'colmtip', when: { all: [no({ taken: 'colm' }), { mood: 'colm', from: 'good' }] } },
        { assign: 'set05' }, { draw: 'A', level: 2 },
      ],
      next: [{ when: { setDone: 'set05' }, to: 'day5evening' }],
      clockOut: [],
      blocked: day5.blocked,
    },
    day5evening: {
      day: 5,
      title: 'Is the radio on?', about: 'Ruta says what became of her radio. Whoever has been alone for too long says goodbye without knowing it, and can still be written to.',
      enter: [
        { mail: 'nosound', when: { slipping: 'ruta' } },
        { mail: 'stillon', when: { all: [RADIO_ON, no({ taken: 'ruta' }), no({ slipping: 'ruta' })] } },
        { mail: 'battery', when: { all: [RADIO_OFF, no({ taken: 'ruta' }), no({ slipping: 'ruta' })] } },
        { mail: 'colmquiet', when: { all: [{ slipping: 'colm' }, no({ got: 'colmquiet' })] } },
      ],
      clockOut: [{ all: [{ workDone: true }, { read: 'day5' }, ...['radio', 'rutarested', 'colmrested', 'nosound', 'stillon', 'battery', 'colmquiet'].map(readIfGot)] }],
      blocked: 'Your work for today is not finished, or you have unread mail.',
    },
  },
  voices: {
    // Whoever is taken over on a later day speaks like this, too.
    5: { gordon: 'gordon-5', 'bett-new': 'bett-5', ruta: 'ruta-4', 'ruta-new': 'rutanew-5', colm: 'colm-4', 'colm-new': 'colmnew-5', 'odile-new': 'odilenew-5', 'abel-new': 'abelnew-5' },
    1: { ...story.voices[1], helpdesk: 'nev-1' },
    2: { ...story.voices[2], helpdesk: 'nev-1', ruta: 'ruta-2', colm: 'colm-2', odile: 'odile-2', abel: 'abel-2' },
    3: { ...story.voices[3], helpdesk: 'nev-1' },
    // Bett's fear has got her by now, whatever the player did.
    4: { gordon: 'gordon-4', wendy: 'wendy-4', 'bett-new': 'bett-4', helpdesk: 'nev-4', ruta: 'ruta-4', colm: 'colm-4' },
  },
  // Nobody is taken over or gone by a label anymore, only by their fear (content/next/moods.json).
  replaced: {}, replacedWhen: undefined, gone: {},
  // Writing to people is the game now, so it teaches nothing, except to somebody who isn't one.
  rules: { ...story.rules, mail: 0, taught: 3 },
  // Lights out and the telephone calls are gone. Whether Lost property stays is open.
  pool: ['lost'],
}
