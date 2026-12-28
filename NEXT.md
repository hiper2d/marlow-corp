# NEXT (spoilers)

State (2026-12-28, 04:20): **mode active.** The first version is unchanged and online, days 1 to 9. **The second version** can be played on days 1 to 3, switched off for everybody (`MARLOW_NEXT`). What it does: `docs/design.md`, last chapter. How it is built: `docs/architecture.md`, "Two versions".

**Last work session:** the draft of the new idea (`content/drafts/idea2.md`), and step 1 of the rework: Wendy, Nev, Bett, Ruta and Colm like whoever treats them right and do favors for it. A name for Colm becomes a notice for everybody. All tests pass, and day 1 was played in the browser on both sizes with a fake writer. **No real model has written or judged a word of it yet.**

**First:** `chat/new/`. Open questions to Alex: is the new idea right, how the player wins, model-written first mails, Lost property, his file in the repository or not. His answers come before my proposals.

**Then:** if somebody has run `npm run test:live:next`, read that before building more. If not, go on with step 2 in PLAN: paranoia 0 to 5 as a number worked out from the moods like them, never saved. It can't be felt before day 4 (Bett) and day 6, so it needs day 4 of the second version, too. Then the people behind the sane remarks and the secret one. Moods, talk and hints for somebody new are only data: `content/next/moods.json`.

**Careful**
- Alex's `docs/design_v2.md` is staged and `.gitignore` has a change of his. Commit with paths, spelled out one by one: zsh doesn't split a variable.
- `node test/next.mjs`, the tests and `tsc` can run at the same time, together about ten seconds. In the browser change `location.hash` and don't use `goto` for a page of the portal: it waits ten seconds for a load that never comes.
