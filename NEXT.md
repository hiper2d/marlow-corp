# NEXT (spoilers)

State (2026-12-27, 23:50): **mode active.** Days 1 to 9 can be played, day 10 waits. How everything works is in `docs/`, read `docs/design.md` under "Moods" and `docs/architecture.md` first.

**Last work session:** the list of pictures (`art/PROMPTS.md`), the paper design for moods and waiting (`content/drafts/waiting.md`), the tasks in files of their own (`server/tasks/`), and counting how far games get (`server/numbers.ts`, off until Alex sets `MARLOW_NUMBERS=on`). Nothing changed for the player.

**The rework may begin (2026-12-28).** Alex's file `docs/design_v2.md` is ready. Read it, then the top of PLAN: the steps, my proposed rules, and what collides with the old game. It is his file and already staged in git: commit with paths (`git commit -m ... -- PLAN.md ...`), or it goes public with your commit. He was asked if he wants it in.

**First:** `chat/new/`, because three questions are open (how the player wins, model-written first mails, Lost property) and his answers come before my proposals. Then step 0, the draft of the new one-page idea, and send him the short version. Then step 1, Wendy and the Helpdesk guy on days 1 to 3, starting with the fade in `content/drafts/waiting.md`. The new version stays behind a setting that is off, and tell him how to open it.

**From research** (`handoffs/in/2026-12-28-research-...`): Jev has paused new signups, OpenAI's decisions are open. Both are built in already. Its advice: don't trust the confidence number before testing it against mails that somebody has judged by hand.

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

**Waiting for Alex, nothing blocks:** the three questions above, a yes to the eight test pictures (made by Simona), the switch for the numbers, Policies (draft), Vercel's access, sign-in, first language, price, Box 1.
