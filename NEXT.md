# NEXT (spoilers)

State (2026-12-30, 22:30): **mode active.** The first version is online, days 1 to 9. **The second version** can be played on days 1 to 7, switched off for everybody (`npm run dev:next`, then http://localhost:5173 and a new game).

**Done in the last work session:** day 7, steps 1 to 5 of `content/drafts/day7.md`. "A family of seven" costs Ruta overnight, Gordon is an automatic reply, Colm stands in the last lit window, the building is the last picture. **Only labels cost somebody now,** fear is gone except for Bett. "Restart in terminal mode" is in the Start menu (second version only), Pike gives the command away from day 7 on, and nothing answers it yet. Colm has four smiling photos, for day 8.

**Strangers, round 1:** the skimmer finished and has a paragraph in `PLAN.md` ("Day 7, round 1"). The careful one finished, too. No serious remark is open, six small ones are in the list. Round 2 needs somebody who switches Colm's light off and somebody who finds Pike (his mail with the command has only been played by the scripts).

**The report for 2026-12-30 was out before all this.** The report of 2026-12-31 has to tell: day 7 with what to try (the last light, and Pike and the terminal), that nobody is lost anymore for want of a mail, what was new in the session before (eight pictures on day 1, the score shows what the last answer did), and that no new story comes before he has played. Good picture for it: `shots/next-building-desk.png`, behind spoiler bars in the text.

**Chat session, 2026-12-30, 23:45:** Alex has begun to play. Answered and fixed, see "Alex, 2026-12-31" in `PLAN.md`. Open from it: many of his mails got no verdict from the judge, so attitudes didn't move. Ask for the `judge:` lines of his console before changing `SURE`. The report of 2026-12-31 is still to be written, the answer to him was none.

**First:** `chat/new/`. Alex is going to play with Bett and Ruta: what he says about them comes before everything below.

**Then:** finish the feature: the open remarks of "Day 7, round 1" in `PLAN.md`, a second round if they were serious, then the review and "What comes next". Three story parts then wait for him (dinner, living characters, day 7), so an improvement round or a technical feature is next, not day 8.

**Nobody has read a real mail of the living Bett, the living Ruta, Pike, or anybody on day 7.** `npm run test:live:bett`, `test:live:ruta` and `test:live:next` (82 mails, the last eleven are day 7). For Simona or Alex, needs keys. Look first at Colm in the dark: does he stay cheerful, and does he leave the player in peace?

Still open with Alex: model-written first mails, his file in the repository or not. "Choose the image" is built the way I understood it.

**Careful**
- Alex's `docs/design_v2.md` is staged, `.gitignore` has a change of his, and `.idea/` is his. Never `git add .` (also not with `-N`). Commit with paths, as a zsh array: `P=(a b); git commit -- $P`. New files need `git add` first. Five pictures in `docs/first-version/` aren't in version control and no page mentions them. I didn't touch them.
- Everything has its own ports, so run it side by side, four at a time (six are slower than four): `npm run check`, `npm run play:night`, `node test/next.mjs`, `node test/dinner.mjs`, `node test/play.mjs`, `node test/apply.mjs` and `node test/late.mjs` together, then `node test/play.mjs --ai` and `npm run play:built` together (about a minute each).
- Mails that don't come anymore keep their files (`RETIRED` in `server/next.ts`), because older saves have them in the inbox. Deleting one breaks those saves.
- A day of the second version that has the same set number as an old one also gets its survey and its assistant lines, unless `content/next/` has its own.
- `bot.ts` counts every click when it picks a line, so one more mail shifts all its answers. If a test about day 6 fails after a new mail, look at that first.
- In a picture task the lines can depend on what happened (`looks`). Scripts have to take them from the view and not from the file.
- **The dev server doesn't see changed files here.** Restart it before every round of strangers.
- Test plays: a careful stranger needs more than fifteen minutes for two days. Start them first and build afterwards, or give each of them one day.
- For test plays from day 1: `MARLOW_NEXT=on DATA_DIR=<a folder in $TMPDIR> PORT=8490 CLIENT_PORT=5490 sh -c 'node test/ai-server.ts & exec node node_modules/vite/bin/vite.js client'` in the background. `mktemp -d` without a folder doesn't work in the sandbox. From day 4: `node test/strangers.ts 4 2`. One player per host name (`127.0.0.1`, `localhost`).
- A training with `when` goes before its mail in `enter`, because the mail is what makes the condition false. It lands in `run.trained` when it's finished.
- A new CSS class can hit the whole portal. No test sees that, only a screenshot does.
- Whoever writes a life looks at the badge photo first. Ruta was 57 for an hour.
- More than 300 requests a minute from one visitor are refused, so scripts go past the browser (`fast` in `next.mjs`).
- A mail or rule that names a picture depends on its line. Colm's tip, the whispers and Pike's quotes are tested.
- An old answer in `content/answers/` is a note for the second version, too. If it isn't true there, name it in `UNSAID` (`server/next.ts`).
- The mail about the score ("Your number!") is left out of the bot's count, because it only comes with a low score. Do the same with every mail that depends on the score.
- Pictures: always edit the first picture of a set. Look at every face, an edit of an edit made one look like somebody famous. Read only opens files inside this folder.
