# PLAN (spoilers)

Alex said yes to `IDEA.md` on 2026-12-25 (01:57 UTC). He will read the full page later; if he
wants changes, they come before the next task here.

## Phase 1: Monday, playable start to finish

Done when a stranger can log in, work, write to Bett, and clock out, in about ten minutes of
play, on a desktop and on a phone, with no network and no keys.

1. **Skeleton.** One repo: `client/` (Vite + React), `server/` (Hono), `shared/` (types).
   One command starts it. Portal frame in Win95 style: menu left on desktop, bottom menu on
   phone. Login with an employee number and password the portal hands out, an inbox with one
   mail, a clock-out button that ends the day. Checked by screenshot at 1280x900 and 390x844.
2. **State machine.** States, player actions and transitions on the server, as data plus a
   small engine. Client gets only the current view. Storage interface with a file version, so
   a reload keeps the save. Tests: every state can be left, and nothing later leaks into a response.
3. **Labeling page.** Two messages, two big buttons, batch progress, guidelines. Every pick is
   saved with the pair's id. First batch written by hand: ordinary, funny, a bit cozy.
4. **NPC layer.** One interface over `@hiper2d/ai-agents`: system prompt, history, command,
   reply plus signals. Fake version as a subclass of its `AbstractAgent`. Backup line per command.
   Player's mail saved first, model call repeatable by id. Spending cap per player and per day.
5. **Bett.** Her prompt with sample mails, her hello, replies to what the player writes. Saved
   histories as tests, `test:live` runs the same files on real models.
6. **The rest of Monday.** Wendy's forms and writing sample, Gordon's welcome, staff directory,
   reviews page, second batch with the one wrong pair.
7. **End of phase.** Play it myself, a stranger plays it, write it up, tell Alex.

## Rules that keep later doors open

- The client is static files and may live on another origin than the server (Capacitor):
  the server address is a setting, login is a token in a header and not a cookie, CORS is set.
- Nothing tied to one host. The server never acts by itself and keeps nothing important in memory.
- A slow or dropped model call is retried by id, so a host's time limit can't lose a mail.
- Phone layout is part of each task, not a task.

## Later, not planned in detail

Tuesday to Friday, one phase each at most. Firestore, sign-in, real deploy: with Alex and Simona.
