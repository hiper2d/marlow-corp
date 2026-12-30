# NEXT (spoilers)

State (2026-12-30, 04:50): **mode active.** The first version is online, days 1 to 9. **The second version** can be played on days 1 to 6, switched off for everybody (`npm run dev:next`, then http://localhost:5173 and a new game).

**Done in the last work session:** Odile and Abel are out, Dunstan Pike is in (`pike` in `content/next/`, badges `k23` to `k26`). The portal says that somebody moved when Bett's name is said (`stirs` in `server/next.ts`). Bug fixed: Wendy putting such a label right no longer takes the name back (`was` in a pick, `saidIn`). A photo of the building on day 4 (`f19`). Nine more photos on days 4 to 6 (`f20` to `f28`). Bett's kitchen on day 5 has a line with her name, because Ruta explains the rule only after day 4 and three names are needed. Online: Ruta doesn't introduce herself on day 4 to somebody who has written to her already. Ruta's life is on paper (`content/drafts/ruta-life.md`). Review of the engine and the mail code.

**The report for 2026-12-30 is out.** Nothing else goes into the channel that day, except an idea or a real question.

**First:** `chat/new/`. Then **the living Ruta**: Alex said yes on 2026-12-30 (14:27 UTC), without waiting for Bett, because he wants to test both together. Tasks are in PLAN, "NEXT: the living Ruta". It comes before everything below. When both can be played, tell him in one message.

**Strangers, round 3:** two of them got the address without `?next` and played the first version. **The address for the second one is `http://localhost:5490/?next`.** What they said is in PLAN. Two more played the second one (days 1 to 3, days 4 to 6). A fifth, impatient, on a phone, played the first version to the end of day 6; those remarks are about what is online. **Do first:** Colm's second ask that never came, and the pictures on days 2 and 3 that are only guesses.

**Pictures:** the order `group` (staff photo for p08/p23) had no result by the end, look for `art/work/group.json`. `telephone` failed at the provider (503), order it again under a new name if p18 needs it.

**Then:** PLAN, "Remarks from strangers", "The dinner, round 3": work through what is open. After that the feature is at step 4 (design) and 6 (docs), and then the decision what comes next. My guess: day 7, the building. Its pictures are ready in `art/work/`: `building-night-1.jpg` (a man in the window, only a shape) and `building-dark.jpg`. They come into the game in the small version, like `f19`. Prompts are in `art/PROMPTS.md`.

**Nobody has read a real mail of the living Bett from inside the game.** `npm run test:live:bett` (Simona or Alex, needs keys) is ten mails over three days. When the answers are here: does she keep to what she invented? Does she leave the pictures alone? Does she end every mail with a question? The new Bett and the others follow after Ruta.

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
- A mail or rule that names a picture depends on its line. Colm's tip, the whispers and Pike's quotes are tested.
- An old answer in `content/answers/` is a note for the second version, too. If it isn't true there, name it in `UNSAID` (`server/next.ts`).
- The mail about the score ("Your number!") is left out of the bot's count, because it only comes with a low score. Do the same with every mail that depends on the score.
- Pictures: always edit the first picture of a set. Look at every face, an edit of an edit made one look like somebody famous. Read only opens files inside this folder.
