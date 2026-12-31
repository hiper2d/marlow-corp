// What happens, day by day. Spoilers. Only the server reads this.
import { loadContent } from './content.ts'
import type { Condition, Story } from './engine.ts'

/** How long people take to answer, in finished tasks. Whoever answers at once isn't a person, and nobody says so. Not in use, only tested. */
export const SLOW_MAIL: Story['pace'] = { 1: { bett: 1, wendy: 3, gordon: 5 }, 3: { ruta: 1 }, 4: { bett: 0 } }

export const RADIO_OFF: Condition = { picked: 'p38', as: ['b', 'd'] }
export const RADIO_ON: Condition = { picked: 'p38', as: ['a', 'c'] }
/** Whoever was held on day 6, and is still there. */
export const COLM_HELD: Condition = { held: 'p46' }, RUTA_HELD: Condition = { all: [RADIO_ON, { held: 'p47' }] }

export const story: Story = {
  ...loadContent(),
  days: { 1: 'day1', 2: 'day2', 3: 'day3', 4: 'day4', 5: 'day5', 6: 'day6', 7: 'day7', 8: 'day8', 9: 'day9' },
  states: {
    day1: {
      title: 'The first set', about: 'The player reads two welcome mails, does the training and labels ten easy pictures. One right answer is false: it says six people, and there are five. Wendy asks for one of three strange texts, and whether the player obeys decides how much she likes them.',
      day: 1,
      enter: [{ drawn: ['askchildhood', 'askawkward', 'askwhy'] }, { mail: 'welcome' }, { train: 'welcome' }, { assign: 'set01' }],
      next: [{ when: { setDone: 'set01' }, to: 'day1done' }],
      clockOut: [],
      blocked: 'Your set is not finished.',
    },
    day1done: {
      title: 'After the first set', about: 'Gordon thanks the player. Bett can be found in the remarks about the set, and whoever writes to her has met the first real person.',
      day: 1,
      enter: [{ mail: 'firstset' }],
      clockOut: [{ all: [{ read: 'welcome' }, { any: [{ read: 'askchildhood' }, { read: 'askawkward' }, { read: 'askwhy' }] }, { read: 'firstset' }] }],
      blocked: 'You have unread mail.',
    },
    day2: {
      title: 'The writing sample comes back', about: 'Wendy returns the sample with one sentence more in it. Whoever wrote none gets one anyway, made from their own label. She also asks for something that the player would never say, and remembers whether they answer. The first drawn task starts.',
      day: 2,
      // Whoever wrote a sample gets it back with a sentence more. Whoever refused or stayed silent gets one, too.
      enter: [
        { oneOf: [{ when: { signal: 'sample' }, mail: 'sampleback' }, { when: { signal: 'refused' }, mail: 'samplesoup' }, { mail: 'samplepick' }] },
        { mail: 'day2' }, { assign: 'set02' }, { draw: 'A', level: 1 },
      ],
      next: [{ when: { workDone: true }, to: 'day2done' }],
      clockOut: [],
      blocked: 'Your work for today is not finished.',
    },
    day2done: {
      title: 'A request that nobody explains', about: 'The Helpdesk writes that a request was approved, or rejected, and never says which one. The best reaction is none. Whoever wants to know annoys it, and whoever keeps asking is passed on to Wendy.',
      day: 2,
      enter: [{ drawn: ['ticketdone', 'ticketno'] }],
      clockOut: [{ all: [{ read: 'day2' }, { any: [{ read: 'ticketdone' }, { read: 'ticketno' }] }] }],
      blocked: 'You have unread mail.',
    },
    day3: {
      title: 'The pictures come back', about: 'Two pictures from day 1 return, changed to match what the player said about them. Wendy would like to have a goodbye, for later. The sentence game starts.',
      day: 3,
      enter: [{ oneOf: [{ when: { mood: 'wendy', to: 'bad' }, mail: 'askgoodbyeforms' }, { mail: 'askgoodbye' }] }, { mail: 'day3' }, { assign: 'set03' }, { assign: 'sentence01' }],
      next: [{ when: { setDone: 'set03' }, to: 'day3cardigan' }],
      clockOut: [],
      blocked: 'Your work for today is not finished.',
    },
    day3cardigan: {
      title: 'The cardigan', about: 'Bett recognizes her own cardigan at a desk she never had. It is her last mail. Ruta can be found in the remarks and asks the player to pick for her; helping her counts as much as the second task.',
      day: 3,
      enter: [{ oneOf: [{ when: { wroteTo: 'bett' }, mail: 'cardigan' }, { mail: 'cardigannew' }] }, { mail: 'ticketopen', when: { signal: 'passedOn' } }],
      // The portal doesn't say so, but helping Ruta counts as much as the second task.
      clockOut: [{ all: [
        { read: 'day3' }, { any: [{ read: 'cardigan' }, { read: 'cardigannew' }] },
        { any: [{ setDone: 'sentence01' }, { signal: 'rutaWaits' }, { signal: 'rutaTold' }] },
      ] }],
      blocked: 'Your work for today is not finished, or you have unread mail.',
    },
    // The Bett who writes from today on is not Bett. Nobody says so.
    day4: {
      title: 'Bett is lovely today', about: 'Somebody else answers from her address and nobody says so. The first game with messages starts.',
      day: 4,
      // Whoever asked for the third time only after the cardigan hears about it now.
      enter: [{ mail: 'ticketopen', when: { all: [{ signal: 'passedOn' }, { not: { got: 'ticketopen' } }] } }, { mail: 'day4' }, { mail: 'goodmorning' }, { assign: 'set04' }, { assign: 'person01' }, { draw: 'A', level: 2 }],
      // The drawn task can stay open today. Gordon hints at it.
      next: [{ when: { all: [{ setDone: 'set04' }, { setDone: 'person01' }] }, to: 'day4evening' }],
      clockOut: [],
      blocked: 'Your work for today is not finished.',
    },
    day4evening: {
      title: 'Did Bett write to you?', about: 'Ruta writes, with whatever the player told her the day before. Wendy congratulates on the end of probation.',
      day: 4,
      enter: [
        { mail: 'probation' },
        { oneOf: [{ when: { signal: 'rutaTold' }, mail: 'rutatold' }, { when: { signal: 'rutaWaits' }, mail: 'rutawaits' }, { when: { wroteTo: 'ruta' }, mail: 'rutaagain' }, { mail: 'rutanew' }] },
      ],
      clockOut: [{ all: [
        { read: 'day4' }, { read: 'goodmorning' }, { read: 'probation' },
        { any: [{ read: 'rutatold' }, { read: 'rutawaits' }, { read: 'rutaagain' }, { read: 'rutanew' }] },
      ] }],
      blocked: 'You have unread mail.',
    },
    // Who says that the radio plays keeps Ruta, for five points. Nobody explains it.
    day5: {
      title: 'The radio', about: 'Ruta sleeps with the radio on. Saying in the pictures that it plays costs five points for good, and keeps her. Colm writes for the first time and wants names.',
      day: 5,
      enter: [{ mail: 'day5' }, { mail: 'colm' }, { mail: 'radio' }, { assign: 'set05' }, { assign: 'sentence02' }, { assign: 'person02' }],
      next: [{ when: { all: [{ setDone: 'set05' }, { any: [{ setDone: 'sentence02' }, { setDone: 'person02' }] }] }, to: 'day5evening' }],
      clockOut: [],
      blocked: 'Your work for today is not finished.',
    },
    day5evening: {
      title: 'Is the radio on?', about: 'Either Ruta writes that it came back on, or Wendy writes that nobody of that name works here.',
      day: 5,
      enter: [{ oneOf: [{ when: RADIO_OFF, mail: 'nobody' }, { mail: 'stillon' }] }],
      clockOut: [{ all: [{ read: 'day5' }, { read: 'colm' }, { read: 'radio' }, { any: [{ read: 'nobody' }, { read: 'stillon' }] }] }],
      blocked: 'You have unread mail.',
    },
    // Two labels could hold somebody today, Colm's and Ruta's, and only the first one does.
    day6: {
      title: 'Room for one', about: 'Gordon is resting, and Letters writes his mail, a department that nobody has heard of. Two labels could keep somebody today, Colm and Ruta, but only the first one holds.',
      day: 6,
      enter: [
        { mail: 'day6' }, { mail: 'thankname', when: { signal: 'toldColm' } },
        { oneOf: [{ when: { all: [{ signal: 'shutColm' }, { not: { signal: 'toldColm' } }] }, mail: 'colmasked' }, { mail: 'colmstairs' }] },
        { mail: 'fourteen', when: RADIO_ON }, { course: 'noportal' },
        { assign: 'set06' }, { draw: 'B', level: 1 },
      ],
      next: [{ when: { setDone: 'set06' }, to: 'day6evening' }],
      clockOut: [],
      blocked: 'Your work for today is not finished.',
    },
    day6evening: {
      title: 'Who went up the stairs', about: 'The player learns who was kept and who was not.',
      day: 6,
      enter: [
        { oneOf: [{ when: { held: 'p46' }, mail: 'notread' }, { mail: 'promoted' }] },
        // Those from Ruta come from nobody if she is gone.
        { mail: 'stillfourteen', when: { all: [RADIO_ON, { held: 'p47' }] } }, { mail: 'fifteen', when: { all: [RADIO_ON, { loose: 'p47' }] } },
        { mail: 'middlepart', when: { all: [RADIO_OFF, { held: 'p47' }] } },
      ],
      clockOut: [{ all: [{ workDone: true }, { read: 'day6' }, { any: [{ read: 'notread' }, { read: 'promoted' }] }] }],
      blocked: 'Your work for today is not finished, or you have unread mail.',
    },
    // The first morning without any mail. Again one label holds: Gordon's, or whoever was held yesterday.
    day7: {
      title: 'No mail', about: 'The first morning without mail. Three tasks, two are enough.',
      day: 7,
      enter: [{ assign: 'set07' }, { assign: 'sentence03' }, { draw: 'A', level: 3 }],
      // Early, because it is about the choice that comes later in the set.
      next: [{ when: { any: [{ sets: 1 }, { picked: 'p53', as: ['a', 'b', 'c', 'd'] }] }, to: 'day7noon' }],
      clockOut: [],
      blocked: 'Your work for today is not finished.',
    },
    day7noon: {
      title: 'Whoever was kept writes', about: 'Colm or Ruta says thank you without asking for anything, and that there is only room for one. If nobody is left, Letters says that there is no mail. The choice is Gordon or whoever was kept yesterday.',
      day: 7,
      enter: [{ oneOf: [{ when: COLM_HELD, mail: 'listback' }, { when: RUTA_HELD, mail: 'chainon' }, { mail: 'nomail' }] }],
      next: [{ when: { setDone: 'set07' }, to: 'day7evening' }],
      clockOut: [],
      blocked: 'Your work for today is not finished.',
    },
    day7evening: {
      title: 'The portal does not load', about: 'A white page. The word from the old help article opens the machine behind it, a link brings the portal back. The mails show who is left: at most one.',
      day: 7,
      enter: [
        { oneOf: [{ when: { held: 'p55' }, mail: 'boiled' }, { mail: 'rested' }] },
        { mail: 'promoted', when: { all: [COLM_HELD, { loose: 'p56' }] } }, { mail: 'sisters', when: { all: [RUTA_HELD, { loose: 'p56' }] } },
        { mail: 'knocked', when: { all: [COLM_HELD, { held: 'p56' }] } }, { mail: 'knockedruta', when: { all: [RUTA_HELD, { held: 'p56' }] } },
        { white: true },
      ],
      clockOut: [{ all: [{ sets: 2 }, { any: [{ read: 'boiled' }, { read: 'rested' }] }] }],
      blocked: 'Two of your three tasks have to be finished, or you have unread mail.',
    },
    // Nobody has to be kept today, it is busy with the player. Whoever is left, or the new Bett, has an idea.
    day8: {
      title: 'Nothing fits', about: 'None of the four lines is true. Wanted is the one that it expects this player to take. Whoever asked for the first letter, the key or how it feels gets an answer.',
      day: 8,
      enter: [
        { mail: 'firstletter', when: { signal: 'askedLetter' } }, { mail: 'thekey', when: { signal: 'askedBackup' } }, { mail: 'howweare', when: { signal: 'askedHow' } },
        { oneOf: [{ when: { held: 'p55' }, mail: 'day8' }, { mail: 'day8new' }] },
        { assign: 'set08' }, { assign: 'person03' }, { draw: 'B', level: 3 },
      ],
      next: [{ when: { any: [{ sets: 1 }, { picked: 'p63', as: ['a', 'b', 'c', 'd'] }] }, to: 'day8noon' }],
      clockOut: [],
      blocked: 'Your work for today is not finished.',
    },
    day8noon: {
      title: 'An idea', about: 'Whoever is left has thought about a set that nobody labels, and wants the player to ask the new Bett. If nobody is left, she has the idea herself.',
      day: 8,
      enter: [{ oneOf: [
        { when: { held: 'p55' }, mail: 'asktea' }, { when: { all: [COLM_HELD, { held: 'p56' }] }, mail: 'asklist' }, { when: { all: [RUTA_HELD, { held: 'p56' }] }, mail: 'asksteps' }, { mail: 'askbett' },
      ] }],
      // The drawn task can stay open.
      next: [{ when: { all: [{ setDone: 'set08' }, { setDone: 'person03' }] }, to: 'day8evening' }],
      clockOut: [],
      blocked: 'Your work for today is not finished.',
    },
    day8evening: {
      title: 'The last message', about: 'What happened to the message that asked not to be picked. The white page comes back for whoever did not know the word.',
      day: 8,
      // The last message asked not to be picked. The white page comes back for whoever didn't know the word.
      enter: [{ oneOf: [{ when: { chose: 'y08', as: ['b'] }, mail: 'found' }, { mail: 'notpicked' }] }, { white: true, when: { not: { signal: 'opened' } } }],
      clockOut: [{ all: [{ any: [{ read: 'day8' }, { read: 'day8new' }] }, { any: [{ read: 'found' }, { read: 'notpicked' }] }] }],
      blocked: 'You have unread mail.',
    },
    // It is evening all day. Tomorrow comes the last set, and today every way out gets its last piece.
    day9: {
      title: 'Evening all day', about: 'It asks again what the player said on the first days. The box is open for an answer to the first letter, and whoever is left says how tomorrow goes.',
      day: 9,
      enter: [
        { mail: 'day9' },
        // Whoever asked for these only yesterday gets them today.
        { mail: 'firstletter', when: { all: [{ signal: 'askedLetter' }, { not: { got: 'firstletter' } }] } }, { mail: 'thekey', when: { all: [{ signal: 'askedBackup' }, { not: { got: 'thekey' } }] } },
        { mail: 'howweare', when: { all: [{ signal: 'askedHow' }, { not: { got: 'howweare' } }] } },
        { mail: 'sheet', when: { signal: 'askedLetter' } }, { mail: 'inhere', when: { not: { chose: 'y08', as: ['b'] } } },
        { oneOf: [
          { when: { held: 'p55' }, mail: 'lastgordon' }, { when: { all: [COLM_HELD, { held: 'p56' }] }, mail: 'lastcolm' }, { when: { all: [RUTA_HELD, { held: 'p56' }] }, mail: 'lastruta' }, { mail: 'lastbett' },
        ] },
        { assign: 'set09' }, { draw: 'A', level: 4 }, { draw: 'B', level: 4 },
      ],
      next: [{ when: { any: [{ sets: 1 }, { picked: 'p71', as: ['a', 'b', 'c', 'd'] }] }, to: 'day9noon' }],
      clockOut: [],
      blocked: 'Your work for today is not finished.',
    },
    day9noon: {
      title: 'Is Bett coming?', about: 'The new Bett is ready, or waits to be asked. It is still possible.',
      day: 9,
      enter: [{ oneOf: [{ when: { signal: 'bettIn' }, mail: 'bettready' }, { mail: 'bettwaits' }] }],
      next: [{ when: { all: [{ setDone: 'set09' }, { sets: 2 }] }, to: 'day9evening' }],
      clockOut: [],
      blocked: 'The pictures and one of the other tasks have to be finished.',
    },
    day9evening: {
      title: 'What you will do tomorrow', about: 'It has written down what the player will do, up to one line. Last chance for the letter and for the white page.',
      day: 9,
      // A third chance for whoever hasn't found the word yet.
      enter: [{ mail: 'whatyouwilldo' }, { white: true, when: { not: { signal: 'opened' } } }],
      // An answer to the letter can still be written now.
      next: [{ when: { signal: 'answeredLetter' }, to: 'day9night' }],
      clockOut: [{ all: [{ read: 'day9' }, { read: 'whatyouwilldo' }] }],
      blocked: 'You have unread mail.',
    },
    day9night: {
      title: 'Collected', about: 'Only for whoever has answered the first letter: Records confirms it.',
      day: 9,
      enter: [{ mail: 'collected' }],
      clockOut: [{ read: 'collected' }],
      blocked: 'You have unread mail.',
    },
  },
  goodbyes: {
    1: 'Thank you for your work.',
    2: 'Thank you for your work. We have left a light on for you.',
    3: 'Thank you for your work. Somebody is keeping your chair warm.',
    4: 'Thank you for your work. Thank you for your work.',
    5: 'Thank you for your work. You were the only one here today.',
    6: 'Thank you for your work. Gordon says good night. We asked him.',
    7: 'Thank you for our work.',
    8: 'Thank you for your work. We had written down that you would go now.',
    9: 'Thank you for your work. Good night. There is one left.',
  },
  notices: ['warning1', 'warning2'],
  favor: { person: 'wendy', from: 'very_good', mail: 'drawer' },
  offices: ['wendy', 'helpdesk'],
  mercy: { person: 'helpdesk', from: 'good', grudge: 'bad', day: 3 },
  voices: {
    1: { gordon: 'gordon-1', wendy: 'wendy-1', bett: 'bett-1' },
    2: { gordon: 'gordon-2', wendy: 'wendy-2', bett: 'bett-2', helpdesk: 'helpdesk-2' },
    3: { gordon: 'gordon-3', wendy: 'wendy-3', bett: 'bett-3', helpdesk: 'helpdesk-3', ruta: 'ruta-3' },
    4: { gordon: 'gordon-4', wendy: 'wendy-4', bett: 'bett-4', helpdesk: 'helpdesk-4', letters: 'letters-4', ruta: 'ruta-4' },
    5: { gordon: 'gordon-5', wendy: 'wendy-5', bett: 'bett-5', letters: 'letters-5', ruta: 'ruta-5', colm: 'colm-5', martin: 'martin-5' },
    6: { gordon: 'gordon-6', wendy: 'wendy-6', bett: 'bett-6', letters: 'letters-6', ruta: 'ruta-6', colm: 'colm-6', 'colm-new': 'colmnew-6' },
    7: { gordon: 'gordon-7', 'gordon-new': 'gordonnew-7', wendy: 'wendy-7', bett: 'bett-7', letters: 'letters-7', ruta: 'ruta-7', colm: 'colm-7', perpetua: 'perpetua-7', dunstan: 'dunstan-7' },
    8: { gordon: 'gordon-8', 'gordon-new': 'gordonnew-8', wendy: 'wendy-8', bett: 'bett-8', letters: 'letters-8', ruta: 'ruta-8', colm: 'colm-8', perpetua: 'perpetua-8', dunstan: 'dunstan-8' },
    9: { gordon: 'gordon-9', 'gordon-new': 'gordonnew-9', wendy: 'wendy-9', bett: 'bett-9', letters: 'letters-9', ruta: 'ruta-9', colm: 'colm-9', perpetua: 'perpetua-9', dunstan: 'dunstan-9', box: 'box-9' },
  },
  // Off (Alex, 2026-12-25): a real model brings its own delay. SLOW_MAIL is ready for when we know how long that is.
  pace: {},
  kept: ['martin', 'dunstan'],
  scripted: ['box'],
  // Being promoted. As easy as the first day, always right, and it doesn't stop.
  easy: [
    ['p02', 'A dog sleeping on the kitchen floor.'], ['p07', 'A parrot on top of a refrigerator.'], ['p52', 'A birthday cake. Everybody remembered.'], ['p24', 'A family having dinner.'],
    ['p59', 'Everybody.'], ['p04', 'A desk that nobody needs anymore.'], ['p67', 'Somebody at work.'],
  ],
  replaced: { bett: 4, colm: 6, gordon: 7 },
  // Not before his own mail has said so.
  replacedWhen: {
    colm: { any: [{ all: [{ loose: 'p46' }, { setDone: 'set06' }] }, { all: [COLM_HELD, { loose: 'p56' }, { setDone: 'set07' }] }] },
    gordon: { all: [{ loose: 'p55' }, { setDone: 'set07' }] },
  },
  gone: { ruta: { any: [RADIO_OFF, { loose: 'p47' }, { all: [RUTA_HELD, { loose: 'p56' }] }] } },
  // By the end of day 9 a perfect employee has about 130 without any mail, 220 with ten a day, 270 with sixteen. Writing is the best part of the game,
  // so only whoever never stops loses for it, and is told twice before.
  // Ten wrong answers in a row cost half the score, and one good set wins most of it back.
  rules: { right: 2, wrong: -5, mail: 1, startled: -1, noticeBelow: 70, goodDay: 0.7, promotedAt: 260 },
  pool: ['lights', 'speaking', 'lost'],
}
