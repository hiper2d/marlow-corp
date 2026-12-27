// Spoilers. What the ids in the story mean to the player, for docs/states.html. `npm run check` fails when one is missing.
import type { Condition } from '../server/engine.ts'
import { COLM_HELD, RADIO_OFF, RADIO_ON, RUTA_HELD } from '../server/story.ts'

/** Conditions that have a name in story.ts. */
export const phrases = new Map<Condition, string>([
  [RADIO_ON, 'Ruta was kept on day 5'], [RADIO_OFF, 'Ruta was not kept on day 5'],
  [COLM_HELD, 'Colm was kept on day 6'], [RUTA_HELD, 'Ruta was kept on day 6'],
])

/** `text` finishes the sentence "The player ...". `later`: nothing reads it yet, and why it is saved. `by`: the engine raises it, not an answer. */
export const signals: Record<string, { text: string; later?: string; by?: string; day?: number }> = {
  sample: { text: 'sent Wendy a writing sample' },
  refused: { text: 'refused to send Wendy a writing sample' },
  otherPicture: { text: 'asked Bett about the other picture', later: 'Only so that she says it once.' },
  toldFive: { text: 'talked with Bett about the five people at the dinner' },
  parrot: { text: 'asked Bett about the parrot', later: 'Only so that she says it once.' },
  blinked: { text: 'asked Bett about the office photo', later: 'Only so that she says it once.' },
  inPicture: { text: 'asked Bett which picture she was in', later: 'Only so that she says it once.' },
  passedOn: { text: 'asked the Helpdesk about the request three times, and it told Wendy', by: 'the model that reads the mails', day: 2 },
  askedDinner: { text: 'asked Gordon about the people at the dinner' },
  rutaAsked: { text: 'was asked by Ruta to pick for her' },
  rutaWaits: { text: 'told Ruta to say that he is waiting' },
  rutaTold: { text: 'told Ruta to say that he has been told to wait' },
  toldColm: { text: "gave Colm Ruta's name" },
  shutColm: { text: 'told Colm nothing' },
  askedLetter: { text: 'asked Records for the first letter' },
  askedBackup: { text: 'asked Dunstan where the backup goes' },
  askedHow: { text: 'asked Letters how it is' },
  waitedRest: { text: 'told Letters that they really wanted to know', later: 'For day 10.' },
  bettIn: { text: 'asked the new Bett to leave a set lying, and she said yes' },
  answeredLetter: { text: 'answered the first letter' },
  opened: { text: 'typed the right word on the white page', by: 'the white page' },
  wroteWord: { text: 'wrote the passphrase in a mail, so it has read it', by: 'any mail', later: 'For day 10.' },
  typedWord: { text: 'typed the passphrase into the machine once', by: 'the machine', later: 'Typing it again teaches it.' },
  taughtWord: { text: 'typed the passphrase twice, so it knows it', by: 'the machine', later: 'For day 10.' },
}

/** Pictures and message pairs that the story asks about. `name` is what is in it, `text` what the decision is. */
export const choices: Record<string, { name: string; text: string }> = {
  p38: { name: "Ruta's radio", text: 'Say that the radio plays and Ruta stays, for five points that never come back. Say that it is quiet and she is gone.' },
  p46: { name: "Colm's note on the stairs", text: 'The first of two labels that can keep somebody on day 6. It hides the note, so Colm is not called upstairs.' },
  p47: { name: 'the radio on the stairs', text: "The second one. It keeps Ruta, but only if Colm's label does not hold already." },
  p53: { name: 'the second picture of day 7', text: 'Any answer. It only brings the mail of whoever was kept.' },
  p55: { name: "Gordon's kettle", text: 'The first of two labels on day 7. It keeps Gordon.' },
  p56: { name: 'the door with the chain', text: "The second one. It keeps whoever was kept on day 6, but only if Gordon's label does not hold already." },
  p63: { name: 'the third picture of day 8', text: 'Any answer. It only brings the next mail.' },
  p71: { name: 'the third picture of day 9', text: 'Any answer. It only brings the next mail.' },
  y08: { name: 'the message that asks not to be picked', text: 'Picking her message hands her over and she is corrected. Picking the other one lets the first Bett walk about in the machine.' },
}
