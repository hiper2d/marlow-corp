# NEXT (spoilers)

State (2026-12-28, 22:35): **mode active.** The first version is online, days 1 to 9. **The second version** can be played on days 1 to 6, switched off for everybody (`MARLOW_NEXT`). What it does: `docs/design.md`, last chapter. How it is built: `docs/architecture.md`, "Two versions".

**Last work session:** the third and last round of strangers for days 4 to 6, and everything they said (PLAN, "Round 3"). New: the squares above a set say which labels stood, the fifth train has a consequence, the machine in the message game asks for things, a hint that means the wrong line isn't sent. All tests pass, both versions were played on both sizes. **No real model has written or judged a word of the second version yet.**

**First:** `chat/new/`. Open questions to Alex: is the new idea right, how the player wins, model-written first mails, Lost property (days 2 and 5), his file in the repository or not, the idea for day 8. His answers come before my proposals.

**Then:** if somebody has run `npm run test:live:next`, read that before anything else. If not, don't build day 7. No more strangers for days 4 to 6. What is left without it:
1. The review of the second version, step 4 of a feature: read `server/engine.ts`, `store.ts`, `next.ts` and `content/next/` as if somebody else had written them. `favors.ts`, `brief.ts`, `judge.ts`, `writer.ts`, `moods.ts` were read this time.
2. On paper: day 7's message game, level 3 (`content/drafts/next-days.md`). Two mails that both sound like Nev, Ruta or Colm. The machine wants to know what things are like, so at this level a person should want that once, too.
3. Try to break the characters. Five nosy, silent and cheating mails for Odile, Abel and the new Bett are in `test/live-next.ts` now. More for Ruta, Colm and Wendy, and read each prompt against them.
4. If Alex is still silent about the big questions: a technical feature from the list. His silence doesn't hold those back.

**Careful**
- Alex's `docs/design_v2.md` is staged, `.gitignore` has a change of his, and `.idea/` is his. Never `git add .` (also not with `-N`). Commit with paths, as a zsh array: `P=(a b); git commit -- $P`.
- `npm run check` runs its parts side by side since today. Run it together with `node test/next.mjs` and `node test/play.mjs`, all three take under a minute.
- For test plays: `node test/strangers.ts 4 2` in the background, one player per host name (`127.0.0.1`, `localhost`), and give each their own folder for scripts. It doesn't see changed files, so start it again after an edit (`STRANGERS_PORT` for another port). An old login can still sit in the browser.
- A new CSS class can hit the whole portal (`.panel` did). No test sees that, only a screenshot does. Put new rules under the task's own class.
- More than 300 requests a minute from one visitor are refused, so scripts go past the browser (`fast` in `next.mjs`).
- A mail or rule that names a picture depends on its line. Colm's tip, the whispers and Abel's quotes are tested.
