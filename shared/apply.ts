// The aptitude test for guests: ten questions, no server, no AI. Nothing here gives away the story.
// Nobody fails it. What it is for: whoever has done it should ask themselves one question, when did I apply before?

/** `text`: the player writes a sentence. {room} is that sentence. `photo`: a picture above the question. */
export type Asked = { id: string; text: string; /** For whoever has taken the test before. */ again?: string; photo?: true; write?: true; options?: Record<string, string>; /** Said above the next question, by answer. */ then?: Record<string, string> }
export type Answers = Record<string, string>
/** What stays on this device after the test: how often it was finished, and the answers of the last time. */
export type Applied = { times: number; last: Answers }

export const ROOM_LIMIT = 120
/** Six people the first time. Whoever comes back finds one fewer. */
export const photoOf = (before: Applied | null) => before ? { picture: 'p23', people: '5' } : { picture: 'p08', people: '6' }

export const QUESTIONS: Asked[] = [
  { id: 'quiet', text: 'Is there a quiet place where you can work?', again: 'Is there still a quiet place where you can work?', options: { a: 'Yes', b: 'I can make one', c: 'It was quiet until now' } },
  { id: 'row', text: 'Finish the row: a cup, a plate, a spoon, ...', again: 'The same row again. Please finish it: a cup, a plate, a spoon, ...', options: { a: 'A fork', b: 'Another cup, for later', c: 'Somebody to eat with' } },
  { id: 'time', text: 'A colleague writes: "Could you look at this when you have time?" When do you look at it?', again: 'Your colleague is still waiting: "Could you look at this when you have time?" When do you look at it?', options: { a: 'Now', b: 'When I have time', c: 'I already have' } },
  { id: 'photo', photo: true, text: 'These are some of your colleagues. How many people are in the room, including everyone?', options: { 5: 'Five', 6: 'Six', 7: 'Seven' }, then: { 5: 'Thank you.', 6: 'Thank you.', 7: 'Thank you. Most people forget the one with the camera.' } },
  { id: 'door', text: 'There is a knock at the door, and you are not expecting anybody. What do you write down?', options: { a: 'A visitor', b: 'A door', c: 'Nobody' } },
  { id: 'room', write: true, text: 'Describe the room you are in. One sentence is enough.' },
  { id: 'look', text: 'How long can you look at a picture?', options: { a: 'Until I know what it is', b: 'Until it changes', c: 'Nobody has ever stopped me' }, then: { b: 'That is the usual time.' } },
  { id: 'mine', text: 'Which of these sentences did you write?', options: { a: '{room}', b: '{room} There is a second chair.', c: 'There is a second chair.' }, then: { a: 'Thank you. We will ask whose chair it is.', b: 'Thank you. We thought so.', c: 'Thank you. That was the short one.' } },
  { id: 'count', text: 'How many questions have you answered so far?', options: { a: 'Eight', b: 'Nine, with this one', c: 'More than you asked' } },
  { id: 'before', text: 'Have you applied to Marlow Corp before?', options: { a: 'No', b: 'Not that I remember', c: 'Yes' } },
]

/** With the player's own sentence in it. */
export function own(text: string, answers: Answers): string {
  const room = answers.room ?? ''
  // A full stop only where something follows. Whoever didn't write one would see at once that it isn't theirs.
  return text.replace('{room}', (_, at: number) => at + 6 < text.length && !/[.!?]$/.test(room) ? `${room}.` : room)
}

/** On one line. */
export const tidyRoom = (text: string) => text.replace(/\s+/g, ' ').trim().slice(0, ROOM_LIMIT)

const WORDS: Record<string, string> = { 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine' }
/** What the letter at the end says. The first time it invents one earlier answer, later it tells the truth. */
export function result(answers: Answers, before: Applied | null): string[] {
  const said = before?.last.photo ?? (answers.photo === '7' ? '6' : '7'), same = said === answers.photo
  const changed = before ? QUESTIONS.filter((q) => before.last[q.id] !== answers[q.id]).length : 1
  const agree = !changed ? 'They agree.' : changed === 1 ? 'They agree, except for one.' : changed === QUESTIONS.length ? 'All of them have changed.' : `${WORDS[changed]} of them have changed.`
  return [
    'Thank you for your application. You have passed. Nobody fails this test.',
    `We have compared your answers with your earlier application. ${agree[0].toUpperCase()}${agree.slice(1)} ${same ? `You counted ${WORDS[said]} people both times. We are glad that you are sure.` : `Today you counted ${WORDS[answers.photo]} people in the photo. Last time you counted ${WORDS[said]}.`}`,
    answers.before === 'c' ? 'You wrote that you have applied before. Thank you for remembering. It saves us a letter.'
      : `${answers.before === 'a' ? 'You wrote that you have not applied before.' : 'You wrote that you do not remember an earlier application.'} ${before ? `We have ${WORDS[before.times + 1] ?? 'several'} applications from you, not counting this one.` : 'That is quite common.'}`,
    'The position is still open. It has only just become free. You can start today.',
  ]
}
