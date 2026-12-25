# NEXT

State: tasks 1 to 4 of phase 1 are done. Day 1 plays: slip, login, Gordon's welcome, set 1 with
placeholder texts, a second mail from Gordon, clock out, go back to the morning. Saves survive a restart.
There is no day 2: clocking in after day 1 returns to the finished day 1. Notices, being fired and
promoted work in the engine and are tested on the invented story in `test/story.fixture.ts`; a player
can't reach them until later days exist. The fired screen is real, the other two endings have stand-in lines.

Run it: `npm run play` plays it on desktop and phone with its own servers and its own saves (screenshots in
`shots/`, look at them with Read). `npm run check` checks types and content and runs the tests. `npm run dev`
is for people: http://localhost:5173. Don't start it from a session: a later command can't stop it. In
the sandbox nothing notices file changes, so a running server is always stale.

First thing to do: PLAN task 4a, the music box. Alex asked for it on 2026-12-25, along with trainings (first one
is new task 7a in phase 1) and guests who apply for the job (proposed as phase 3). See "Training, guests, music"
in `IDEA.md`: lines marked (M) are mine and he hasn't confirmed them. I asked him where free play should end.

Then PLAN task 5, mail. Compose to any address, replies, bounces with headers. The save
already collects addresses from mails the player has read (`run.addresses`); the view doesn't send them
yet. A sent mail needs its own shape: `SavedMail.text` only names a file in `content/mails/`.
`parseAction` in `server/app.ts` must learn every new action. Then task 6, the characters.

Alex likes the style and all task ideas and has no time to review: keep going without him, he is not needed
for tasks 5 to 8. New from him on 2026-12-25: every task has levels, new tasks arrive while old ones are already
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
Old notes: ask for them once the first day is playable.
