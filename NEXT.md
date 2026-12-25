# NEXT

State: tasks 1 and 2 of phase 1 are done. Set 1, the returning pictures and a draft of set 2 are in
`content/` and `art/PROMPTS.md`. The portal runs: starting slip, login, one mail from Gordon, clock out.

Run it: `npm run play` plays it on desktop and phone with its own servers (4 seconds, screenshots in
`shots/`, look at them with Read). `npm run check` checks types and content. `npm run dev` is for people:
http://localhost:5173. Don't start it from a session: a later command can't stop it. This session
left some running on 5173/8787 and 5190/8790, with old code. In the sandbox nothing notices file
changes, client or server, so a running server is always stale.

First thing to do: PLAN task 3, the state machine. `server/game.ts` is a stand-in for it: hardcoded mail,
clock out needs the mail read, clock in returns to the same day. Saves and tokens are in memory in
`server/app.ts`. Actions from the client are not validated yet beyond being JSON.
Gordon's welcome says the first set isn't ready. Rewrite that when task 4 lands.

Alex likes the style and has no time to review now: keep going without him, he is not needed for tasks 3
to 8. He wondered about audio with transcripts and dropped it himself (listening, making sounds). I offered
"Who is speaking?" and "Lost property" instead, both text only, and asked if the first goes in. Not in `IDEA.md` until he
says yes. It is second act anyway.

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
