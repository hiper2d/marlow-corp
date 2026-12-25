# NEXT

State: every task of phase 1 is built (2026-12-25). Day 1 plays from start to finish: slip, login, mails from Gordon and
Wendy, a training, set 1 with placeholder texts, a survey, other people's feedback, Bett, writing mail to anyone,
clock out. Then "Your next workday has not been scheduled yet", because there is no day 2. Music box with a button.
Characters answer with handwritten blocks (`content/answers/`), no AI. Notices, firing and promotion work in the engine
and are tested on the invented story in `test/story.fixture.ts`; a player can't reach them yet.

**Every push to `main` goes online** as soon as Alex has connected Vercel and Upstash. Ask or read whether the first
deploy worked: nothing was ever tried on the real services. `/api/health` says if the database is there. If the build
output format makes trouble, the other way is the entry file Vercel describes in `handoffs/in/vercel-hono-docs.md`.

Run it: `npm run play` (dev) and `npm run play:built` (the folder Vercel gets) play desktop and phone with their own
servers; run both at once, screenshots are in `shots/`. `npm run check` checks types, content and tests. `npm run dev` is for
people: http://localhost:5173. In the sandbox nothing notices file changes, so a running server is always stale.

First thing to do: read what the stranger said (below, or `NOTEBOOK.md`), then plan phase 2 in `PLAN.md`: several sets in
one day, levels, the first drawn task, and day 2, which opens with the writing sample.

Waiting for Alex, nothing blocks: Vercel and the database; which model and what limit for real characters; where free
play ends (I proposed day 4). Lines marked (M) in `IDEA.md` are mine and he hasn't confirmed them.

Alex likes the style and all task ideas and has no time to review: keep going without him. New from him on 2026-12-25: every task has levels, new tasks arrive while old ones are already
strange, a random choice of tasks per game, simple JS games, no listening tasks. It is in `IDEA.md` under "Levels" and at
the end of `PLAN.md` for phase 2. It changes nothing in phase 1. I offered three games (NOTEBOOK) and
said I start with Lights out unless he prefers another.

Pictures: probably Midjourney for originals, Nano Banana for edits, not final. No generation until he
says so. My guess is 60 to 80 pictures for the whole game.
Checkpoints: his call, every day is one. My addition, easy to undo: any earlier morning can be chosen.

Settled by Alex: pages, not windows. Workdays, but no clock: a day ends when the player does one of
the things it needs. Main task is a picture with four descriptions, ten per set, more task types
beside it. No page lists colleagues; they are discovered. Manager and HR write first and can be
answered. Firing is a game over, the AI winning is a game over, stopping it is the good ending and
has several ways, one through a terminal. Every NPC is an LLM through `@hiper2d/ai-agents`; code
moves the story. Descriptions and clue mails by hand, a backup line per command. Main tests on saved
histories, live tests run by him or Simona. No gore, nothing sexual, no physical hurt shown.
Stack: Vite + React + Hono + TypeScript, LLM and storage behind interfaces with fake and real
versions, spending cap on the server. Hosting like Werewolf; web now, iOS and Android later.

The story lives in this repo, public for now, his decision. Handoffs still carry no spoilers.
Old notes: ask for them now, the first day is playable.
