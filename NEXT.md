# NEXT (spoilers)

State (2026-12-26, evening): **mode active.** Days 1 to 9 can be played, day 10 waits. `PLAN.md` starts with the list of features now. How everything works is in `docs/`, read `docs/architecture.md` if something is unclear.

**The current feature is "People with a mood": Wendy and the Helpdesk, days 1 to 3** (Alex, 2026-12-27). Nothing is built yet. The plan is in PLAN under "Now", start with the judge. "Replies only from the AI" is paused, not dropped.
- First: `chat/new/` and `handoffs/in/`. Has Simona sent what real models wrote (`npm run test:live`)? Then read that before anything else and fix the prompts, `content/prompts/`, and the facts, `content/knows/`.
- Alex has answered (2026-12-27): the Helpdesk is a person and never MARLOW, Wendy's mail doesn't ask to make the story up, and the judge starts with OpenAI's decision API and gets Jev as a backup. All of it is in PLAN. Asked him where Jev is (not in the published ai-agents) and told him about MARLOW's own sender from day 4 on.
- The scripted answers stay until somebody has read real ones.

After that: the rest of the replies, then the assistant improvises (Alex's idea, notes in PLAN), then an improvement round over days 1 to 9, with strangers who play from the start.

**Alex, 2026-12-26 evening:** he has played days 1 to 3 only and goes on with real models. Don't tell him anything about days 4 to 9 outside spoiler bars. He wants the story longer than ten days, with many branches, but gives feedback first: no new story, and no day 10. Wendy and the Helpdesk are his own wish and the exception. He passes my logger spec to Simona.

**The map:** `npm run docs` writes `docs/states.html`. Run it after every change in the story, in a mail, a set or a training, or the check fails. A new state needs `title` and `about` in `server/story.ts`, a new signal a line in `tools/meanings.ts`. `tools/walk.ts` plays 38 whole games in 7 seconds and is good for more than the map: `walk(plan, seed, hold)`.

`node tools/peek.ts 3 shots/x.png` makes a picture of the map for somebody who has played up to day 3. Useful when he gets further.

**Running it:** `npm run check` (10 seconds). `node test/play.mjs --part=1` to `6`, all at once, with `--ai` for the fake writer or `--built` after `npm run build`. `node test/late.mjs`: no model answers. In the sandbox nothing notices file changes, so a running server is always stale.

**Traps**
- Don't `cd` into `content/`: my own tools leave a `.claude` folder there. The checks skip hidden files now, but stay in the project folder.
- Strangers must not see the git log, `docs/`, PLAN or NOTEBOOK. Screenshots go to `shots/`, Read is refused elsewhere. `shots/prepare9.mjs` makes a save at the end of a day (not in git).
- The passphrase is in `NOTEBOOK.md`, never in a mail, a prompt or a fact. `isWord` in `server/terminal.ts` checks it.
- `.gitignore` has a line from Alex that isn't committed (`totallynotkeys`), and `.idea/` is his. Leave both.

**Online:** https://marlow-corp.vercel.app, database and real models on. Pushes don't go live by themselves until Alex has given Vercel access to the repository. The build needs its package.json with "type": "module".

**Day 10, when its time comes:** drafts in `content/drafts/day10.md`, notes in PLAN. Saved for it: `answeredLetter`, `askedBackup` or the mail `thekey`, `bettIn`, `opened`, `waitedRest`, `wroteWord`, `typedWord`, `taughtWord`, `choices.y08`, who was kept (`held`), and what it got wrong about the player (set08, set09, `endings`). Pike's order: white page, black place, "key", the word. Gordon asks for nothing, Colm uses no exclamation marks, Ruta says sorry.

**Waiting for Alex, nothing blocks:** Policies (draft), Vercel's access, sign-in, first language, price, how he wants to read numbers, Box 1.
