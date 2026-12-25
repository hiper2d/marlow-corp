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
5. **Mail.** Done 2026-12-25. Write to any address inside the company, reply, sent mail, bounces with headers.
   Known addresses are buttons under "To". Nobody can write to the outside: the domain is fixed.
6. **Characters, scripted.** Done 2026-12-25. `server/answers.ts` picks a handwritten block from `content/answers/`
   by the words in the player's mail. Gordon, Wendy and Bett have day 1. Everybody else is silent, not bounced.
7. **Gordon and Wendy.** Done 2026-12-25. Both write first. Wendy asks for a writing sample (a made-up meal).
7a. **First training.** Done 2026-12-25. Five slides, three questions, Bett as the example.
8. **Survey, feedback, Bett.** Done 2026-12-25. The set counts as finished after the survey.
9. **End of phase.** Done 2026-12-25. A stranger played it, see `NOTEBOOK.md`. The ten pictures of set 1 are drawn as
   clip art (`tools/clipart.mjs`) until Alex decides about real ones.

## Phase 2: day 2, and a reason to come back

Reason: the stranger wanted to return to ask Bett about the picture and to see whether the soup shows up. Done when a
player can clock in on day 2, gets something back that they wrote themselves, and does a second kind of task.

1. **Several sets in a day, types and levels.** See below, "Phase 2 starts with levels and the draw".
2. **The writing sample comes back,** from Wendy, with one sentence added. Three versions: wrote one, refused, ignored it.
3. **Set 2** drawn as clip art, with more to find in the pictures. Text exists (`draft: true`).
4. **Lights out,** level 1: the first drawn task. Solvable without guessing.
5. **Day 2 for Gordon, Wendy and Bett.** They remember day 1: what was asked, what was said.
6. Bett before the set: a first answer for somebody who guessed her address and hasn't seen the pictures.
7. A stranger plays both days.

Day 2 stays unreachable (not in `story.days`) until all of it works.

**Waits for Alex: characters on a real model.** `answer()` in `server/engine.ts` is the only door: a model goes
behind it, the scripted block stays as the backup. Through `@hiper2d/ai-agents`: system prompt, history, command,
reply plus signals. The player's mail is saved first, the call is repeatable by id and stays outside `store.update`.
One function counts the cost and stops at a limit per player and per day. Needs his yes on the model and the limit.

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

**Day 2 opens with the writing sample coming back** (see `NOTEBOOK.md`). Needs a mail that quotes the player: the signals
`sample` and `refused` are already saved, and so is the mail itself (`run.sent`).

**Training in phase 2:** a set type like the others. A pool of courses, drawn into the save, so going back
keeps them. Replay from a "My training" page; passing repairs some quality score. Limit how much per day, or
it is a free pass.

**Guests, proposed as phase 3:** public site, aptitude test, application carried into the save. All
scripted. Sign-in like Werewolf's is with Alex and Simona. Order and free limit wait for his opinion.

Writing cost: each task type needs sets at four levels. Core tasks first, then the pool one by one.

Firestore, sign-in, real deploy: with Alex and Simona.
