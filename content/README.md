# Content (spoilers)

Handwritten. The server reads it; only the current picture and the text of its four descriptions
may reach a browser. `node content/check.mjs` checks the files.

- `pictures.json` - id to `alt`: what is honestly in the picture. Used on placeholders and for
  screen readers, so it has to be true even when the "right" description isn't.
- `sets/set01.json` - a set, in playing order. `right` lists what counts as correct. Several are allowed.
  `note` is for us.
  Every set has a `type` and a `level` (1 to 4, how wrong the task has become).
- `sets/lights01.json` - floors for "Lights out": `P` somebody, `.` empty, `o` empty and dark from the start. Make new ones
  with `node tools/floors.mjs width height people hard`; the tests refuse a floor of level 1 or 2 that needs a guess.
  `more` are other floors of the same size with as many people, one is drawn per game. `startled` is what people say when their light goes out.
  `moves`: somebody changes rooms once so many rooms are dark. `falls`: a 1 falls, and somebody is gone. `porter`: once so many are dark, the other porter comes and the numbers
  count him. `letters`: blank rooms spell the last word the player ended a sentence with.
  `closing`: only the player is on this floor. With every press the farthest ring of rooms goes dark, and the other porter comes one room closer. One line for each press.
- `moods.json` - who likes the player more or less, what they ask for, what the judge may answer, and what each answer does. Explained in `server/content.ts` (`Mood`) and `docs/design.md`.
  In `answers/` and `knows/`, `?wendy_good_up` and `?-wendy_good_up` ask for a mood from "good" on. `_down` is the other direction, and without either it is exactly that one.
- `helper.json` - the assistant. The first line that fits `day` and `when` (see `moments` in `server/helper.ts`) and wasn't read yet.
  `important`: comes before the others, and is said even to a player who has pressed "Be quiet". That lasts until the next workday. Use it for warnings and for the strange moments, more often the later the day.
- `sets/sentence01.json` - "Finish the sentence": the `guess` is opened after the player has typed an ending. `differs` must fit
  any ending.
- A picture that comes back has `from` (the first picture) and `echo`, keyed by a wrong pick from the first time: its text
  replaces the right one. All four descriptions fit; `right` is the one MARLOW wants. So the picture needs one edit, and the
  words still remember what this player said. `returns.json` holds those that are not in a set yet (`expected` is `right`).
- `sets/person01.json` - two messages, `right` is the one from a person. `sets/speaking01.json` - telephone calls; speaker 0 is a line that
  belongs to nobody, from level 2 on.
- **The player's own words** in descriptions, guesses and messages: `{end:q08|you}` how they ended that sentence (or "you"), `{mails}` "The 3 mails that you wrote",
  `{mine|text}` the first sentence of their latest mail (or that text). `{again|text}` how they ended the sentence before, if it wasn't new, so that repeating
  one doesn't win on level 3. They can't be put inside each other. Write the line so that it reads well with 60 characters of anything in it.
- `guesses` on a set (level 4): nothing fits, `right` is empty, and what is wanted is the line this player would take. The letters mean the same in every picture then: a the quiet one, b the funny one, c the one with
  somebody in it who needs help, d the one that says "we". The first guess comes from the days before, the next ones from the lines taken in this set, the last one most of all (`habitOf` in `server/tasks/pictures.ts`).
  Whoever takes the same kind every time is known, whoever changes every time isn't.
- `recalls` on a set (day 9): every picture has a `from` without an `echo`. It shows the lines of that picture as they were then, and what is wanted is what this player said. The `descriptions` in the file are only for the checks.
- `scripted` in the story: people who are never written by a model, because their answer is a rule of the game (Box 1).
- `stays` on a picture: wrong answers that can't be corrected. They cost points like the others, but for good: the best score there is goes down by five for each. The story can ask for them (`picked` in `server/story.ts`).
  With `single` in the set only the first of them holds, the next one is corrected after all (`held` and `loose` in the story). `instead` has other words for a picture, for players who said a certain thing about an earlier one or hold its label.
- `sets/lost01.json` - "Lost property": `book` is what people asked for, `boxes` where a thing can go, `why` is said after a mistake. Things in `more` must be right with the same book.
- `drafts/` - written, not loaded.

- `mails/` - mails the story sends. `{wrote:signal}` is what the player wrote when that signal was raised, `{pick:p01}` the
  description they chose for a picture. `answers/` - what a person answers to the player's own mails, one file per person
  and stretch of days. A block is `# word, two words, begin* !signal` and a text. The two blocks with the most hits
  are sent as one mail; each is said once. `# long, soup, ate` takes a mail of 80 characters or more that has one of the words outside of a question (without words, any long mail), `# first` anything else from somebody new, `# default` anything else, and `# always` ends the
  file: once a day, when all is said. After that the person is silent.
  `?word` after the list means only if that is true, `?-word` only if not: a signal, `met` (wrote to them on an earlier day), `day2`,
  `worked` (a set is finished today), `did_set01` (its pictures are done), `done_set01` (the survey, too). A later file (`bett-2`) comes first; questions it
  has no words for are answered from the earlier ones. So lines that only make sense on one day need `?day1`.
- `knows/` - for the model: what a character knows, by voice (`bett-new` is whoever took over from Bett). `# 3` means from day 3 on, `# 3-4` only on these days, then one fact per line.
  `- ?signal text` only if that has happened, `?-signal` only if not. The same with `done_set07` (finished, today or earlier), `ruta_gone`, `gordon_replaced`, `colm_replaced`. Write to the character ("You have one chair").
- `prompts/` - for the day when a model writes the mails (`server/writer.ts`). `rules.txt` for everybody, one file per person, `-new` for whoever took over the address. `next/prompts/alive.txt` takes the place of `rules.txt` for people with a life of their own (`alive` in `server/next.ts`).
  The game still decides: blocks it finds in `answers/` are notes for the model, a block with a signal has to come across in other words, and
  about ten blocks of the latest day are the examples of the voice. `= he is waiting; told to wait` at the end of a block's first line are words that the player will need: they have to be in the mail. Addresses in a block always are. So good blocks stay worth writing. `npm run test:live` lets real models answer.
- `surveys/` - by set: the questions asked after it, and what others wrote about it. No `from` means nobody signed.
- `trainings/` - slides, then questions. One that is only on the list of finished ones (`course` in the story) needs no questions. A wrong answer gets the `hint` and another try.

## How the words change

- **Set 1.** One right answer, three plainly wrong and a bit funny. Exactly one right answer is false:
  p01 says six and there are five. The easy excuse is that the sixth is holding the camera.
- **Set 2.** Fewer jokes. The wrong answers make you look at the picture: a number, footprints, a reflection. p17 is the
  reverse of the dinner: the true answer (three people) counts as wrong. All four of p12 say sisters. p14 knows something a photo
  can't show. p18 has two right answers, so for the first time you choose instead of recognize.
- **Every set from day 3 on has a rule that a player can learn.** Gordon says it in the morning, the assistant after the first mistake, and with `corrects` in
  the set the portal shows what a wrong label was changed to (the first one in `right`). Day 3: the plain one, the one that sees less. Day 4: the one where
  nothing is missing and nobody has to worry. Day 5: the quiet one, where nothing is going on. Day 6: the one with the player in it, and nobody says so. A new set needs its rule first, then the lines.
- **Set 3** (level 2). Most stay calm. One knows the next minute, one talks to whoever is labeling, two came back changed.
- **Returns.** MARLOW is polite and pleased. It thinks it is doing what you asked. It never
  threatens; it reports. Short sentences, no spooky adjectives. If a line would work on a horror
  poster, cut it.
