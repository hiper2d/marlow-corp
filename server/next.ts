// The second version of the game (docs/design_v2.md), as far as it is built: days 1 to 3. Spoilers.
// Wendy, Nev, Bett and Ruta like the player more or less, and Ruta is there a day earlier.
// It is the first story with other parts. What isn't named here is as it was. Closed unless MARLOW_NEXT is "on".
import { loadNext } from './content.ts'
import { story } from './story.ts'
import type { State, Story } from './types.ts'

const { day1, day1done, day2, day2done, day3, day3cardigan } = story.states
/** Human or machine comes a day earlier, in place of the sentences. */
const pairs = (s: State): State => JSON.parse(JSON.stringify(s).replaceAll('sentence01', 'person01'))

export const next: Story = {
  ...story, ...loadNext(story),
  edition: 2,
  as: { helpdesk: 'nev', wendy: 'wendy2' },
  days: { 1: 'day1', 2: 'day2', 3: 'day3' },
  states: { day1, day1done, day2, day2done, day3: pairs(day3), day3cardigan: pairs(day3cardigan) },
  voices: {
    1: { ...story.voices[1], helpdesk: 'nev-1' },
    2: { ...story.voices[2], helpdesk: 'nev-1', ruta: 'ruta-2' },
    3: { ...story.voices[3], helpdesk: 'nev-1' },
  },
  // Writing to people is the game now, so it teaches nothing. Later only mails to somebody who has been replaced will.
  rules: { ...story.rules, mail: 0 },
  // Lights out and the telephone calls are gone. Whether Lost property stays is open.
  pool: ['lost'],
}
