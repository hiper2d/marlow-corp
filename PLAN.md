# PLAN (spoilers)

`IDEA.md` was rewritten on 2026-12-25 from Alex's second message. If he wants changes to it, they
come before the next task here.

## Phase 1: the first day, playable start to finish

Done when a stranger can log in, label a set of ten pictures, fill in the survey, find Bett in the
feedback, write to her, Gordon and Wendy, and end the day. On a desktop and on a phone, with no
network and no keys.

1. **Pictures and descriptions, on paper.** Alex's request, 2026-12-25: this comes first, and nothing
   is generated. Set 1 complete: ten prompts, four descriptions each, which one is right, which
   picture is the slightly wrong one. Then the four pictures that return (p01, p04, p08, p09): an
   edit prompt for each change and the four descriptions it comes back with. Then a first draft
   of set 2. Descriptions as data in `content/`, prompts in `art/PROMPTS.md`. Show him a few.
2. **Skeleton.** One repo: `client/` (Vite + React), `server/` (Hono), `shared/` (types).
   One command starts it. Portal frame in Win95 style: menu left on desktop, bottom menu on
   phone. Login with an employee number and password the portal hands out, an inbox with one
   mail, a clock-out button. Checked by screenshot at 1280x900 and 390x844.
3. **State machine.** States, player actions and transitions on the server, as data plus a small
   engine. A day's exit is a list of conditions, any one of which is enough. Known addresses, quality
   score, warnings and picks are part of the save. Client gets only the current view. Storage
   interface with a file version. Tests: every state can be left without an LLM, being fired is
   reachable, every morning is a checkpoint that restores the whole save (mail, picks, both numbers), nothing later leaks into a response.
4. **Picture task.** One picture, four big buttons, progress 1 to 10. Every pick is saved by picture
   and description id, because later days use it. Uses the first set from task 1: nine ordinary, one
   slightly off. Placeholder pictures until the real ones exist (`art/PROMPTS.md`). The task page
   takes a task type, so the other four types slot in later.
5. **Mail.** Compose to any address, reply, bounce with headers. Addresses you have seen are
   remembered in the To field; there is no staff page.
6. **NPC layer.** One interface over `@hiper2d/ai-agents`: system prompt, history, command, reply
   plus signals. Fake version as a subclass of its `AbstractAgent`. Backup line per command. Player's
   mail saved first, model call repeatable by id. Spending cap per player and per day.
7. **Gordon and Wendy.** They write first and answer replies. Welcome, forms, writing sample.
8. **Survey, feedback, Bett.** Survey after the set, then other people's feedback with their
   addresses. Bett answers if written to. If nobody writes to her, the day still works.
9. **End of phase.** Play it myself, a stranger plays it, write it up, tell Alex.

Saved histories are tests; `test:live` runs the same files on real models (Alex or Simona).

## Rules that keep later doors open

- The client is static files and may live on another origin than the server (Capacitor):
  the server address is a setting, login is a token in a header and not a cookie, CORS is set.
- Nothing tied to one host. The server never acts by itself and keeps nothing important in memory.
- A slow or dropped model call is retried by id, so a host's time limit can't lose a mail.
- Phone layout is part of each task, not a task.
- The terminal is a page of the game with its own invented commands. It never runs anything real.
- Picture ids and file names say nothing about the plot. They reach the browser.

## Later, not planned in detail

Days in order, one act per phase. "Which sounds more like a person" and "finish the sentence" come
with the second act. Firestore, sign-in, real deploy: with Alex and Simona.
