# NEXT

State (2026-12-25, evening): **days 1 to 4 can be played** from start to finish, all scripted, no AI calls. After day 4 "Your next workday has
not been scheduled yet". Task types: pictures (4 sets), Lights out (levels 1 and 2), finish the sentence (1), sounds like a person (1), who is speaking (1 and 2).
Days 2 and 4 draw either Lights out or Who is speaking. People
who answer: Gordon, Wendy, Bett, Helpdesk (from day 2), Ruta (day 3). From day 4 on Bett is replaced. Firing can now really happen, after
day 3 at the earliest.

**Phase 4b is done except task 7** (a real model, switched off) and the picture piles of 6b. New since the last session: Training page, volume, night porter (a number falls on day 4), 
main menu and plain pages, the assistant, three tunes, `seed` in the save (floors, order of answers, sentences, pairs and calls differ per game; seed 0 is the game as written).

**Mail is answered at once again** (Alex: no delay before the real model). The delay is only switched off, see PLAN 2c. Saves with an answer still on its way get it at the next load.

First: `chat/new/`, then **4b task 6c: day 3's pictures feel random**, the third stranger's main complaint (see NOTEBOOK), and Alex's before. Alex has to read the Policies page. Then plan day 5 properly (phase 5), with 4b task 7 beside it.

**Every push to `main` goes online** as soon as Alex has connected Vercel and Upstash. Ask or read whether the first deploy worked: nothing was ever tried on
the real services. `/api/health` says if the database is there. If the build output format makes trouble, the other way is the entry file Vercel
describes in `handoffs/in/vercel-hono-docs.md`. `SAVE_VERSION` is 4 and goes online with this session's push: **the next change to the save's shape needs version 5** and a step in
`parseSave`.

Run it: `npm run play` (dev) and `npm run play:built` (the folder Vercel gets) play all four days on desktop and phone with their own servers; run both and
`npm run check` at once, that takes about 20 seconds. Each plays days 1 to 2 and days 3 to 4 at the same time. In tests that name a task or a floor, set `seed: 0`. Screenshots are in `shots/`. `npm run dev` is for people: http://localhost:5173. In the sandbox
nothing notices file changes, so a running server is always stale.

Adding a day: mails, a survey, `answers/<who>-<day>.txt`, a set, states and a goodbye in `server/story.ts`. Then write ten likely mails to each person
and read the answers before anything else. `content/README.md` has the formats.

Waiting for Alex, nothing blocks: Vercel and the database (I recommended Redis), and model keys. The band is every model up to 0.3 cents per turn (list in 4b task 7). Limit 2 cents per
player and day, 1 dollar per day in all: he said "costs are fine" and I told him I read it as a yes.
Settled 2026-12-25 evening: free part ends after day 4, my clip art for all pictures.

Alex likes the style and all task ideas and has no time to review: keep going without him. I started the small games with Lights out, as announced.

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
Old notes from July: I asked for them on 2026-12-25.
