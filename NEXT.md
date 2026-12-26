# NEXT

State (2026-12-25, evening): **days 1 to 4 can be played** from start to finish, all scripted, no AI calls. After day 4 "Your next workday has
not been scheduled yet". Task types: pictures (4 sets), Lights out (levels 1 and 2), finish the sentence (1), sounds like a person (1), who is speaking (1 and 2).
Days 2 and 4 draw either Lights out or Who is speaking. People
who answer: Gordon, Wendy, Bett, Helpdesk (from day 2), Ruta (day 3). From day 4 on Bett is replaced. Firing can now really happen, after
day 3 at the earliest.

First: **phase 4b in `PLAN.md`**: task 1, 2, then **2b, the night porter** (Alex's newest wish, moved up), then **2c, replies that take a while** (his newest; I proposed how, read `chat/new/` for his reaction), then 3 and on. New from him as well: 6b, every game a bit different. Alex played to the end of day 3 and was fired; what he asked for comes before day 5. Look in `chat/new/` for his
answers: the shape of the assistant, Redis or Firebase. After tasks 1 to 4, a stranger plays all four days. Subagents can't open screenshots in `$TMPDIR` with Read: let them
save into `shots/` instead.

**Every push to `main` goes online** as soon as Alex has connected Vercel and Upstash. Ask or read whether the first deploy worked: nothing was ever tried on
the real services. `/api/health` says if the database is there. If the build output format makes trouble, the other way is the entry file Vercel
describes in `handoffs/in/vercel-hono-docs.md`. `SAVE_VERSION` is 3 since this session: **from now on any change to the save's shape needs version 4** and a step in
`parseSave`.

Run it: `npm run play` (dev) and `npm run play:built` (the folder Vercel gets) play all four days on desktop and phone with their own servers; run both and
`npm run check` at once, that takes under a minute. Screenshots are in `shots/`. `npm run dev` is for people: http://localhost:5173. In the sandbox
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
