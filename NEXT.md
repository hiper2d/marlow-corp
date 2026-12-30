# NEXT (spoilers)

State (2026-12-29, 22:30): **mode active.** The first version is online, days 1 to 9. **The second version** can be played on days 1 to 6, switched off for everybody (`npm run dev:next`, then http://localhost:5173 and a new game).

**Done in the last work session:** Bett has a life of her own (`content/next/prompts/alive.txt` and `bett2.txt`, `knows/bett2.txt`, `alive` in `server/next.ts`). Choose the image on day 5. The table once more after day 6, four versions. Ruta's scared and replaced badge. Wendy's mail about a low score. The page for clocking out lists what is left (also online). Round 2 of strangers for the dinner: one of them got Bett back.

**Chat session, 2026-12-30, 00:45:** Alex's four wishes are built and answered (one photo of four per game, Colm insists, a training after a name, Nev hates questions about requests). See "Four wishes" in PLAN. All tests and browser runs passed. His next reaction may be about real mails of Colm and Nev.

**First:** `chat/new/`. What Alex says comes before everything below.

**Then send the report for 2026-12-30.** It is written: `chat/drafts/2026-12-30-report.md` and the picture beside it. Bring it up to date, move both to `chat/outbox/`. It isn't out yet: the answer to Alex that night (`four-things`) was not the report. Don't repeat the four things in it.

**Then:** PLAN, "Newest", step 5: take out Odile and Abel, Pike comes in. After that round 3 of strangers over all six days. The open remarks of both rounds are under "Remarks from strangers".

**Nobody has read a real mail of the living Bett from inside the game.** `npm run test:live:bett` (Simona or Alex, needs keys) is ten mails over three days. When the answers are here: does she keep to what she invented? Does she leave the pictures alone? Does she end every mail with a question? The others only follow when Alex likes her.

Still open with Alex: model-written first mails, his file in the repository or not. "Choose the image" is built the way I understood it.

**If somebody has run `npm run test:live:next`** (71 mails), read that before touching the judge. Look first at the short mails ("and this one?", "five", the wasp).

**Careful**
- Alex's `docs/design_v2.md` is staged, `.gitignore` has a change of his, and `.idea/` is his. Never `git add .` (also not with `-N`). Commit with paths, as a zsh array: `P=(a b); git commit -- $P`. New files need `git add` first. Five pictures in `docs/first-version/` aren't in version control and no page mentions them. I didn't touch them.
- Everything has its own ports, so run it side by side: `npm run check`, `node test/next.mjs`, `node test/dinner.mjs`, `node test/play.mjs`, `node test/apply.mjs` and `node test/late.mjs` together, then `node test/play.mjs --ai` and `npm run play:built` together (about a minute each).
- `bot.ts` counts every click when it picks a line, so one more mail shifts all its answers. If a test about day 6 fails after a new mail, look at that first.
- In a picture task the lines can depend on what happened (`looks`). Scripts have to take them from the view and not from the file.
- **The dev server doesn't see changed files here.** Restart it before every round of strangers.
- For test plays from day 1: `MARLOW_NEXT=on DATA_DIR=<a folder in $TMPDIR> PORT=8490 CLIENT_PORT=5490 sh -c 'node test/ai-server.ts & exec node node_modules/vite/bin/vite.js client'` in the background. `mktemp -d` without a folder doesn't work in the sandbox. From day 4: `node test/strangers.ts 4 2`. One player per host name (`127.0.0.1`, `localhost`).
- A training with `when` goes before its mail in `enter`, because the mail is what makes the condition false. It lands in `run.trained` when it's finished.
- A new CSS class can hit the whole portal. No test sees that, only a screenshot does.
- More than 300 requests a minute from one visitor are refused, so scripts go past the browser (`fast` in `next.mjs`).
- A mail or rule that names a picture depends on its line. Colm's tip, the whispers and Abel's quotes are tested.
- An old answer in `content/answers/` is a note for the second version, too. If it isn't true there, name it in `UNSAID` (`server/next.ts`).
- The mail about the score ("Your number!") is left out of the bot's count, because it only comes with a low score. Do the same with every mail that depends on the score.
- Pictures: always edit the first picture of a set. Look at every face, an edit of an edit made one look like somebody famous. Read only opens files inside this folder.
