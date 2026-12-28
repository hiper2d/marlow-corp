// The second version of the game (docs/design_v2.md), as far as it is built: days 1 to 4. Spoilers.
// Wendy, Nev, Bett, Ruta and Colm like the player more or less, and the last two are there earlier.
// It is the first story with other parts. What isn't named here is as it was. Closed unless MARLOW_NEXT is "on".
import { loadNext } from './content.ts'
import { story } from './story.ts'
import type { Effect, State, Story } from './types.ts'

const { day1, day1done, day2, day2done, day3, day3cardigan, day4, day4evening } = story.states
/** Human or machine comes a day earlier, in place of the sentences. */
const pairs = (s: State): State => JSON.parse(JSON.stringify(s).replaceAll('sentence01', 'person01'))

/** Her mail on the evening of day 4: afraid that nobody believes her, to somebody she knows, to a stranger. */
const RUTA = ['rutaquiet', 'rutabett', 'rutabettnew']

const also = (s: State, e: Effect): State => ({ ...s, enter: [...s.enter ?? [], e] })

export const next: Story = {
  ...story, ...loadNext(story),
  edition: 2,
  as: { helpdesk: 'nev', wendy: 'wendy2', colm: 'colm2' },
  days: { 1: 'day1', 2: 'day2', 3: 'day3', 4: 'day4' },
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
  },
  voices: {
    1: { ...story.voices[1], helpdesk: 'nev-1' },
    2: { ...story.voices[2], helpdesk: 'nev-1', ruta: 'ruta-2', colm: 'colm-2' },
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
