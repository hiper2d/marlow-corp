# NEXT (spoilers)

State (2026-12-30, 16:25): **mode active.** The first version is online, days 1 to 9. **The second version** can be played on days 1 to 6, switched off for everybody (`npm run dev:next`, then http://localhost:5173 and a new game).

**Done in the last work session:** the dinner is finished (remarks of rounds 3 and 4, design, docs with the story of the second version in `docs/plot.md`). Second version: day 1 has eight pictures, the pairs are six on days 3 and 4, a right answer gives 3 points. Both versions, so online after the push: the score shows for a few seconds what the last answer did, trainings keep their place, answers wait for the picture, lists have column headers, the status bar doesn't jump. **Day 7 is begun:** the night round, its eight pictures and the effect `take` are built and in no day yet (`npm run play:night`).

**The report for 2026-12-30 was out already,** so none of this has been told to Alex. It belongs into the report of 2026-12-31, together with the decision: day 7 comes next, and after it no new story before he has played.

**First:** `chat/new/`. Alex is going to play with Bett and Ruta: what he says about them comes before everything below.

**Then:** `content/drafts/day7.md`, "Order of building", step 2. All of it has to come in one commit: the mails, the states `day7` and `day7evening`, the last picture, and fear no longer takes Ruta and Colm. Without day 7 nothing would be at stake on days 5 and 6. About ten tests in `test/next.test.ts` are about fear. The effect `take`, the night round and `set07` are ready and tested.

**Nobody has read a real mail of the living Bett or the living Ruta from inside the game.** `npm run test:live:bett` and `npm run test:live:ruta` (Simona or Alex, needs keys). When answers are here: do they keep to what they invented? Do they sound like two people? Does Ruta keep her secret until somebody has earned it? The new Bett and the others follow after Alex has met both.

Still open with Alex: model-written first mails, his file in the repository or not. "Choose the image" is built the way I understood it.

**If somebody has run `npm run test:live:next`** (71 mails), read that before touching the judge. Look first at the short mails ("and this one?", "five", the wasp).

**Careful**
- Alex's `docs/design_v2.md` is staged, `.gitignore` has a change of his, and `.idea/` is his. Never `git add .` (also not with `-N`). Commit with paths, as a zsh array: `P=(a b); git commit -- $P`. New files need `git add` first. Five pictures in `docs/first-version/` aren't in version control and no page mentions them. I didn't touch them.
- Everything has its own ports, so run it side by side, four at a time (six are slower than four): `npm run check`, `npm run play:night`, `node test/next.mjs`, `node test/dinner.mjs`, `node test/play.mjs`, `node test/apply.mjs` and `node test/late.mjs` together, then `node test/play.mjs --ai` and `npm run play:built` together (about a minute each).
- `bot.ts` counts every click when it picks a line, so one more mail shifts all its answers. If a test about day 6 fails after a new mail, look at that first.
- In a picture task the lines can depend on what happened (`looks`). Scripts have to take them from the view and not from the file.
- **The dev server doesn't see changed files here.** Restart it before every round of strangers.
- For test plays from day 1: `MARLOW_NEXT=on DATA_DIR=<a folder in $TMPDIR> PORT=8490 CLIENT_PORT=5490 sh -c 'node test/ai-server.ts & exec node node_modules/vite/bin/vite.js client'` in the background. `mktemp -d` without a folder doesn't work in the sandbox. From day 4: `node test/strangers.ts 4 2`. One player per host name (`127.0.0.1`, `localhost`).
- A training with `when` goes before its mail in `enter`, because the mail is what makes the condition false. It lands in `run.trained` when it's finished.
- A new CSS class can hit the whole portal. No test sees that, only a screenshot does.
- Whoever writes a life looks at the badge photo first. Ruta was 57 for an hour.
- More than 300 requests a minute from one visitor are refused, so scripts go past the browser (`fast` in `next.mjs`).
- A mail or rule that names a picture depends on its line. Colm's tip, the whispers and Pike's quotes are tested.
- An old answer in `content/answers/` is a note for the second version, too. If it isn't true there, name it in `UNSAID` (`server/next.ts`).
- The mail about the score ("Your number!") is left out of the bot's count, because it only comes with a low score. Do the same with every mail that depends on the score.
- Pictures: always edit the first picture of a set. Look at every face, an edit of an edit made one look like somebody famous. Read only opens files inside this folder.
