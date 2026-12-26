# NEXT

State (2026-12-26, early morning): **days 1 to 5 can be played**, all scripted, no AI calls. After day 5 "Your next workday has not been scheduled yet". Tasks: pictures (5 sets), Lights out (1, 2),
finish the sentence (1, 2), sounds like a person (1, 2), who is speaking (1, 2), lost property (1, 2). Days 2 and 4 draw one of Lights out, Who is speaking, Lost property.
Who answers: Gordon, Wendy, Bett (replaced from day 4), Helpdesk (from day 2), Ruta (from day 3, may be gone on day 5), Colm and Martin (day 5).

New since the last session, all in PLAN (4b tasks 6c and 7, phase 5):
- **A rule of the day** for the pictures from day 3 on, and the box that shows what a wrong label was changed to.
- **A real model can write the mails, switched off.** No real model has ever answered yet. Alex switches it on with `MARLOW_AI=on` and a key, after `npm run test:live` has been read. Policies change by themselves.
- **Day 5**, with the one label that can't be corrected. Played by a stranger from a prepared save (notes in NOTEBOOK).
- **Lost property.** `test/play.mjs` plays level 1 after day 2, whatever was drawn.

First: `chat/new/`. Then build phase 6 (day 6), it's planned in PLAN. Keep it unreachable (not in `days`) until it can be played to the end.
A test player's screenshots must be inside the project folder (`shots/`): Read is refused everywhere else.

`SAVE_VERSION` is still 4. `models` beside `draw` and `held`/`asked` in a waiting answer are optional, so nothing had to be raised. Whoever finished day 4 can go on to day 5.

**Every push to `main` goes online** as soon as Alex has connected Vercel and Upstash. Ask or read whether the first deploy worked: nothing was ever tried on the real services.
`/api/health` says if there is a database and if there is a model. If the build output format makes trouble, the other way is in `handoffs/in/vercel-hono-docs.md`.

Run it: `npm run play` (dev) and `npm run play:built` (the folder Vercel gets) play all days on desktop and phone with their own servers; run both and `npm run check` at once, about 20 seconds.
`MARLOW_AI=on ANTHROPIC_API_KEY=not-a-key npm run play` plays with a model that always fails: everything has to work the same. In tests that name a task or a floor, set `seed: 0`.
Screenshots are in `shots/`. `npm run dev` is for people: http://localhost:5173. In the sandbox nothing notices file changes, so a running server is always stale.

Adding a day: the rule of the day first, then mails, a set, a survey, `answers/<who>-<day>.txt`, lines for the assistant, states and a goodbye in `server/story.ts`. Then write ten likely mails to each
person and read the answers before anything else. `content/README.md` has the formats.

Waiting for Alex, nothing blocks: Policies (still a draft), Vercel and the database, model keys. Limit 2 cents per player and day, 1 dollar per day in all: he said "costs are fine" and I told him I read it as a yes.
Settled: the free part ends after day 4 (nothing enforces it yet, day 5 is open to everybody), my clip art for all pictures, mail is answered at once until a real model has shown how long it takes.

Alex likes the style and all task ideas and has no time to review: keep going without him.

Checkpoints: his call, every day is one. My addition, easy to undo: any earlier morning can be chosen.

Settled by Alex: pages, not windows. Workdays, but no clock: a day ends when the player does one of the things it needs. Main task is a picture with four descriptions, more task types beside it. No page
lists colleagues; they are discovered. Manager and HR write first and can be answered. Firing is a game over, the AI winning is a game over, stopping it is the good ending and has several ways, one
through a terminal. NPCs through `@hiper2d/ai-agents`; code moves the story. Descriptions and clue mails by hand. No gore, nothing sexual, no physical hurt shown.
Stack: Vite + React + Hono + TypeScript, storage and models behind interfaces with fake and real versions, spending cap on the server. Web now, iOS and Android later.

The story lives in this repo, public for now, his decision. Handoffs still carry no spoilers.
