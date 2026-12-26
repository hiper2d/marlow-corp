# NEXT

State (2026-12-26, morning): **days 1 to 7 can be played**, all scripted, no AI calls. After day 7 "Your next workday has not been scheduled yet".
Days 2, 4, 6 and 7 have a drawn task (Lights out, Who is speaking, Lost property; levels 1 to 3 of each exist).
Who answers: Gordon, Wendy, Bett (replaced from day 4), Helpdesk (from day 2), Ruta (from day 3), Colm and Martin (day 5), Perpetua Lund and Dunstan Pike (day 7). Ruta can be gone and Colm or Gordon replaced, by what the player labels.

First: `chat/new/`. Then phase 8 (day 8), planned in PLAN. Ready for it: `person03`. The signals `askedLetter`, `askedBackup` and `opened` and the choice `y08` are saved and do nothing yet. Keep the day unreachable (not in `days`) until it can be
played to the end. The About page names the number of days, and a test checks that.

New in the engine: `held` and `loose` (a label that can't be corrected, or not anymore), `single` in a set, `instead` in a picture, `replacedWhen` (somebody is replaced only if; the new voice is `<name>-new`), `course`, `white`, `sets: n`.
`SAVE_VERSION` is still 4: `screen` in the run and `porter` and `letters` in a floor are optional. Whoever finished day 5 or 6 goes straight on.
A test player's screenshots must be inside the project folder (`shots/`): Read is refused everywhere else. Strangers must not see the git log: one had read my commit titles. `shots/prepare.mjs` makes a save at the end of a day for them, `shots/talk7.mjs` writes likely mails to everybody (both not in git).

**Every push to `main` goes online** as soon as Alex has connected Vercel and Upstash. Ask or read whether the first deploy worked: nothing was ever tried on the real services.
`/api/health` says if there is a database and if there is a model. If the build output format makes trouble, the other way is in `handoffs/in/vercel-hono-docs.md`.

Run it: `npm run play` (dev) and `npm run play:built` (the folder Vercel gets) play all days on desktop and phone with their own servers. Faster: `node test/play.mjs --part=1` to `4` (days 1-2, 3-5, 6, 7), all at once, each has its own ports,
and `--built --part=n` after one `npm run build`. The tests are split into files so that they run beside each other, about 7 seconds.
`MARLOW_AI=on ANTHROPIC_API_KEY=not-a-key npm run play` plays with a model that always fails: everything has to work the same. In tests that name a task or a floor, set `seed: 0`.
Screenshots are in `shots/`. `npm run dev` is for people: http://localhost:5173. In the sandbox nothing notices file changes, so a running server is always stale.

Adding a day: the rule of the day first, then mails, a set, a survey, `answers/<who>-<day>.txt`, lines for the assistant, states and a goodbye in `server/story.ts`. Then write ten likely mails to each
person and read the answers before anything else. `content/README.md` has the formats.

Waiting for Alex, nothing blocks: Policies (still a draft), and Vercel's access to the repository (pushes don't go live by themselves yet). AI limit: 5 dollars a day for everybody, none per player (Alex, 2026-12-26). Accounts are for later, see PLAN.
Settled: the free part ends after day 4 (nothing enforces it yet, day 5 is open to everybody), my clip art for all pictures, mail is answered at once until a real model has shown how long it takes.

Alex likes the style and all task ideas and has no time to review: keep going without him.

Checkpoints: his call, every day is one. My addition, easy to undo: any earlier morning can be chosen.

Settled by Alex: pages, not windows. Workdays, but no clock: a day ends when the player does one of the things it needs. Main task is a picture with four descriptions, more task types beside it. No page
lists colleagues; they are discovered. Manager and HR write first and can be answered. Firing is a game over, the AI winning is a game over, stopping it is the good ending and has several ways, one
through a terminal. NPCs through `@hiper2d/ai-agents`; code moves the story. Descriptions and clue mails by hand. No gore, nothing sexual, no physical hurt shown.
Stack: Vite + React + Hono + TypeScript, storage and models behind interfaces with fake and real versions, spending cap on the server. Web now, iOS and Android later.

The story lives in this repo, public for now, his decision. Handoffs still carry no spoilers.
