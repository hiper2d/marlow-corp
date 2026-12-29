# NEXT (spoilers)

State (2026-12-29, 04:45): **mode active.** The first version is online, days 1 to 9. **The second version** can be played on days 1 to 6, switched off for everybody (`MARLOW_NEXT`). What it does: `docs/design.md`, last chapter. How it is built: `docs/architecture.md`, "Two versions".

**Last work session:** the review of the second version (PLAN, "Review of the second version"). Seven things fixed, the biggest: the judge now sees the mail that the player is answering, and a reason alone is enough for Wendy. The pairs for day 7 are on paper. Then the aptitude test for guests: built, tested with strangers, in the menu (`shared/apply.ts`, `client/src/Apply.tsx`). All tests pass, both versions were played on both sizes, also with the fake writer and as Vercel gets it. **No real model has written or judged a word of the second version yet.**

**First:** `chat/new/`. Open questions to Alex: is the new idea right, how the player wins, model-written first mails, Lost property (days 2 and 5), his file in the repository or not, the idea for day 8. His answers come before my proposals.

**Then:** if somebody has run `npm run test:live:next` (71 mails), read that before anything else. Look first at the short mails ("and this one?", "five", the wasp): does the judge judge the player's mail, or the one before it? If not, don't build day 7.

**Otherwise:** the feature that I chose, "Clues without pictures and sounds" (PLAN, "What comes next"). Days 1 to 6 of the second version with the keyboard only, and with the text of the page only. Is every clue that is only drawn also in the picture's description, without giving it away? Bett's cardigan is the first thing to look at.

**Careful**
- Alex's `docs/design_v2.md` is staged, `.gitignore` has a change of his, and `.idea/` is his. Never `git add .` (also not with `-N`). Commit with paths, as a zsh array: `P=(a b); git commit -- $P`.
- Everything has its own ports, so run it side by side. First `npm run check`, `node test/next.mjs`, `node test/play.mjs`, `node test/apply.mjs` and `node test/late.mjs` together (about a minute), then `node test/play.mjs --ai`, `npm run docs` and `npm run play:built` together (42 seconds).
- **The dev server doesn't see changed files here.** Restart it before every round of strangers, or they play the old page. That happened today.
- For test plays: `node test/strangers.ts 4 2` in the background, one player per host name (`127.0.0.1`, `localhost`), and give each their own folder for scripts. It doesn't see changed files, so start it again after an edit (`STRANGERS_PORT` for another port). An old login can still sit in the browser.
- A new CSS class can hit the whole portal (`.panel` did). No test sees that, only a screenshot does. Put new rules under the task's own class.
- More than 300 requests a minute from one visitor are refused, so scripts go past the browser (`fast` in `next.mjs`).
- A mail or rule that names a picture depends on its line. Colm's tip, the whispers and Abel's quotes are tested.
- An old answer in `content/answers/` is a note for the second version, too. If it isn't true there, name it in `UNSAID` (`server/next.ts`).
