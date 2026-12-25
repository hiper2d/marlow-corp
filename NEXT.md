# NEXT

State: no game code yet. Alex said yes to the idea on 2026-12-25 (01:57 UTC) and wants the build
to start now, not wait. `PLAN.md` is written.

First thing to do: check `chat/new/` (he is still going to read `IDEA.md` in full and may want
changes), then PLAN task 1, the skeleton. Send him a screenshot of it, desktop and phone.

Settled by Alex: pages, not windows. No clock, a state machine moved by player actions. Every
NPC is an LLM with system prompt, history and per-state command, through
`@hiper2d/ai-agents`. Code moves the story, not the model. Tasks and clue mails are written by
hand, every command has a backup line. Main tests on saved histories, live tests run by him or
Simona. No gore, nothing sexual, no physical hurt. Stack: Vite + React + Hono + TypeScript, LLM
and storage behind interfaces with fake and real versions, spending cap on the server.
Hosting: like Werewolf, no always-on server; web now, iOS and Android later.

The story lives in this repo, public for now, his decision. Handoffs still carry no spoilers.

Old notes: ask for them once Monday is playable.
