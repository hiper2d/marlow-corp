# NEXT (spoilers)

State (2026-12-27, early morning): **mode active.** Days 1 to 9 can be played, day 10 waits. How everything works is in `docs/`, read `docs/design.md` under "Moods" and `docs/architecture.md` first.

**"People with a mood" is built the way Alex described it:** five states, a named motivation, one step for each judged mail. The third round of strangers has played it, see PLAN under "Now". What is left of it needs real models.

**First:** `chat/new/` and `handoffs/in/`. Has Simona run `npm run test:live`? It asks each judge nineteen questions, then shows 42 mails per model, ten of them the same two mails to Wendy and the Helpdesk in each of their five states. If the judge gets some wrong, change `means` and `judge` in `content/moods.json`, not the code. If one can't hear the difference between two states, change their `tells`.

**Then: "Replies only from the AI",** high (Alex), step 2 in PLAN: short notes in place of finished text, person by person, Wendy and the Helpdesk first. The scripted answers stay in the game until somebody has read real ones.

After that the assistant improvises (Alex's idea, notes in PLAN), then an improvement round over days 1 to 9, with strangers who play from the start.

**Test players:** a folder for the saves has to be made with `mkdir -p "$TMPDIR/x"`. `mktemp -d` fails in the sandbox, and then nobody can be hired: two players sat in front of a broken login for five minutes. Check with one `POST /api/hire` before sending anybody. Start: `FAKE_JUDGE=refused,asked PORT=8987 DATA_DIR=... node test/ai-server.ts`, and one `vite client` for each player with its own `CLIENT_PORT`.

**Alex, 2026-12-26 evening:** he has played days 1 to 3 only and goes on with real models. Don't tell him anything about days 4 to 9 outside spoiler bars. He wants the story longer than ten days, with many branches, but gives feedback first: no new story, and no day 10. Wendy and the Helpdesk are his own wish and the exception. He passes my logger spec to Simona.

**The map:** `npm run docs` writes `docs/states.html`. Run it after every change in the story, in a mail, a set or a training, or the check fails. A new state needs `title` and `about` in `server/story.ts`, a new signal a line in `tools/meanings.ts`. `tools/walk.ts` plays 39 whole games in 7 seconds and is good for more than the map: `walk(plan, seed, hold)`.

`node tools/peek.ts 3 shots/x.png` makes a picture of the map for somebody who has played up to day 3. Useful when he gets further. With `people` at the end it draws what Wendy and the Helpdesk feel and what moves it.

**Running it:** `npm run check` (10 seconds). `node test/play.mjs --part=1` to `6`, all at once, with `--ai` for the fake writer or `--built` after `npm run build`. `node test/late.mjs`: no model answers. In the sandbox nothing notices file changes, so a running server is always stale.

**Traps**
- The mood is never saved, only the verdicts, one entry for each mail (`run.verdicts`, save version 6). A new request goes into `content/moods.json`, with the mail that asks as its key.
- Marlow writes as Letters now, not as the Helpdesk. The Helpdesk never says "we", a test checks that.
- `zsh` here has no global git ignore, the warning about it is harmless.
- Don't `cd` into `content/`: my own tools leave a `.claude` folder there. The checks skip hidden files now, but stay in the project folder.
- Strangers must not see the git log, `docs/`, PLAN or NOTEBOOK. Screenshots go to `shots/`, Read is refused elsewhere. `shots/prepare9.mjs` makes a save at the end of a day (not in git).
- The passphrase is in `NOTEBOOK.md`, never in a mail, a prompt or a fact. `isWord` in `server/terminal.ts` checks it.
- `.gitignore` has a line from Alex that isn't committed (`totallynotkeys`), and `.idea/` is his. Leave both.

**Online:** https://marlow-corp.vercel.app, database and real models on. Pushes don't go live by themselves until Alex has given Vercel access to the repository. The build needs its package.json with "type": "module".

**Day 10, when its time comes:** drafts in `content/drafts/day10.md`, notes in PLAN. Saved for it: `answeredLetter`, `askedBackup` or the mail `thekey`, `bettIn`, `opened`, `waitedRest`, `wroteWord`, `typedWord`, `taughtWord`, `choices.y08`, who was kept (`held`), and what it got wrong about the player (set08, set09, `endings`). Pike's order: white page, black place, "key", the word. Gordon asks for nothing, Colm uses no exclamation marks, Ruta says sorry.

**Waiting for Alex, nothing blocks:** Policies (draft), Vercel's access, sign-in, first language, price, how he wants to read numbers, Box 1.
