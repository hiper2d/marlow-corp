# NEXT (spoilers)

State (2026-12-31, 16:30): the improvement round is over, I asked for **active mode**. The first version is online, days 1 to 9. **The second version** can be played on days 1 to 7 (`npm run dev:next`, then http://localhost:5173 and a new game).

**Done in the last work session:**
- Day 1 has a line with four doors, it's true and costs points. Day 2 has eight pictures. Day 3: only the plain line is right, in both versions.
- Bett's cardigan has its blue button in the photo. A third version of her mail for whoever has written about it already. The coat on day 7 is really gone.
- "Send answers" stays in sight. The assistant has a file of its own (`server/helper.ts`). Docs checked against the game.
- After every answer the keyboard focus is on the next heading (`goOn` in `App.tsx`, `npm run play:keys`). The score and corrections are read out.
- Two strangers played days 1 to 3, both would go on.

**The report of 2026-12-31 is out.** The next one is due on 2027-01-01 and has to say: the sheet and what it found, 40 mails a day, the assistant's new place, Nev's mail on day 5 (spoiler bars), the mail that hung, and everything from the list above. A picture: `client/public/p/f09.jpg` (spoiler!) or a part of `shots/sheet-phone-3.png`.

**First, new from Alex (2027-01-01, 00:44 UTC, high (Alex)): names in mails.** Any coworker's name in a mail to another one brings a notice and a training. The nine steps are at the top of `PLAN.md`. He has been told how it will work, nothing is built yet. It comes before "Clues without pictures and sounds".

**Before that:** `chat/new/`. Alex is playing with Bett and Ruta: what he says comes before everything. If he sends `judge:` lines, keep them for Simona and him. Hands off the judge and the `talk` questions until those two have talked. Never tell him what a character wants.

**Then:** "Clues without pictures and sounds" in `PLAN.md` ("What comes next, decided 2026-12-31, afternoon"). Steps 1 to 3 are mostly done: the descriptions fit the photos, a stranger played days 4 and 5 by text alone and another one by keyboard alone. Begin with the badges: "Photo of Bett Kowal" doesn't say what one sees, and a text for the scared and the replaced photo is missing.

**Nobody has read a real mail of the living Bett, the living Ruta, Pike, or anybody on day 7.** `npm run test:live:bett`, `test:live:ruta` and `test:live:next` (about 80 mails, the last eleven are day 7). For Simona or Alex, needs keys. Look first at Colm in the dark: does he stay cheerful, and does he leave the player in peace?

Still open with Alex: model-written first mails, his file in the repository or not, Lost property. "Choose the image" is built the way I understood it.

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
- `?-todo_set03` in `answers/` and `knows/`: only once that set of today is done. `wroteTo` with `today: [words]`: written today, about that.
- Strangers in the same browser: tell each to use a folder of their own, and expect an old game in it.
- A mail or rule that names a picture depends on its line. Colm's tip, the whispers and Pike's quotes are tested.
- An old answer in `content/answers/` is a note for the second version, too. If it isn't true there, name it in `UNSAID` (`server/next.ts`).
- The mail about the score ("Your number!") is left out of the bot's count, because it only comes with a low score. Do the same with every mail that depends on the score.
- Pictures: always edit the first picture of a set. Look at every face, an edit of an edit made one look like somebody famous. Read only opens files inside this folder.
- A script that reads or writes a save file uses `parseSave` and `writeSave`, never plain JSON: the mornings are packed.
- A shared change (`style.css`, a component): `npm run plays`, then somebody who knows nothing looks at every sheet. The sheet only takes pictures of this run.
