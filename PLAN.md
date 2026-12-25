# PLAN (spoilers)

`IDEA.md` was rewritten on 2026-12-25 from Alex's second message. If he wants changes to it, they
come before the next task here.

## Phase 1: the first day, playable start to finish

Done when a stranger can log in, label a set of ten pictures, fill in the survey, find Bett in the
feedback, write to her, Gordon and Wendy, and end the day. On a desktop and on a phone, with no
network and no keys.

1. **Pictures and descriptions, on paper.** Done 2026-12-25. Set 1, the four returning pictures (p21 to
   p24), a draft of set 2 (`draft: true`), prompts and edit prompts. See `content/README.md`.
   Alex likes the tone (2026-12-25). Nothing is generated.
2. **Skeleton.** Done 2026-12-25. `npm run dev`, then http://localhost:5173. Login with a starting slip,
   inbox with one mail, empty labeling page, clock out and back in to the same day.
3. **State machine.** Done 2026-12-25. `server/engine.ts` runs it, `server/story.ts` is the story as data,
   `server/store.ts` saves one file per employee in `data/`. Tests in `test/`, on a small invented story.
   Review happens at night: at most one notice per night, the third is being fired. So day 3's
   evening is the earliest anyone can lose the job.
4. **Picture task.** Done 2026-12-25. Set 1 is playable with the `alt` texts in place of pictures. Quality
   score is in the status bar. Other task types get their own component in `Labeling`.
4b. **Online.** Done on our side 2026-12-25 (Alex, through Simona). `npm run build` writes `.vercel/output` itself, in
   Vercel's Build Output format: static files and one function. Saves go to Upstash Redis when its two settings
   exist, else to files; on Vercel without them the portal says it isn't open yet. Limits, long passwords, own
   origin only. Never tried on the real Vercel or the real Redis: Alex connects both. Watch the first deploy.
4a. **Music box.** Done 2026-12-25 (`tools/music_box.py`, notes in `client/src/music/tune.json`). A Python script (standard library only) in `tools/` writes
   an original, slow tune to a sound file; it winds down at the end of the loop. On/off button in the
   taskbar, remembered. Browsers allow sound only after a click, so it starts at login. Works on a phone.
   Keep the notes as data, so single notes can be left out later. Tell him how to hear it.
5. **Mail.** Compose to any address, reply, bounce with headers. Addresses you have seen are
   remembered in the To field; there is no staff page.
6. **NPC layer.** One interface over `@hiper2d/ai-agents`: system prompt, history, command, reply
   plus signals. Fake version as a subclass of its `AbstractAgent`. Backup line per command. Player's
   mail saved first, model call repeatable by id. Spending cap per player and per day.
7. **Gordon and Wendy.** They write first and answer replies. Welcome, forms, writing sample.
7a. **First training.** Welcome training on day 1, before set 1: about five slides and three questions,
   level 1, teaches how labeling works. Real staff in the examples, Bett among them. It must not
   point at the wrong count in the dinner picture. Replaying comes in phase 2.
8. **Survey, feedback, Bett.** Survey after the set, then other people's feedback with their
   addresses. Bett's feedback is that she counted five in the dinner picture, again: a reason to write
   to her. In mail she mentions the group photo where she blinked. Bett answers if written to. If nobody writes to her, the day still works.
9. **End of phase.** Play it myself, a stranger plays it, write it up, tell Alex.

Saved histories are tests; `test:live` runs the same files on real models (Alex or Simona).

## Rules that keep later doors open

- Every push to `main` goes live: commit only what a stranger may open. Unfinished things stay unreachable.
- The client is static files and may live on another origin than the server (Capacitor):
  the server address is a setting, login is a token in a header and not a cookie, CORS is set.
- Nothing tied to one host. The server never acts by itself and keeps nothing important in memory.
- A slow or dropped model call is retried by id, so a host's time limit can't lose a mail.
- Phone layout is part of each task, not a task.
- The terminal is a page of the game with its own invented commands. It never runs anything real.
- Picture ids and file names say nothing about the plot. They reach the browser.

## Later, not planned in detail

Days in order, one act per phase. Tasks arrive by the table under "Levels" in `IDEA.md`.

**Phase 2 starts with levels and the draw,** before any second task type is built:
- A set gets a `type` and a `level`. The save gets the draw (A and B) and the levels seen per type.
  This changes the save's shape, so raise `SAVE_VERSION`.
- Several sets in one day. Today `run.set` holds one, and `setDone` names a set by id; states must be able
  to say "today's A set" instead.
- A test that plays every possible draw to the end of the days that exist.
- Then the first drawn task on day 2. The pool needs at least three tasks before the draw means
  anything. Until then it is fixed.

**Training in phase 2:** a set type like the others. A pool of courses, drawn into the save, so going back
keeps them. Replay from a "My training" page; passing repairs some quality score. Limit how much per day, or
it is a free pass.

**Guests, proposed as phase 3:** public site, aptitude test, application carried into the save. All
scripted. Sign-in like Werewolf's is with Alex and Simona. Order and free limit wait for his opinion.

Writing cost: each task type needs sets at four levels. Core tasks first, then the pool one by one.

Firestore, sign-in, real deploy: with Alex and Simona.
