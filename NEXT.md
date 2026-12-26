# NEXT

State (2026-12-26, noon): **days 1 to 9 can be played**. After day 9 "Your next workday has not been scheduled yet". Only day 10 with the endings is missing.
Who is still a real person on day 9: at most one of Gordon, Colm and Ruta, whoever the player kept on day 7. The new Bett has become one.

**New way of working (Alex, through Simona, 2026-12-26 evening):** the feature cycle on the gamedev page. The current feature is days 1 to 9 as they are, and "Now" at the top of PLAN has the order. The loop stays on slow, one session a day, no new story.

First: `chat/new/`. Then **the map of the states, `docs/states.html`, before anything else** (`npm run docs`, `docs/` doesn't exist yet). Tell Alex in the channel when it can be opened, without plot. Then the four things from day 9 below, then the test plays.
Accounts, numbers, payment and languages wait until this cycle is done and Alex has picked one.

Done in the chat session of that evening: the assistant speaks up although it was told to be quiet (`important` in `content/helper.json`), and "Be quiet" ends with the workday. Browser and unit tests cover it.

Day 10 (phase 10) waits. When it's its turn: two or three sessions, one ending each, and keep the day unreachable (not in `days`) until **all** of it can be played, "promoted" first.
**The texts are drafted in `content/drafts/day10.md`.** **The passphrase is in `NOTEBOOK.md`.** It must never be in a mail, an answer or a prompt.
The word itself is checked by `isWord` in `server/terminal.ts` (many spellings). Saved: `wroteWord` (in any mail, so it has read it), `typedWord` (once in the machine, no harm done), `taughtWord` (twice: it knows it now).
Saved and waiting for day 10: `answeredLetter`, `askedBackup` or the mail `thekey`, `bettIn`, `opened`, `waitedRest`, `choices.y08` ("a": the old Bett walks about in the machine), who was kept (`held`, see `lastgordon` and the others in `server/story.ts`), and what it got wrong about
the player: picks of set09 that differ from the first time, picks of set08 that weren't guessed (`isRight`), `endings`.
Pike on day 9 has told the player the order: let the page go white, the black place, "key", the word. The friends have said how to tell them from the machine: Gordon asks for nothing, Colm uses no exclamation marks, Ruta says sorry. Day 10 has to keep to that.
The test player of day 9 (see NOTEBOOK) got stuck on four things, not fixed yet, do them first: Gordon on the two words and the toaster, Bett's "some", Perpetua on the first Bett's last letter (says five letters, the machine lists eight), "1, not written yet" after the player has answered the box. And day 10 needs a second chance at the hints for the word.

New since day 8: `guesses` and `recalls` in a set, `closing` on a floor, `scripted` in the story (all in `content/README.md`), the conditions `chose`, `got` and `not`, `when` on `white`, and two people without a person: Nobody (no address) and Box 1. Blocks that raise a signal are no longer
shown to a model as examples. The kept labels take five points each off the best score, so a prepared save has to respect that, or the score seems to drop for nothing.
New in the engine: `held` and `loose` (a label that can't be corrected, or not anymore), `single` in a set, `instead` in a picture, `replacedWhen` (somebody is replaced only if; the new voice is `<name>-new`), `course`, `white`, `sets: n`.
`SAVE_VERSION` is still 4: `screen` in the run and `porter` and `letters` in a floor are optional. Whoever finished day 5 or 6 goes straight on.
A test player's screenshots must be inside the project folder (`shots/`): Read is refused everywhere else. Strangers must not see the git log: one had read my commit titles. `shots/prepare9.mjs` makes a save at the end of a day for them, `shots/talk9.mjs` writes likely mails to everybody (both not in git).

**The game is online:** https://marlow-corp.vercel.app, with a database and real models (`MARLOW_AI` is on). Pushes don't go live by themselves until Alex has given Vercel access to the repository; after that every push does.
The first deploy crashed because the function had no package.json with "type": "module". Simona fixed `tools/build.mjs`; keep that and her stricter start test.
`/api/health` says if there is a database and if there is a model. If the build output format makes trouble, the other way is in `handoffs/in/vercel-hono-docs.md`.

Run it: `npm run play` (dev) and `npm run play:built` (the folder Vercel gets) play all days on desktop and phone with their own servers. Faster: `node test/play.mjs --part=1` to `6` (days 1-2, 3-5, 6, 7, 8, 9), all at once, each has its own ports,
and `--built --part=n` after one `npm run build`. The tests are split into files so that they run beside each other, about 7 seconds.
`MARLOW_AI=on ANTHROPIC_API_KEY=not-a-key npm run play` plays with a model that always fails: everything has to work the same. In tests that name a task or a floor, set `seed: 0`.
Screenshots are in `shots/`. `npm run dev` is for people: http://localhost:5173. On Alex's Mac it turns the AI on by itself (`tools/local.mjs`, Simona); in the sandbox it stays off, and `npm run play` never uses it. In the sandbox nothing notices file changes, so a running server is always stale.

Adding a day: the rule of the day first, then mails, a set, a survey, `answers/<who>-<day>.txt`, lines for the assistant, states and a goodbye in `server/story.ts`. Then write ten likely mails to each
person and read the answers before anything else. `content/README.md` has the formats.

Waiting for Alex, nothing blocks: Policies (still a draft), and Vercel's access to the repository (pushes don't go live by themselves yet). AI limit: 5 dollars a day for everybody, none per player (Alex, 2026-12-26). Asked on 2026-12-26: sign-in, first language, price, the numbers.
Settled: the free part ends after day 4 (nothing enforces it yet, day 5 is open to everybody), my clip art for all pictures, mail is answered at once until a real model has shown how long it takes.

Alex likes the style and all task ideas and has no time to review.

Checkpoints: his call, every day is one. My addition, easy to undo: any earlier morning can be chosen.

Settled by Alex: pages, not windows. Workdays, but no clock: a day ends when the player does one of the things it needs. Main task is a picture with four descriptions, more task types beside it. No page
lists colleagues; they are discovered. Manager and HR write first and can be answered. Firing is a game over, the AI winning is a game over, stopping it is the good ending and has several ways, one
through a terminal. NPCs through `@hiper2d/ai-agents`; code moves the story. Descriptions and clue mails by hand. No gore, nothing sexual, no physical hurt shown.
Stack: Vite + React + Hono + TypeScript, storage and models behind interfaces with fake and real versions, spending cap on the server. Web now, iOS and Android later.

The story lives in this repo, public for now, his decision. Handoffs still carry no spoilers.
