# NEXT (spoilers)

State (2026-12-27, 23:05): **mode active.** Days 1 to 9 can be played, day 10 waits. How everything works is in `docs/`, read `docs/design.md` under "Moods" and `docs/architecture.md` first.

**Last session:** the list of pictures (`art/PROMPTS.md`), the paper design for moods and waiting (`content/drafts/waiting.md`), the tasks in files of their own (`server/tasks/`), and counting how far games get (`server/numbers.ts`, off until Alex sets `MARLOW_NUMBERS=on`). Nothing changed for the player.

**Alex has played all nine days and wants a rework (2026-12-27). Don't build it yet:** he is writing a feedback file and says when it is ready. What he said, and what to do until then, is at the top of PLAN. `docs/design_v2.md` is his unfinished draft, and it is already staged in git: commit with paths (`git commit -- PLAN.md ...`), or it goes public with your commit.

**First:** `chat/new/` and `handoffs/in/`. If the file is ready, read it, ask, and write a new `IDEA.md` for his yes before any code. If not, the list in PLAN is done: take a technical feature or a debt, and no story. If he said yes to the eight test pictures or to model-written first mails, that comes first.

"Replies only from the AI" and the improvising assistant are paused. If Simona has run `npm run test:live`, read the judge's answers anyway: the rework leans on the judge even more.

**Test players:** a folder for the saves has to be made with `mkdir -p "$TMPDIR/x"`. `mktemp -d` fails in the sandbox, and then nobody can be hired: two players sat in front of a broken login for five minutes. Check with one `POST /api/hire` before sending anybody. Start: `FAKE_JUDGE=refused,asked PORT=8987 DATA_DIR=... node test/ai-server.ts`, and one `vite client` for each player with its own `CLIENT_PORT`.

**Spoilers:** he knows days 1 to 9 now. Bars stay for the other readers of the channel, and day 10 is still a secret to him.

**The map:** `npm run docs` writes `docs/states.html`. Run it after every change in the story, in a mail, a set or a training, or the check fails. A new state needs `title` and `about` in `server/story.ts`, a new signal a line in `tools/meanings.ts`. `tools/walk.ts` plays 39 whole games in 7 seconds and is good for more than the map: `walk(plan, seed, hold)`.

`node tools/peek.ts 3 shots/x.png` makes a picture of the map for somebody who has played up to day 3. With `people` at the end it draws what Wendy and the Helpdesk feel and what moves it.

**Running it:** `npm run check` (10 seconds). `node test/play.mjs --part=1` to `6`, all at once, with `--ai` for the fake writer or `--built` after `npm run build`. `node test/late.mjs`: no model answers. In the sandbox nothing notices file changes, so a running server is always stale.

**Traps**
- After a change in `server/tasks/` or `engine.ts` that shouldn't change anything: copy the old `server`, `shared`, `content` to `$TMPDIR` and play random games on both. 100 games take about a minute, or run several ranges of seeds side by side.
- The mood is never saved, only the verdicts, one entry for each mail (`run.verdicts`, save version 6). A new request goes into `content/moods.json`, with the mail that asks as its key.
- Marlow writes as Letters now, not as the Helpdesk. The Helpdesk never says "we", a test checks that.
- `zsh` here has no global git ignore, the warning about it is harmless.
- Don't `cd` into `content/`: my own tools leave a `.claude` folder there. The checks skip hidden files now, but stay in the project folder.
- Strangers must not see the git log, `docs/`, PLAN or NOTEBOOK. Screenshots go to `shots/`, Read is refused elsewhere. `shots/prepare9.mjs` makes a save at the end of a day (not in git).
- The passphrase is in `NOTEBOOK.md`, never in a mail, a prompt or a fact. `isWord` in `server/terminal.ts` checks it.
- `.gitignore` has a line from Alex that isn't committed (`totallynotkeys`), and `.idea/` is his. Leave both.

**Online:** https://marlow-corp.vercel.app, database and real models on. Pushes don't go live by themselves until Alex has given Vercel access to the repository. The build needs its package.json with "type": "module".

**Day 10, when its time comes:** drafts in `content/drafts/day10.md`, notes in PLAN. Saved for it: `answeredLetter`, `askedBackup` or the mail `thekey`, `bettIn`, `opened`, `waitedRest`, `wroteWord`, `typedWord`, `taughtWord`, `choices.y08`, who was kept (`held`), and what it got wrong about the player (set08, set09, `endings`). Pike's order: white page, black place, "key", the word. Gordon asks for nothing, Colm uses no exclamation marks, Ruta says sorry.

**Waiting for Alex, nothing blocks:** a yes to the eight test pictures and to first mails by a model, the switch for the numbers, Policies (draft), Vercel's access, sign-in, first language, price, Box 1.
