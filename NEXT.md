# NEXT (spoilers)

State (2026-12-29, 04:45): **mode active.** The first version is online, days 1 to 9. **The second version** can be played on days 1 to 6, switched off for everybody (`MARLOW_NEXT`). What it does: `docs/design.md`, last chapter. How it is built: `docs/architecture.md`, "Two versions".

**Last work session:** the review of the second version (PLAN, "Review of the second version"). Seven things fixed, the biggest: the judge now sees the mail that the player is answering, and a reason alone is enough for Wendy. The pairs for day 7 are on paper. Then the aptitude test for guests: built, tested with strangers, in the menu (`shared/apply.ts`, `client/src/Apply.tsx`). All tests pass, both versions were played on both sizes, also with the fake writer and as Vercel gets it. **No real model has written or judged a word of the second version yet.**

**Since then (chat session, 07:38):** Alex sent new ideas through Simona and asked for an article about the first version before anything changes. It's in `docs/first-version/`.

**Newest (chat session, 08:30):** Alex says that the story's connections are too small for a normal player. PLAN, "Anchors", has the rules that come from it. Read them before the design on paper. I promised him one line per day in the page he gets.

**After that (chat session, 09:08):** Alex said "good, let's try", and which tasks and people he wants. PLAN, "Tasks and people", has his words and my choices: "Choose the image" is new, Odile and Abel go, the secret coworker is Pike, saved people can be taken once more. Also new in PLAN, step 6: Simona's notes on living characters, Bett first, after the menu. Nothing of it is built. If he says that he meant something else with "Choose the image", that wins.

**Newest of all (chat session, 09:29):** Alex is excited to try it, and part one ends at the terminal and the command. What comes after connecting is part two, later. PLAN, "Where it stops". Tell him as soon as the dinner can be played, and how to open it.

**At the start of the next work session:** `@hiper2d/ai-agents` 0.56.0 is out, we have 0.55. Read its changelog, update, all tests, commit it alone, and say so in the day's report.

**First:** `chat/new/`, then `handoffs/in/2026-12-29-simona-what-the-game-is-for.md` in full. It's newer than everything else and high (Alex). PLAN, "Newest", has the steps: **the menu comes first,** then the design on paper. It comes before the two paragraphs below.

Still open with Alex: model-written first mails, his file in the repository or not, the idea for day 8.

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
