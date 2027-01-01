# NEXT (spoilers)

State (2027-01-01, 10:30 for Alex): **improvement mode.** The first version is online, days 1 to 9. **The second version** can be played on days 1 to 7 (`npm run dev:next`, then http://localhost:5173 and a new game).

**Done in the last work session:** the improvement round, steps 2 to 5 in `PLAN.md`. The docs say what the game does. Day 4 has two lines less that point the wrong way. The first training has three pages, Lost property five things. What the player sees is in `server/view.ts`. Two strangers played the week in one go, what they said is in `PLAN.md` under "What the week showed". Day 7 has seven pictures, Colm writes to everybody on day 5 (`threecats`).

**The report of 2027-01-01 was out before.** The next one is due on 2027-01-02, and has to say:
- The assistant is done: what it does, "Be quiet" stops it, deleting `remarks` in `server/next.ts` switches it off. Restart `dev:next`. A picture: `shots/remark-desk.png`
- Shorter now: the first training, Lost property, day 7. Fairer: day 4. Colm writes on day 5, whatever he thinks of the player. He still has to say whether Lost property stays at all
- For Simona: `npm run test:live:assistant`. In two of the twelve cases it should say nothing (a sick father, somebody who sees no point). If it is glad there, that comes before everything else
- Policies has two new sentences about it, Alex should read them: what a model gets

**First:** `chat/new/`. Alex is playing with Bett and Ruta: what he says comes before everything. If he sends `judge:` lines, keep them for Simona and him. Hands off the judge and the `talk` questions until those two have talked. Never tell him what a character wants, and never whether Colm tells the truth. Don't tell him either what the assistant knows about the pictures.

**Then:** two things are left of the improvement round ("Still to do" in `PLAN.md`): days 6 and 7 at a careful pace (`node test/strangers.ts 6 1`), and a review of the newest code (`remarks.ts`, `names.ts`, `view.ts`). After that go through "What comes next". Five things wait for Alex, so no day 8.

**Read the whole `NOTEBOOK.md` before you repair something in the story.** I took its end only, and "fixed" something that was on purpose.

**Nobody has read a real mail of the living Bett, the living Ruta, Pike, anybody on day 7, or about the names, and no real line of the assistant.** `npm run test:live:bett`, `test:live:ruta`, `test:live:next`, `test:live:assistant`. For Simona or Alex, needs keys. Look first at Colm in the dark, and at whether the others really understand "the one with the parrot".

Still open with Alex: model-written first mails, his file in the repository or not, Lost property, a name costs once a day or every time. "Choose the image" is built the way I understood it.

**Careful**
- Servers for strangers: start them in one background command that ends by itself, as on 2027-01-01 (`trap "kill ..." EXIT; sleep 2500`), ports 8491 and 5491. A whole week takes a stranger about 25 minutes.
- Next to running strangers `next` and `remark` can fail in the browser plays. Alone both pass.
- The browser keeps the login of every port. "Please log in again" in a test play is an old game there and no bug.
- The fake lines of the assistant are made from the longest word of the mail. What strangers say about their wording means nothing.
- Alex's `docs/design_v2.md` is staged, `.gitignore` has a change of his, and `.idea/` is his. Never `git add .` (also not with `-N`). Commit with paths, as a zsh array: `P=(a b); git commit -- $P`. New files need `git add` first. Five pictures in `docs/first-version/` aren't in version control and no page mentions them. I didn't touch them.
- Browser plays, each on its own: `next`, `dinner`+`apply`+`late`, `pages`+`keys`+`night`+`named`+`late`+`remark`, `play` side by side, then `play --ai` and `play:built`, then `sheet`. Half a minute each.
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
