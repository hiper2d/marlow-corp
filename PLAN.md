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

Reason: the first stranger wanted to return to ask Bett about the picture and to see whether the soup shows up.

1. **Several sets in a day, types, levels, the draw.** Done 2026-12-25. `sets` in the run, `draw` beside it (going back keeps it),
   levels are worked out from finished sets. `SAVE_VERSION` 3, older saves load. A test plays every possible draw.
2. **The writing sample comes back.** Done 2026-12-25. Whoever ignored Wendy gets their own label of the dinner picture as a sample.
3. **Set 2.** Done 2026-12-25. Rewritten so that the wrong answers make you look, and drawn.
4. **Lights out,** level 1. Done 2026-12-25. `shared/floor.ts` has the rules and a solver, `tools/floors.mjs` makes floors.
5. **Day 2 for Gordon, Wendy, Bett,** and the Helpdesk's first mail. Done 2026-12-25. Answers can depend on what happened, and questions
   the new file has no words for are answered from the older one.
6. **Bett before the set.** Done 2026-12-25.
7. **A stranger plays both days.** See `NOTEBOOK.md`.

## Phase 3: day 3, the pictures come back

Reason: day 2 ends with a promise that something will be corrected. Day 3 has to show that labels do something.

1. **Finish the sentence,** level 1. Done 2026-12-25. The guess is sealed and only leaves the server once the player has typed.
2. **Set 3,** level 2, with the desk and the hallway that came back. Done 2026-12-25. Wrong picks from day 1 change the words.
3. **Bett writes first** (the cardigan), also to somebody who never wrote to her. Done 2026-12-25.
4. **Ruta,** found in the remarks. Done 2026-12-25. She asks the player to pick for her; the answer is saved (`rutaWaits`, `rutaTold`).
   Helping her can replace the second task of the day. The portal doesn't say so.
5. **A second stranger,** impatient, plays all three days. See `NOTEBOOK.md`.

## Phase 4: day 4, Bett is lovely today

Reason: the first real loss, and the promise from day 2 is kept: there are six at the dinner. My proposal for the end of the free part.

1. **Which sounds more like a person?** Level 1. Done 2026-12-25. The last pair is Bett's: the losing message is the mail she sent that morning.
2. **Lights out, level 2.** Done 2026-12-25. Somebody changes rooms while the player works. Checked with 40 orders of play: always solvable.
3. **Set 4,** level 2, with the office photo and the dinner. Done 2026-12-25.
4. **Bett, replaced** (`bett-4`, `replaced` in the story). Done 2026-12-25. She remembers day 1 and can't say what the parrot is called.
5. **Ruta comes back** with what she was told on day 3. Gordon, Wendy, Helpdesk. Done 2026-12-25. The drawn task may stay open that day.
6. **A stranger plays day 4.** Open. After phase 4b, tasks 1 to 4, so that they also meet the assistant.
7. **A second type for the pool.** "Who is speaking?", levels 1 and 2. Done 2026-12-25. Day 2 and day 4 now give either this or Lights out. When slot B
   comes in (day 6), the pool needs a third: Lost property or Seating plan.

## Phase 4b: what Alex asked for after playing (2026-12-25, evening). Comes before day 5

Reason: he played to the end of day 3 and was fired there without having understood why.

0. **Fair notices, clear sentences.** Done 2026-12-25. No notice when 70% of the day's pictures were right, even if the score is still low.
   Finish the sentence says on every page that you score when the guess is wrong.
1. **Training in the menu.** Its own page: the open course, and finished ones to read again. Labeling says that a training is waiting and links there.
2. **Volume** instead of on/off, remembered. iPhones ignore the volume of an audio element, so play it through Web Audio.
2b. **The night porter gets company** (Alex, 2026-12-25: strange characters, words, a number that falls to the ground). Straight after the volume.
   - Now, levels 1 and 2: whoever is startled says a line (data in the set, once each). Level 1 normal: "Do you mind?" Level 2, once: "There were two of you a minute ago."
   - Now, level 2, Fourth floor (f12): a 1 comes loose, falls through the rooms below it and off the floor. The person next to it is gone: `P` becomes `.`, the number is 0,
     `darkRooms` puts their light out by itself, the count of people drops by one. In the Basement (f13) that 1 lies tilted at the bottom, clearly not one of the numbers.
     The move that f12 has now goes to f11, so each floor has one thing. Same check as `moveSomebody`: only if the rest can be solved, never a person already seen.
     Respect reduced motion. The numbers are never wrong. It is the first "gone", a day early.
   - Later, level 3: the other porter, visible, walks through dark rooms towards the last room pressed, one per press. Numbers count him. The solver has to know him.
     Blank rooms show letters, one per press: the player's own last word from "Finish the sentence" (a fallback if it is long, rude or missing).
   - Later, level 4: one person on the floor, the player. He comes one room closer with each press and switches off the light. No scare, no chase. This replaces "one person is always
     next to the room you opened last" from the notebook.
2c. **Replies take a while** (Alex, 2026-12-25: nobody should answer at once, except an autoreply. He asked for ideas; this is my proposal, he may still change it). After the night porter.
   - A reply is due after some finished tasks (a picture, a floor, a call), or after a real minute or two, whichever comes first. The time is only there so that nobody gets stuck when
     the work is done. It never moves the day. Pace per person and day, as data beside `voices`: Bett 1 task, Ruta 1, Wendy 3, Gordon 5. Bounces and autoreplies at once.
   - Clocking out brings in whatever is still on its way: "A mail has just come in", read it or leave. So nothing is pending in a morning, and the old Bett can't answer on day 4.
   - The answer is chosen and its signals are raised when the player sends. Only the delivery waits, so the story never depends on timing (day 2's ticket, Ruta on day 3).
     `wrote()` and `said` have to look at waiting mails as well. A model can be called at the same moment: the wait hides how slow it is.
   - Sent mail shows a state: Delivered, Opened, Answered. New mail is announced where the player is, not only in the inbox. Later the assistant says it.
   - The client asks again when something is due. The server never acts by itself; it needs a clock passed in, like `random`, for the tests. `SAVE_VERSION` 4 with a step in `parseSave`.
   - Read all answers for lines that only work if the reply is immediate.
   - What it is for: **whoever answers at once isn't a person.** Helpdesk always does. From day 4 on Bett does. Nobody says so. Later a mail to somebody who is gone says "Opened",
     and near the end a reply arrives before the mail was sent.
3. **Main menu and the outside pages.** Continue, start new, About, Rules, Policies, Profile. Plain and honest, out of character. "Exit" in the portal
   leads there and keeps the day as it is. Profile without accounts: this employee number, forget it on this device. Policies: a draft that
   says what is really saved; Alex has to read it before it counts.
4. **The assistant.** My way of doing it, told to Alex: it has no shape until picture 2 of day 1 (p07), then it looks like the description the player picked: the
   parrot, the refrigerator in a green hat, two parrots in a refrigerator, or the lamp. Four small drawings and a blank one. The pick is in the save already.
   - Lines are data in `content/`, by event (new mail, new task, training, score up, score down, notice, idle) and by day. Said once each. The server picks.
   - Phone: a small face on the edge of the bottom menu, one bubble above it, a tap closes it. Never over a button. It can be sent away.
   - Days 1 and 2 only help. Day 3: it knows one thing it shouldn't. Day 4: it asks where Bett's typos went, or doesn't notice at all. Decide by writing both.
   - It also explains what Alex asked: how addresses get into the list.
   - In Lights out it can point at a room that must be empty (`solve` in `shared/floor.ts` knows one). Honest on levels 1 and 2, free or 1 point. From level 3 on its tips
     aren't always right. Reason: Alex (2026-12-25) thought he had to guess. He didn't, but the game never showed him the way to know.
5. **Go through day 3's pictures** as somebody who wants to do it right. Two of eight want the odd line, the rest the plain one: is there a way to know?
6. **More music:** two tracks more from `tools/music_box.py`, for the morning and for the evening after the work is done.
6b. **Every game a bit different** (Alex, 2026-12-25: randomness, but keep what the story needs). One draw when somebody is hired, saved beside `draw`, kept when going back to a morning.
   A new application draws again. Needs `SAVE_VERSION` 4: do it together with the model draw of task 7. Old saves keep today's fixed sets.
   - First, cheap: order of the answers (saved picks stay by id), and floors from a file of checked ones made with `tools/floors.mjs`, plus mirroring. f12 and f13 need floors where the fall works.
   - Pictures: story pictures are pinned (set 1: p01, p04, p07, p08, p09). Go through mails, answers, surveys and `from` before calling any other one free. The rest is drawn from a pile.
   - Sentences, pairs, calls: a pile per level, the last one pinned (the chair, Bett's pair). Linked things are drawn together: Terry in the lift (w02) with the elevator (p34), the glove (w06, p35).
   - Then filling the piles is the work for whenever something is blocked. A test plays many draws and looks for a story line about something that wasn't drawn.
7. **A real model behind `answer()`,** with the counter and the limit, switched off. Tested with a fake.
   - **Models: a cheap band, like in Werewolf** (Alex, 2026-12-25). Each character gets a random model from the band when a game starts. The draw is
     saved beside `draw`, so going back to a morning keeps it. If a model leaves the band, draw again quietly.
   - Mine: when somebody is replaced, they get another model from the band. The voice changes for real.
   - The counter uses each model's own price. Every model in the band has to pass the same saved histories, or it stays out.
   - **The band: at most 0.3 cents per turn** (Alex, 2026-12-25). By the table in ai-agents 0.53.0, for 3,000 tokens in and 600 out: mistral-nano, mistral-flash, claude-haiku, gpt-mini,
     qwen-flash, glm-flash, deepseek-flash, minimax, gemini-lite (0.05 to 0.18 cents). deepseek-pro is just over. Work it out from the price table, don't copy prices. Qwen is tagged slow.
   - Limit: 2 cents per player and day, 1 dollar per day in all. He wrote "costs are fine"; I told him I take that as a yes. A model without a key isn't in the draw.
   - Still waits for keys. Build it switched off.

## Phase 5: day 5, somebody is gone

Reason: after "replaced" comes "gone", and the first trace of a way to stop it. Plan it after a stranger has played day 4. Known so far:
- Martin's address answers. A player who guesses it (his surname has to be findable: Gordon's list, or a header) gets a very polite mail.
- Pictures level 3 (they know the player's mails), finish the sentence level 2 (a guess taken from the player's own mails), person level 2.
- Colm writes first and is curious. The no-sharing mail. Perpetua if somebody asks the right thing.
- **A sign that disagreeing protects something.** The second stranger's main question. Something the player refused to say should still be there.
- The inbox is a long flat list by day 3: put a mail and its answers together, or start each day with a line.
- Day 1 sagged between pictures 3 and 7. The dinner is now fourth (2026-12-25). Ask the next stranger if that helped.

**Waits for Alex: characters on a real model.** `answer()` in `server/engine.ts` is the only door: a model goes
behind it, the scripted block stays as the backup. Through `@hiper2d/ai-agents`: system prompt, history, command,
reply plus signals. The player's mail is saved first, the call is repeatable by id and stays outside `store.update`.
One function counts the cost and stops at a limit per player and per day. Model band and limit: 4b, task 7.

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

**Later trainings:** a set type like the others. A pool of courses, drawn into the save, so going back
keeps them. Replay from a "My training" page; passing repairs some quality score. Limit how much per day, or
it is a free pass.

**Guests, proposed as a later phase:** public site, aptitude test, application carried into the save. All
scripted. Sign-in like Werewolf's is with Alex and Simona. Order and free limit wait for his opinion.

Writing cost: each task type needs sets at four levels. Core tasks first, then the pool one by one.

Firestore, sign-in, real deploy: with Alex and Simona.
