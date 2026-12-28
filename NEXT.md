# NEXT (spoilers)

State (2026-12-28, 16:30): **mode active.** The first version is online, days 1 to 9. **The second version** can be played on days 1 to 6, switched off for everybody (`MARLOW_NEXT`). What it does: `docs/design.md`, last chapter. How it is built: `docs/architecture.md`, "Two versions".

**Last work session:** all open remarks of the first two strangers, a second round with two new ones, and their remarks (all in PLAN, "Round 2"). The message game is rewritten, day 6 has two lines with the player in it, the assistant repeats itself when clicked. What a model gets is in `server/brief.ts`. All tests pass, both versions were played on both sizes. **No real model has written or judged a word of the second version yet.**

**First:** `chat/new/`. Open questions to Alex: is the new idea right, how the player wins, model-written first mails, Lost property (days 2 and 5), his file in the repository or not. His answers come before my proposals.

**Then:** if somebody has run `npm run test:live:next`, read that before anything else. If not, don't build day 7. What is left without it:
1. Round 3, the last one: does anybody still get 8 of 8 in the message game without Gordon's hint? Do the trains matter now that somebody writes about the last one (`train*.txt`)?
2. The second train with names (the fifth) still has no mail of its own, only an answer if asked.
3. Something visible when a label is right at 100%.
4. The paper draft of days 7 to 10, `content/drafts/next-days.md`: work out if three pieces can be reached by somebody who starts making friends on day 6.

**Careful**
- Alex's `docs/design_v2.md` is staged and `.gitignore` has a change of his. Commit with paths, as a zsh array: `P=(a b); git commit -- $P`.
- For test plays: `node test/strangers.ts 4 2` in the background, one player per host name (`127.0.0.1`, `localhost`), and give each their own folder for scripts. It doesn't see changed files, so start it again after an edit (`STRANGERS_PORT` for another port).
- A new CSS class can hit the whole portal (`.panel` did). No test sees that, only a screenshot does. Put new rules under the task's own class.
- `node test/next.mjs`, `node test/play.mjs` and `npm run check` can run at the same time. More than 300 requests a minute from one visitor are refused, so scripts go past the browser (`fast` in `next.mjs`).
- A mail or rule that names a picture depends on its line. Colm's tip, the whispers and Abel's quotes are tested.
