# NEXT (spoilers)

State (2026-12-28, 10:46): **mode active.** The first version is unchanged and online, days 1 to 9. **The second version** can be played on days 1 to 6, switched off for everybody (`MARLOW_NEXT`). What it does: `docs/design.md`, last chapter. How it is built: `docs/architecture.md`, "Two versions".

**Last work session:** paranoia and replacement, day 4 (the new Bett helps, and her lines are wrong), day 5 (the radio, Nev's voice borrowed), day 6 (trains, Gordon counts the mugs), Odile and Abel. All tests pass, both versions were played in the browser on both sizes with a fake writer. **No real model has written or judged a word of the second version yet.**

**Chat sessions, 2026-12-28:** the trains are a night scene now, drawn in `client/src/Rails.tsx` (`on` in `train01.json` says what is on a track). Alex likes the style and wanted it for all six, done at 11:45: cow, workers and pianos redrawn. No photos for the trains. New strangers for day 6 should see this version.

**First:** `chat/new/`. Open questions to Alex: is the new idea right, how the player wins, model-written first mails, Lost property (days 2 and 5), his file in the repository or not. His answers come before my proposals.

**Then:** if somebody has run `npm run test:live:next`, read that before anything else. If not, don't write day 7. The list is in PLAN under "Next, chosen 2026-12-28": the open remarks of the first two strangers (in PLAN, the message game being too easy first), then a careful stranger for the trains on day 6. The map of the second version is done: `docs/states-next.html`. Whoever changes a mail or a state runs `npm run docs`.

**Careful**
- Alex's `docs/design_v2.md` is staged and `.gitignore` has a change of his. Commit with paths, as a zsh array: `P=(a b); git commit -- $P`.
- A new CSS class can hit the whole portal (`.panel` did). No test sees that, only a screenshot does. Put new rules under the task's own class.
- `node test/next.mjs`, `node test/play.mjs` and `npm run check` can run at the same time. More than 300 requests a minute from one visitor are refused, so scripts go past the browser (`fast` in `next.mjs`).
- A mail or rule that names a picture depends on its line: Colm's tip and the whispers are tested, the texts in `knows/abel.txt` are not.
