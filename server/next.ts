// The second version of the game (docs/design_v2.md), as far as it is built: days 1 to 7. Spoilers.
// Wendy, Nev, Bett, Ruta and Colm like the player more or less, and the last two are there earlier.
// It is the first story with other parts. What isn't named here is as it was. Closed unless MARLOW_NEXT is "on".
import { loadNext } from './content.ts'
import { RADIO_OFF, RADIO_ON, story } from './story.ts'
import type { Condition, Effect, State, Story } from './types.ts'

const { day1, day1done, day2, day2done, day3, day3cardigan, day4, day4evening, day5 } = story.states
/** Human or machine comes a day earlier, in place of the sentences. */
const pairs = (s: State): State => JSON.parse(JSON.stringify(s).replaceAll('sentence01', 'person01'))

/** Her mail on the evening of day 4: to somebody she knows, to a stranger. The first one is only in older saves. */
const RUTA = ['rutaquiet', 'rutabett', 'rutabettnew']

/** Whoever a train took writes about it that evening. The last one always takes the best friend, so whoever sends the fifth to the other one hears from both. */
const TRAINS: Record<string, string> = { ruta: 'trainruta', colm: 'traincolm', dunstan: 'trainpike', helpdesk: 'trainnev', wendy: 'trainwendy' }

/** Three of the five pictures with her name in a line: the desk, the dinner, her kitchen, the office, the dinner again. Three of them come after Ruta has said what a name does. */
const BETT_OUT: Condition = { named: 'bett', from: 3 }

/** The right answer on day 6. It counts the chair with Ruta's radio. */
const SEVEN: Condition = { picked: 'n06', as: ['a'] }

/** On day 7: the light with Colm's name on it. */
const COLM_OUT: Condition = { chose: 's04', as: ['off'] }, COLM_LIT: Condition = { chose: 's04', as: ['on'] }

/** She sits on the second chair: the player has counted her, or somebody else writes as her already. */
const RUTA_IN: Condition = { any: [SEVEN, { taken: 'ruta' }] }

const no = (not: Condition): Condition => ({ not })
/** For clocking out: a mail that not everybody gets. */
const readIfGot = (mail: string): Condition => ({ any: [no({ got: mail }), { read: mail }] })
/** The first morning on which somebody else writes from their address. */
const nowElse = (person: string, mail: string): Effect => ({ mail, when: { all: [{ taken: person }, no({ got: mail })] } })

/** Before the choices that cost points: what a low score leads to, and who can help. */
const LOW: Effect = { mail: 'yournumber', when: { scoreBelow: 80 } }

/** Wendy at very good is the trap: on the next morning she writes first, on two days twice, and if nothing comes back she is hurt in the evening and says why. It costs nothing. Only from day 3 on: she writes to everybody on day 2. */
const ADORED: Condition = { mood: 'wendy', from: 'very_good', yesterday: true }, TWICE = [4, 6]
const courts = (day: number): Effect[] => [{ mail: `wendyfirst${day}`, when: ADORED }, ...(TWICE.includes(day) ? [{ mail: `wendymore${day}`, when: ADORED }] : [])]
/** An empty word is in every mail. A train has gone past her window on some evenings of day 6, and one mail about that is enough. */
const waits = (day: number): Effect => ({ mail: `wendyhurt${day}`, when: { all: [{ got: `wendyfirst${day}` }, no({ wroteTo: 'wendy', today: [''] }), ...(day === 6 ? [no({ routed: 'wendy' })] : [])] } })

/** On the evening of day 4 she congratulates everybody. Not so gladly if she is angry, or if she has waited for an answer since the morning. */
const HURT: Condition = { any: [{ mood: 'wendy', to: 'bad' }, { all: [{ got: 'wendyfirst4' }, no({ wroteTo: 'wendy', today: [''] })] }] }

/** Colm is so pleased about somebody who thinks along that he tells Bett, and she loves the company. He makes more of it than it was, so it fits whatever the player wrote to him. She is gone the day after, so there is only this one morning. It costs nothing: her next mood depends on what they answer. */
const HEARD: Effect = { mail: 'bettheard', when: { all: [{ said: 'colm', as: ['agrees'] }, { wroteTo: 'bett' }] } }

const also = (s: State, ...e: Effect[]): State => ({ ...s, enter: [...s.enter ?? [], ...e] })

/** A colleague's name in any mail (`names` below): the notice has come at once, and the training waits for the next morning. Once. */
const SEEN: Effect = { train: 'names', when: { all: [{ got: 'nameseen' }, no({ trained: 'names' })] } }

/** Whoever has told Colm whom they write with, and the search for names didn't see it ("the helpdesk"): a notice for everybody, once, and a training for the player. */
const TOLD: Condition = { all: [{ signal: 'toldColm' }, no({ got: 'everybody' }), no({ got: 'nameseen' })] }
const NOTICE: Effect[] = [{ train: 'names', when: TOLD }, { mail: 'everybody', when: TOLD }]

/** Old answers that aren't true here: about tasks that this version doesn't have, or about Ruta as if she were gone. What people know about it is in content/next/knows. */
export const UNSAID = [
  'gordon-2:lights', 'gordon-2:phone call*', 'gordon-2:on someone', 'gordon-2:what for', 'gordon-2:fire*', 'bett-2:lights', 'bett-2:phone call*', 'bett-2:people in it', 'gordon-4:lights',
  'gordon-3:sentence*', 'gordon-3:nice time', 'gordon-3:halfway', 'bett-3:sentence*', 'bett-3:took it off you',
  'gordon-5:ruta', 'gordon-5:is gone', 'bett-5:ruta', 'bett-5:you know her',
]
/** Mails from the days when loneliness could cost somebody. None of them comes anymore, but older saves have them in the inbox, so the files stay. */
export const RETIRED = ['rutaquiet', 'colmquiet', 'nosound', 'colmrested', 'mugsone', 'mugsnone']
const parts = loadNext(story)

export const next: Story = {
  ...story, ...parts,
  answers: Object.fromEntries(Object.entries(parts.answers).map(([file, all]) => [file, all.filter((a) => !UNSAID.includes(a.id))])),
  edition: 2,
  as: { helpdesk: 'nev', wendy: 'wendy2', bett: 'bett2', ruta: 'ruta2', colm: 'colm2', 'colm-new': 'colm2-new', dunstan: 'pike', gordon: 'gordon2', 'gordon-new': 'gordon2-new' },
  // Simona's trial, 2026-12-29: these three had Bett's voice. The tidy models are too polite for her. Ruta hasn't been tried yet: she gets the same three, in another order, so that two people don't sound like one.
  alive: { bett: ['deepseek-flash', 'glm-flash', 'qwen-flash'], ruta: ['glm-flash', 'deepseek-flash', 'qwen-flash'] },
  days: { 1: 'day1', 2: 'day2', 3: 'day3', 4: 'day4', 5: 'day5', 6: 'day6', 7: 'day7' },
  states: {
    day1: { ...day1, about: day1.about!.replace('ten easy pictures', 'eight easy pictures') }, day1done,
    day2: { ...also(day2, { mail: 'colm' }, SEEN), about: 'Wendy returns the sample with one sentence more in it. Whoever wrote none gets one anyway, made from their own label. She also asks for something that the player would never say. Colm writes for the first time and wants names. Eight pictures and Lost property.' }, day2done,
    // Whoever has given Colm a name finds out the next morning where it went, or the same day if it is the last one.
    day3: also({ ...pairs(day3), about: 'Two pictures from day 1 return, changed to match what the player said about them. Wendy would like to have a goodbye, for later. Human or machine starts.' }, SEEN, ...NOTICE, ...courts(3), HEARD),
    day3cardigan: also({
      ...pairs(day3cardigan), about: 'Bett recognizes her own cardigan at a desk she never had. It is her last mail before somebody else writes from her address. Ruta asks the player to pick for her, and helping her counts as much as the second task.',
      // Whoever has written to her about it already isn't asked if they have seen it.
      enter: [{ oneOf: [{ when: { wroteTo: 'bett', today: ['cardigan', 'yellow', 'your desk'] }, mail: 'cardiganstill' }, { when: { all: [{ got: 'bettheard' }, no({ wroteTo: 'bett', today: [''] })] }, mail: 'cardiganheard' }, { when: { wroteTo: 'bett' }, mail: 'cardigan' }, { mail: 'cardigannew' }] }, waits(3), { mail: 'ticketopen', when: { signal: 'passedOn' } }],
      clockOut: [{ all: [{ read: 'day3' }, { any: ['cardigan', 'cardigannew', 'cardiganstill', 'cardiganheard'].map((read) => ({ read })) }, { any: [{ setDone: 'person01' }, { signal: 'rutaWaits' }, { signal: 'rutaTold' }] }] }],
    }, ...NOTICE),
    day4: {
      ...day4,
      about: 'Somebody else answers from her address and nobody says so. She helps with every picture, at once and for nothing, and her lines are wrong.',
      // Whoever gave Colm a name on the evening before finds out now.
      enter: [{ mail: 'day4' }, ...courts(4), { mail: 'goodmorning' }, SEEN, ...NOTICE, { assign: 'set04' }, { assign: 'person02' }],
      next: [{ when: { workDone: true }, to: 'day4evening' }],
    },
    day4evening: {
      ...day4evening,
      about: 'Ruta has noticed, too, knows how to find out, and says what a name in a picture does.',
      enter: [
        { oneOf: [{ when: HURT, mail: 'probationcool' }, { mail: 'probation' }] }, waits(4),
        { oneOf: [{ when: { wroteTo: 'ruta' }, mail: 'rutabett' }, { mail: 'rutabettnew' }] },
      ],
      clockOut: [{ all: [{ read: 'day4' }, { read: 'goodmorning' }, ...['probation', 'probationcool'].map(readIfGot), { any: RUTA.map((read) => ({ read })) }] }],
    },
    day5: {
      day: 5,
      title: 'The radio', about: 'Saying in the pictures that the radio plays costs five points for good, and Ruta hears hers play until morning. If Colm likes the player, he sends a hint without being asked.',
      enter: [
        { mail: 'day5' }, ...courts(5), LOW, { mail: 'radio', when: no({ taken: 'ruta' }) },
        // Everybody hears from him in the middle of the week, or he is a stranger by the time he stands in that window.
        { oneOf: [{ when: { all: [no({ taken: 'colm' }), { mood: 'colm', from: 'good' }] }, mail: 'colmtip' }, { when: no({ taken: 'colm' }), mail: 'threecats' }] },
        SEEN, { assign: 'set05' }, { assign: 'image01' },
      ],
      next: [{ when: { setDone: 'set05' }, to: 'day5evening' }],
      clockOut: [],
      blocked: day5.blocked,
    },
    day5evening: {
      day: 5,
      title: 'Is the radio on?', about: 'Ruta says what became of her radio, and Nev that somebody else used his name in the assistant.',
      enter: [
        waits(5),
        { mail: 'stillon', when: { all: [RADIO_ON, no({ taken: 'ruta' })] } },
        { mail: 'battery', when: { all: [RADIO_OFF, no({ taken: 'ruta' })] } },
        // Two test players took the wrong line for a mistake of the game, so somebody says it.
        { mail: 'notnev' },
      ],
      clockOut: [{ all: [{ workDone: true }, { read: 'day5' }, ...['yournumber', 'radio', 'stillon', 'battery', 'notnev'].map(readIfGot)] }],
      blocked: 'Your work for today is not finished, or you have unread mail.',
    },
    day6: {
      day: 6,
      title: 'Trains', about: 'A second chair is empty at the dinner, with the radio of Ruta on it. Calling it a family of seven is right, and puts her on it. The trains start harmless and end with people the player knows. The last one goes where it wants.',
      enter: [
        { mail: 'day6' }, ...courts(6), { mail: 'fourteen', when: no({ taken: 'ruta' }) }, { mail: 'colmnote', when: no({ taken: 'colm' }) },
        SEEN, { assign: 'set06' }, { assign: 'train01' },
      ],
      next: [{ when: { workDone: true }, to: 'day6evening' }],
      clockOut: [],
      blocked: 'Your work for today is not finished.',
    },
    day6evening: {
      day: 6,
      title: 'The mugs', about: 'Whoever a train took writes about it: one person or two, by the track that the player gave the fifth train. Gordon has gone through the list, and everybody is still on it. Ruta writes about the second chair, and somebody writes from the address of Bett: herself, if her name was said three times.',
      enter: [
        { free: 'bett', when: BETT_OUT }, waits(6),
        ...Object.entries(TRAINS).map(([routed, mail]) => ({ mail, when: { routed } })),
        { mail: 'rutaseven', when: { all: [SEVEN, no({ taken: 'ruta' })] } }, { mail: 'rutachair', when: no({ any: [SEVEN, { taken: 'ruta' }] }) },
        // He has seen the label of the dinner. Whoever called it a family of seven isn't told to go on.
        { oneOf: [{ when: { all: [SEVEN, no({ taken: 'ruta' }), no({ taken: 'colm' })] }, mail: 'mugsseven' }, { when: { all: [no({ taken: 'ruta' }), no({ taken: 'colm' })] }, mail: 'mugsboth' }] },
        // The last one, so that it lies on top.
        { oneOf: [{ when: BETT_OUT, mail: 'bettback' }, { mail: 'bettseat' }] },
      ],
      clockOut: [{ all: [{ read: 'day6' }, ...['mugsboth', 'mugsseven', 'bettback', 'bettseat', 'rutaseven', 'rutachair', 'fourteen', 'colmnote', ...Object.values(TRAINS)].map(readIfGot)] }],
      blocked: 'You have unread mail.',
    },
    day7: {
      day: 7,
      title: 'The building', about: 'Whoever called it a family of seven has lost Ruta this morning. Gordon sends an automatic reply, and then something else has his job. It answers at once and really helps. Colm is working late on the top floor and tells everybody which window is his. All pictures want the line in which nobody is there, and then the lights in the building have to go out, his last.',
      enter: [
        { take: 'ruta', when: SEVEN },
        { mail: 'away' }, { mail: 'atonce' }, ...courts(7), nowElse('ruta', 'rutarested'), { mail: 'bedside', when: no({ taken: 'ruta' }) }, { mail: 'nineteen', when: BETT_OUT },
        // On top: one has to know him before the window.
        { mail: 'colmlate', when: no({ taken: 'colm' }) },
        SEEN, { assign: 'set07' }, { assign: 'night01' },
      ],
      next: [{ when: { workDone: true }, to: 'day7evening' }],
      clockOut: [],
      blocked: 'Your work for today is not finished.',
    },
    day7evening: {
      day: 7,
      title: 'Eleven o\'clock', about: 'If the player switched off the light on the top floor, Nev has gone up and found nobody, and Colm still answers, in the dark. If it was left on, Colm is there and has seen something. That costs fifteen points.',
      enter: [
        waits(7),
        { mail: 'topfloor', when: { all: [COLM_OUT, no({ taken: 'colm' })] } },
        { mail: 'electricity', when: COLM_LIT }, { mail: 'eleven', when: { all: [COLM_LIT, no({ taken: 'colm' })] } },
      ],
      clockOut: [{ all: [{ read: 'away' }, ...['atonce', 'rutarested', 'bedside', 'nineteen', 'colmlate', 'topfloor', 'electricity', 'eleven'].map(readIfGot)] }],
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
  // The table on the evening of day 6: who sits there, and who got away. The building on day 7.
  closing: { 6: [
    { when: { all: [BETT_OUT, RUTA_IN] }, photo: 'f12', alt: 'Five people at a dinner table smile at the camera. A thin woman in a grey sweater sits with them and looks frightened. The chair in the middle is empty.', text: 'A family of seven having dinner. One of them is late.' },
    { when: BETT_OUT, photo: 'f01', alt: 'Five people at a dinner table. The chair in front is empty.', text: 'Five people having dinner. This label could not be corrected.' },
    { when: RUTA_IN, photo: 'f11', alt: 'Seven people at a dinner table, all with the same smile. One wears a yellow cardigan, one a grey sweater. A small radio stands on the table.', text: 'A family of seven having dinner. Thank you for your help.' },
    { photo: 'f13', alt: 'Six people at a dinner table, all with the same smile. One of them wears a yellow cardigan.', text: 'A family of six having dinner. We had expected seven.' },
  ], 7: [
    { when: COLM_LIT, photo: 'f33', alt: 'An office building at night. One window on the top floor is lit, and a man is standing in it.', text: 'An office building at night. One light could not be switched off.' },
    { photo: 'f34', alt: 'An office building at night. All the windows are dark.', text: 'An office building at night. Nobody is working late.' },
  ] },
  goodbyes: { ...story.goodbyes, 7: 'Thank you for your work. Please leave the building in the dark.' },
  remarks: { from: 2 },
  // Martin and Perpetua count as well: Bett and the mail program know them.
  names: {
    notice: 'nameseen', training: 'names', capital: ['Pike', 'Oakes'],
    people: { ...Object.fromEntries(['gordon', 'wendy', 'bett', 'ruta', 'colm', 'dunstan', 'martin', 'perpetua'].map((x) => [x, story.people[x].name])), helpdesk: 'Nev Stobbs' },
    known: { bett: ['parrot', 'capital letters', 'cardigan'], ruta: ['the radio', 'says sorry', 'always sorry', 'hears'], dunstan: ['wrong lines', 'wrong ones', 'servers before', 'was let go', 'on no list'] },
  },
  voices: {
    7: { 'gordon-new': 'gordonhelps-7', dunstan: 'pike-7' },
    // Whoever is taken over on a later day speaks like this, too.
    5: { gordon: 'gordon-5', 'bett-new': 'bett-5', ruta: 'ruta-4', 'ruta-new': 'rutanew-5', colm: 'colm-4', 'colm-new': 'colmnew-5' },
    1: { ...story.voices[1], helpdesk: 'nev-1' },
    2: { ...story.voices[2], helpdesk: 'nev-1', ruta: 'ruta-2', colm: 'colm-2', dunstan: 'pike-2' },
    3: { ...story.voices[3], helpdesk: 'nev-1' },
    // Bett's fear has got her by now, whatever the player did.
    4: { gordon: 'gordon-4', wendy: 'wendy-4', 'bett-new': 'bett-4', helpdesk: 'nev-4', ruta: 'ruta-4', colm: 'colm-4' },
  },
  // Only labels cost somebody now (`take` in the states). Bett is the exception: her fear gets her on day 4 (content/next/moods.json). And Gordon, who can't be saved: from day 7 on a better boss has his job.
  replaced: { gordon: 7 }, replacedWhen: { gordon: { all: [] } }, lastWords: ['away'], gone: {},
  // Writing to people is the game now, so it teaches nothing, except to somebody who isn't one.
  // Five right ones of eight keep the score where it is, so whoever is honest about three pictures a day isn't ruined by it.
  // It is about writing, so there are more mails. One costs about 0.1 cents, 0.25 at the end of a long friendship (2026-12-31).
  rules: { ...story.rules, right: 3, mail: 0, taught: 3, mails: 40, named: 5 },
  // Lights out and the telephone calls are gone. Whether Lost property stays is open.
  pool: ['lost'],
}
