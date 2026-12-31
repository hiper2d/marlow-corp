# NEXT (spoilers)

State (2026-12-31, 11:10): **improvement mode**. The first version is online, days 1 to 9. **The second version** can be played on days 1 to 7 (`npm run dev:next`, then http://localhost:5173 and a new game).

**Done in the last work session** (improvement round, steps 1 to 3 of `PLAN.md`):
- `npm run plays` runs all browser plays (two minutes) and makes the sheet: all screens, both versions, side by side in `shots/sheet-*.png`. Two testers looked at it, one played the version that is online on a phone. What they found is fixed or declined in `PLAN.md`, "The improvement round".
- 40 mails a day in the second version. Saves hold every mail once (save version 7, older ones are brought up to date).
- Day 5: Nev writes in the evening that it wasn't him in the assistant. Day 7: new lines on the third picture.
- The assistant sits under the menu on a computer.
- One stranger played days 1 to 6 in one go and found a real bug: a mail to Ruta that hung for four days. Fixed.

**The report of 2026-12-31 is out.** The next one is due on 2027-01-01 and has to say: the sheet and what it found, 40 mails a day, the assistant's new place, Nev's mail on day 5 (behind spoiler bars), one stranger played days 1 to 6 in one go, the mail that hung. A picture: `shots/sheet-phone-3.png` or a part of it.

**First:** `chat/new/`. Alex is playing with Bett and Ruta: what he says comes before everything. If he sends `judge:` lines, keep them for Simona and him. Hands off the judge and the `talk` questions until those two have talked. Never tell him what a character wants.

**Then:** the rest of the round, see `PLAN.md`: the open points of the stranger who played days 1 to 6, step 6 (docs against the game, tech debt), and then decide what comes next.

**Nobody has read a real mail of the living Bett, the living Ruta, Pike, or anybody on day 7.** `npm run test:live:bett`, `test:live:ruta` and `test:live:next` (82 mails, the last eleven are day 7). For Simona or Alex, needs keys. Look first at Colm in the dark: does he stay cheerful, and does he leave the player in peace?

Still open with Alex: model-written first mails, his file in the repository or not. "Choose the image" is built the way I understood it.

**Careful**
- Alex's `docs/design_v2.md` is staged, `.gitignore` has a change of his, and `.idea/` is his. Never `git add .` (also not with `-N`). Commit with paths, as a zsh array: `P=(a b); git commit -- $P`. New files need `git add` first. Five pictures in `docs/first-version/` aren't in version control and no page mentions them. I didn't touch them.
- `npm run plays` does this now, all but `--ai` and `play:built`. Everything has its own ports, so run it side by side, four at a time (six are slower than four): `npm run check`, `npm run play:night`, `node test/next.mjs`, `node test/dinner.mjs`, `node test/play.mjs`, `node test/apply.mjs` and `node test/late.mjs` together, then `node test/play.mjs --ai` and `npm run play:built` together (about a minute each).
- Mails that don't come anymore keep their files (`RETIRED` in `server/next.ts`), because older saves have them in the inbox. Deleting one breaks those saves.
- A day of the second version that has the same set number as an old one also gets its survey and its assistant lines, unless `content/next/` has its own.
- `bot.ts` counts every click when it picks a line, so one more mail shifts all its answers. If a test about day 6 fails after a new mail, look at that first.
- In a picture task the lines can depend on what happened (`looks`). Scripts have to take them from the view and not from the file.
- **The dev server doesn't see changed files here.** Restart it before every round of strangers.
- Test plays: a careful stranger needs more than fifteen minutes for two days. Start them first and build afterwards, or give each of them one day.
- `shots/r2a`, `r2b`, `r3` are the players' folders of 2026-12-31. A class name like `panel` belongs to the whole portal: grep `style.css` before you name one.
- The browser plays all at once next to running strangers can make one time out (`apply` did). Run that one alone before you look for a bug.
- For test plays from day 1: `MARLOW_NEXT=on DATA_DIR=<a folder in $TMPDIR> PORT=8490 CLIENT_PORT=5490 sh -c 'node test/ai-server.ts & exec node node_modules/vite/bin/vite.js client'` in the background. `mktemp -d` without a folder doesn't work in the sandbox. From day 4: `node test/strangers.ts 4 2`. One player per host name (`127.0.0.1`, `localhost`).
- A training with `when` goes before its mail in `enter`, because the mail is what makes the condition false. It lands in `run.trained` when it's finished.
- A new CSS class can hit the whole portal. No test sees that, only a screenshot does.
- Whoever writes a life looks at the badge photo first. Ruta was 57 for an hour.
- More than 300 requests a minute from one visitor are refused, so scripts go past the browser (`fast` in `next.mjs`).
- A mail or rule that names a picture depends on its line. Colm's tip, the whispers and Pike's quotes are tested.
- An old answer in `content/answers/` is a note for the second version, too. If it isn't true there, name it in `UNSAID` (`server/next.ts`).
- The mail about the score ("Your number!") is left out of the bot's count, because it only comes with a low score. Do the same with every mail that depends on the score.
- Pictures: always edit the first picture of a set. Look at every face, an edit of an edit made one look like somebody famous. Read only opens files inside this folder.
- A script that reads or writes a save file uses `parseSave` and `writeSave`, never plain JSON: the mornings are packed.
- A shared change (`style.css`, a component): `npm run plays`, then somebody who knows nothing looks at every sheet. The sheet only takes pictures of this run.
