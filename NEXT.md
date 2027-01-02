# NEXT (spoilers)

State (2027-01-02, noon for Alex): **active**. The first version is online, days 1 to 9, and since today the company's page for guests. **The second version** can be played on days 1 to 7 (`npm run dev:next`, then http://localhost:5173 and a new game).

**Done in the last session:** the whole list of the strangers from the morning, the company's page (finished, with one visitor), and a new round with two strangers on days 5 to 7 (`PLAN.md`, "Second round of 2027-01-02"). Today's report is out.

**First:** `chat/new/`, and `handoffs/in/` for what Simona says about `npm run test:live:next` (127 mails). The last line of it counts the verdicts of the game: ok, same (another answer, the same step), none, WRONG. If the second opinion works, it can be switched on for the first version, too (`second` in `moods.ts` and `brief.ts`).

**Then:** part 12. What is open in "Second round of 2027-01-02" needs real models or Alex. Left is the design check (computer and phone), a review of the code of the last three sessions, and `docs/plot.md` and `docs/design.md` read against the game. Then "What comes next": five story parts wait for Alex, so no day 8. An improvement round or a technical feature.

**New and easy to trip over**
- `cardiganheard` and `probationcool` are second versions of a mail. Whoever adds another one: the condition for clocking out needs it (`readIfGot`), and the map needs a game that gets it (`games()` in `tools/docs-next.ts`)
- A sample is quoted without its greeting, its signature and a last question (`server/manners.ts`), in both versions
- The company's page remembers the first visit (`marlow-company` in the browser). To see the full photo again, delete that
- `npm run check` in parts, side by side: `tsc`, `content/check.mjs`, `docs.test.ts`, `docs-next.test.ts`, and the rest. 15 seconds
- `turned` in `moods.json`: a note only for the answer to the mail that moved somebody. A new state or a new person needs all its texts, a test counts them
- `yesterday` in a `mood` condition is the evening before. In the morning nobody is at very good anymore
- `{ said: 'colm', as: [...] }` is about earlier days, never about today
- On day 6 `wendyhurt6` only comes if two others are liked as much as she is, because the last train takes the best friend
- **The headless browser had no sound this night,** on any page. `play.mjs` part 1 tests that first and prints NOT CHECKED. If it still says so, nobody has checked the music since 2027-01-01
- `node test/strangers.ts 3 2 friends`: Wendy likes them very much, and Colm has told Bett
- A play that fails leaves its tabs open in the browser. Close them (`/json/list` on port 9444)
- `npm run check` takes 30 seconds, and `docs.test.ts` is all of that. `npm run plays` takes two minutes if nothing else runs, and one play (`next:desk`) went from 39 to 117 seconds because I ran scripts beside it
- `alike` in a question: answers with the same step are added up. Only for `talk`, never for answers to a request
- Gordon is `replaced` on day 7 for everybody. His stand-in has its own favors (`content/next/newboss.json`)
- The first mail of Wendy and the remarks on day 1 exist twice, in `content/` and in `content/next/`. What is wrong in one is wrong in the other

**Nobody has read a real mail of the living Bett, the living Ruta, Pike, anybody on day 7, or about the names, and no real line of the assistant.** `npm run test:live:bett`, `test:live:ruta`, `test:live:next`, `test:live:assistant`. For Simona or Alex, needs keys. Look first at Colm in the dark, and at whether the others really understand "the one with the parrot".

Still open with Alex: model-written first mails, his file in the repository or not, Lost property, a name costs once a day or every time. "Choose the image" is built the way I understood it.

**Careful**
- Servers for strangers: start them in one background command that ends by itself, as on 2027-01-01 (`trap "kill ..." EXIT; sleep 2500`), ports 8491 and 5491. A whole week takes a stranger about 25 minutes.
- Next to running strangers `next` and `remark` can fail in the browser plays. Alone both pass.
- The browser keeps the login of every port. "Please log in again" in a test play is an old game there and no bug.
- The fake lines of the assistant are made from the longest word of the mail. What strangers say about their wording means nothing.
- Alex's `docs/design_v2.md` is staged, `.gitignore` has a change of his, and `.idea/` is his. Never `git add .` (also not with `-N`). Commit with paths, as a zsh array: `P=(a b); git commit -- $P`. New files need `git add` first. Five pictures in `docs/first-version/` aren't in version control and no page mentions them. I didn't touch them.
- `npm run plays` runs all browser plays and the sheet, all but `node test/play.mjs --ai` and `npm run play:built`. Those two together, about a minute each.
- Mails that don't come anymore keep their files (`RETIRED` in `server/next.ts`), because older saves have them in the inbox. Deleting one breaks those saves.
- A day of the second version that has the same set number as an old one also gets its survey and its assistant lines, unless `content/next/` has its own.
- `bot.ts` counts every click when it picks a line, so one more mail shifts all its answers. If a test about day 6 fails after a new mail, look at that first.
- In a picture task the lines can depend on what happened (`looks`). Scripts have to take them from the view and not from the file.
- **The dev server doesn't see changed files here.** Restart it before every round of strangers.
- Test plays: a careful stranger needs more than fifteen minutes for two days. Start them first and build afterwards, or give each of them one day.
- `shots/r2a`, `r2b`, `r3` are the players' folders of 2026-12-31. A class name like `panel` belongs to the whole portal: grep `style.css` before you name one.
- A script of your own needs ports that no play has (`grep -rnE "PORT" test`). 5434 belongs to `pages`. Two plays failed because of me on 2027-01-01.
- A tab in the background never finishes an animation. `test/looks.mjs` jumps to the end of the dark second after a train. Don't switch all animations off there: the falling number in `play` is one.
- No `grep -r .` in this folder: `.browser/` is huge. Name the folders.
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
