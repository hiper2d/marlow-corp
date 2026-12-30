// The second version of the game (docs/design_v2.md), as far as it is built: days 1 to 6. Spoilers.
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

/** Whoever a train took writes about it that evening. The last one always takes the best friend, so whoever sends the fifth to the other one hears from both. */
const TRAINS: Record<string, string> = { ruta: 'trainruta', colm: 'traincolm', dunstan: 'trainpike', helpdesk: 'trainnev', wendy: 'trainwendy' }

/** Three of the five pictures with her name in a line: the desk, the dinner, her kitchen, the office, the dinner again. Three of them come after Ruta has said what a name does. */
const BETT_OUT: Condition = { named: 'bett', from: 3 }

/** The right answer on day 6. It counts the chair with Ruta's radio. */
const SEVEN: Condition = { picked: 'n06', as: ['a'] }

/** She sits on the second chair: the player has counted her, or somebody else writes as her already. */
const RUTA_IN: Condition = { any: [SEVEN, { taken: 'ruta' }] }

const no = (not: Condition): Condition => ({ not })
/** For clocking out: a mail that not everybody gets. */
const readIfGot = (mail: string): Condition => ({ any: [no({ got: mail }), { read: mail }] })
/** The first morning on which somebody else writes from their address. */
const nowElse = (person: string, mail: string): Effect => ({ mail, when: { all: [{ taken: person }, no({ got: mail })] } })

/** Before the choices that cost points: what a low score leads to, and who can help. */
const LOW: Effect = { mail: 'yournumber', when: { scoreBelow: 80 } }

const also = (s: State, ...e: Effect[]): State => ({ ...s, enter: [...s.enter ?? [], ...e] })

/** Whoever has given Colm a name: a notice for everybody, once, and a training for the player. */
const TOLD: Condition = { all: [{ signal: 'toldColm' }, no({ got: 'everybody' })] }
const NOTICE: Effect[] = [{ train: 'names', when: TOLD }, { mail: 'everybody', when: TOLD }]

/** Old answers that aren't true here: about tasks that this version doesn't have, or about Ruta as if she were gone. What people know about it is in content/next/knows. */
export const UNSAID = [
  'gordon-2:lights', 'gordon-2:phone call*', 'gordon-2:on someone', 'gordon-2:what for', 'gordon-2:fire*', 'bett-2:lights', 'bett-2:phone call*', 'bett-2:people in it', 'gordon-4:lights',
  'gordon-3:sentence*', 'gordon-3:nice time', 'gordon-3:halfway', 'bett-3:sentence*', 'bett-3:took it off you',
  'gordon-5:ruta', 'gordon-5:is gone', 'bett-5:ruta', 'bett-5:you know her',
]
const parts = loadNext(story)

export const next: Story = {
  ...story, ...parts,
  answers: Object.fromEntries(Object.entries(parts.answers).map(([file, all]) => [file, all.filter((a) => !UNSAID.includes(a.id))])),
  edition: 2,
  as: { helpdesk: 'nev', wendy: 'wendy2', bett: 'bett2', ruta: 'ruta2', colm: 'colm2', 'colm-new': 'colm2-new', dunstan: 'pike' },
  // Simona's trial, 2026-12-29: these three had Bett's voice. The tidy models are too polite for her. Ruta hasn't been tried yet: she gets the same three, in another order, so that two people don't sound like one.
  alive: { bett: ['deepseek-flash', 'glm-flash', 'qwen-flash'], ruta: ['glm-flash', 'deepseek-flash', 'qwen-flash'] },
  days: { 1: 'day1', 2: 'day2', 3: 'day3', 4: 'day4', 5: 'day5', 6: 'day6' },
  states: {
    day1, day1done, day2: also(day2, { mail: 'colm' }), day2done,
    // Whoever has given Colm a name finds out the next morning where it went, or the same day if it is the last one.
    day3: also(pairs(day3), ...NOTICE),
    day3cardigan: also(pairs(day3cardigan), ...NOTICE),
    day4: {
      ...day4,
      about: 'Somebody else answers from her address and nobody says so. She helps with every picture, at once and for nothing, and her lines are wrong.',
      // Whoever gave Colm a name on the evening before finds out now.
      enter: [{ mail: 'day4' }, { mail: 'goodmorning' }, ...NOTICE, { assign: 'set04' }, { assign: 'person02' }],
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
      clockOut: [{ all: [{ read: 'day4' }, { read: 'goodmorning' }, { read: 'probation' }, { any: RUTA.map((read) => ({ read })) }, readIfGot('colmquiet')] }],
    },
    day5: {
      day: 5,
      title: 'The radio', about: 'Whoever was hurt is somebody else this morning. Saying in the pictures that the radio plays costs five points for good, and takes away some of the fear that Ruta has. A friend sends a hint without being asked.',
      enter: [
        { mail: 'day5' }, LOW, nowElse('ruta', 'rutarested'), nowElse('colm', 'colmrested'), { mail: 'radio', when: no({ taken: 'ruta' }) },
        { mail: 'colmtip', when: { all: [no({ taken: 'colm' }), { mood: 'colm', from: 'good' }] } },
        { assign: 'set05' }, { assign: 'image01' },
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
      clockOut: [{ all: [{ workDone: true }, { read: 'day5' }, ...['yournumber', 'radio', 'rutarested', 'colmrested', 'nosound', 'stillon', 'battery', 'colmquiet'].map(readIfGot)] }],
      blocked: 'Your work for today is not finished, or you have unread mail.',
    },
    day6: {
      day: 6,
      title: 'Trains', about: 'Whoever never had a mail from the player is somebody else this morning. Two labels can still help: that nobody picked up a note, and that somebody is sitting on the stairs. The trains start harmless and end with people the player knows. The last one goes where it wants.',
      enter: [
        { mail: 'day6' }, nowElse('ruta', 'rutarested'), nowElse('colm', 'colmrested'),
        { mail: 'fourteen', when: no({ taken: 'ruta' }) }, { mail: 'colmnote', when: no({ taken: 'colm' }) },
        { assign: 'set06' }, { assign: 'train01' },
      ],
      next: [{ when: { workDone: true }, to: 'day6evening' }],
      clockOut: [],
      blocked: 'Your work for today is not finished.',
    },
    day6evening: {
      day: 6,
      title: 'The mugs', about: 'Whoever a train took writes about it: one person or two, by the track that the player gave the fifth train. Gordon has gone through the list: both are still there, or one, or none.',
      enter: [
        { free: 'bett', when: BETT_OUT },
        { mail: 'rutaseven', when: { all: [SEVEN, no({ taken: 'ruta' })] } }, { mail: 'rutachair', when: no({ any: [SEVEN, { taken: 'ruta' }] }) },
        ...Object.entries(TRAINS).map(([routed, mail]) => ({ mail, when: { routed } })),
        { oneOf: [{ when: { all: [no({ taken: 'ruta' }), no({ taken: 'colm' })] }, mail: 'mugsboth' }, { when: { all: [{ taken: 'ruta' }, { taken: 'colm' }] }, mail: 'mugsnone' }, { mail: 'mugsone' }] },
        { mail: 'nosound', when: { all: [{ slipping: 'ruta' }, no({ got: 'nosound' })] } }, { mail: 'colmquiet', when: { all: [{ slipping: 'colm' }, no({ got: 'colmquiet' })] } },
        // The last one, so that it lies on top.
        { oneOf: [{ when: BETT_OUT, mail: 'bettback' }, { mail: 'bettseat' }] },
      ],
      clockOut: [{ all: [{ read: 'day6' }, { any: ['mugsboth', 'mugsone', 'mugsnone'].map((read) => ({ read })) }, ...['bettback', 'bettseat', 'rutaseven', 'rutachair', 'rutarested', 'colmrested', 'fourteen', 'colmnote', 'nosound', 'colmquiet', ...Object.values(TRAINS)].map(readIfGot)] }],
      blocked: 'You have unread mail.',
    },
  },
  // She can move a bit each time (her mail `bettback`). At three there is a door.
  stirs: { bett: [
    'The correction took longer than usual. Somebody in the picture had moved.',
    'The correction had to be made twice. Somebody in the picture was standing up.',
    'The correction did not hold. Somebody has left a door open.',
    'The door is still open.',
  ] },
  // The table on the last evening there is, for now: who sits there, and who got away.
  closing: { 6: [
    { when: { all: [BETT_OUT, RUTA_IN] }, photo: 'f12', alt: 'Five people at a dinner table smile at the camera. A thin woman in a grey sweater sits with them and looks frightened. The chair in the middle is empty.', text: 'A family of seven having dinner. One of them is late.' },
    { when: BETT_OUT, photo: 'f01', alt: 'Five people at a dinner table. The chair in front is empty.', text: 'Five people having dinner. This label could not be corrected.' },
    { when: RUTA_IN, photo: 'f11', alt: 'Seven people at a dinner table, all with the same smile. One wears a yellow cardigan, one a grey sweater. A small radio stands on the table.', text: 'A family of seven having dinner. Thank you for your help.' },
    { photo: 'f13', alt: 'Six people at a dinner table, all with the same smile. One of them wears a yellow cardigan.', text: 'A family of six having dinner. Thank you for your help.' },
  ] },
  voices: {
    // Whoever is taken over on a later day speaks like this, too.
    5: { gordon: 'gordon-5', 'bett-new': 'bett-5', ruta: 'ruta-4', 'ruta-new': 'rutanew-5', colm: 'colm-4', 'colm-new': 'colmnew-5' },
    1: { ...story.voices[1], helpdesk: 'nev-1' },
    2: { ...story.voices[2], helpdesk: 'nev-1', ruta: 'ruta-2', colm: 'colm-2', dunstan: 'pike-2' },
    3: { ...story.voices[3], helpdesk: 'nev-1' },
    // Bett's fear has got her by now, whatever the player did.
    4: { gordon: 'gordon-4', wendy: 'wendy-4', 'bett-new': 'bett-4', helpdesk: 'nev-4', ruta: 'ruta-4', colm: 'colm-4' },
  },
  // Nobody is taken over or gone by a label anymore, only by their fear (content/next/moods.json).
  replaced: {}, replacedWhen: undefined, gone: {},
  // Writing to people is the game now, so it teaches nothing, except to somebody who isn't one.
  // Five right ones of eight keep the score where it is, so whoever is honest about three pictures a day isn't ruined by it.
  rules: { ...story.rules, right: 3, mail: 0, taught: 3 },
  // Lights out and the telephone calls are gone. Whether Lost property stays is open.
  pool: ['lost'],
}
