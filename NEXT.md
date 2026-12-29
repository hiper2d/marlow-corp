# NEXT (spoilers)

State (2026-12-29, 10:45): **mode active.** The first version is online, days 1 to 9, now with the new menu in front of it. **The second version** can be played on days 1 to 6, switched off for everybody (`npm run dev:next`, then http://localhost:5173 and a new game).

**Done in the last work session:** ai-agents 0.56. The menu (starting computer, desktop, login window). The design of part one on paper (`content/drafts/part-one.md`). In the second version the dinner goes all the way: photos, badges with moods, a line with Bett's name in four pictures, and she comes back on the evening of day 6 if it was said three times. Ruta reacts to the seventh chair. All tests pass, on both sizes, also with the fake writer and as Vercel gets it. **No real model has written or judged a word of the second version yet.**

**Chat session, 13:55:** Alex asked to see how his mails change people's attitude. There is a debug page now: `npm run dev:next`, click on the well next to "Day" in the taskbar (`#attitudes`, `server/attitudes.ts`). Only with `MARLOW_DEBUG=on`. **Never start strangers with it.** It notes the real steps inside `moodAt`, so a new rule there needs a reason text, too.

**Chat session, 14:41:** Alex saw only the new menu, because Continue led him into an old game of the first version. With `npm run dev:next` every new game is the second version now, `?next` isn't needed there, and the taskbar shows "Version 1" or "Version 2". He hasn't played the dinner yet. `test/apply.mjs` waits for reloads now, it failed twice under load.

**First:** `chat/new/`. Alex has the design in short and knows how to open the dinner. What he says about either comes before everything below.

**Then:** PLAN, "Newest", step 5. The remarks of the first two strangers who played the dinner are listed right under the steps. Fix those, then the open points of step 5 from top to bottom, then new strangers.

Still open with Alex: model-written first mails, his file in the repository or not, what he meant by "Choose the image".

**If somebody has run `npm run test:live:next`** (71 mails), read that before touching the judge. Look first at the short mails ("and this one?", "five", the wasp).

**Careful**
- Alex's `docs/design_v2.md` is staged, `.gitignore` has a change of his, and `.idea/` is his. Never `git add .` (also not with `-N`). Commit with paths, as a zsh array: `P=(a b); git commit -- $P`. New files need `git add` first. Five pictures in `docs/first-version/` aren't in version control and no page mentions them. I didn't touch them.
- Everything has its own ports, so run it side by side: `npm run check`, `node test/next.mjs`, `node test/dinner.mjs`, `node test/play.mjs`, `node test/apply.mjs` and `node test/late.mjs` together, then `node test/play.mjs --ai` and `npm run play:built` together (about a minute each).
- `bot.ts` counts every click when it picks a line, so one more mail shifts all its answers. If a test about day 6 fails after a new mail, look at that first.
- In a picture task the lines can depend on what happened (`looks`). Scripts have to take them from the view and not from the file.
- **The dev server doesn't see changed files here.** Restart it before every round of strangers.
- For test plays from day 1: `MARLOW_NEXT=on DATA_DIR=<a folder in $TMPDIR> PORT=8490 CLIENT_PORT=5490 sh -c 'node test/ai-server.ts & exec node node_modules/vite/bin/vite.js client'` in the background. `mktemp -d` without a folder doesn't work in the sandbox. From day 4: `node test/strangers.ts 4 2`. One player per host name (`127.0.0.1`, `localhost`).
- A new CSS class can hit the whole portal. No test sees that, only a screenshot does.
- More than 300 requests a minute from one visitor are refused, so scripts go past the browser (`fast` in `next.mjs`).
- A mail or rule that names a picture depends on its line. Colm's tip, the whispers and Abel's quotes are tested.
- An old answer in `content/answers/` is a note for the second version, too. If it isn't true there, name it in `UNSAID` (`server/next.ts`).
