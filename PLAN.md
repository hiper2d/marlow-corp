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
6. **A stranger plays day 4.** Done 2026-12-25, all but the clocking out. See `NOTEBOOK.md`.
7. **A second type for the pool.** "Who is speaking?", levels 1 and 2. Done 2026-12-25. Day 2 and day 4 now give either this or Lights out. When slot B
   comes in (day 6), the pool needs a third: Lost property or Seating plan.

## Phase 4b: what Alex asked for after playing (2026-12-25, evening). Comes before day 5

Reason: he played to the end of day 3 and was fired there without having understood why.

0. **Fair notices, clear sentences.** Done 2026-12-25. No notice when 70% of the day's pictures were right, even if the score is still low.
   Finish the sentence says on every page that you score when the guess is wrong.
1. **Training in the menu.** Done 2026-12-25. Finished courses can be read again. Which ones are finished comes from the story (`train` in the morning states).
2. **Volume.** Done 2026-12-25, through Web Audio because iPhones ignore an audio element's volume. Never heard on a real iPhone.
2b. **The night porter gets company** (Alex, 2026-12-25). Levels 1 and 2 done the same day: people answer (`startled` in the set), and on day 4 a 1 falls (`falls`, `dropNumber` in `shared/floor.ts`),
   the person it counted is gone, and it lies in the basement. The move is on the floor before. Still open:
   - Later, level 3: the other porter, visible, walks through dark rooms towards the last room pressed, one per press. Numbers count him. The solver has to know him.
     Blank rooms show letters, one per press: the player's own last word from "Finish the sentence" (a fallback if it is long, rude or missing).
   - Later, level 4: one person on the floor, the player. He comes one room closer with each press and switches off the light. No scare, no chase. This replaces "one person is always
     next to the room you opened last" from the notebook.
2c. **Replies take a while: built, then switched off** (Alex, 2026-12-25: a real model brings its own delay, decide after task 7). `pace` in the story is empty, `SLOW_MAIL` beside it has the numbers
   and is still tested. Everybody answers at once until then, so the clue below doesn't work yet. How it works when on: `pace` in the story, `waiting` and `steps` in the run. The answer is chosen when the player writes, only the delivery waits. Clocking out
   brings in whatever is on its way. Without work an answer needs 20 seconds times (pace + 1). Sent mail says Delivered, Opened, Answered. **Whoever answers at once isn't a person:**
   Helpdesk always, Bett from day 4 on. Later: a mail to somebody who is gone says "Opened", and near the end a reply arrives before the mail was sent.
3. **Main menu and the outside pages.** Done 2026-12-25 (`Outside.tsx`). **Policies is a draft: Alex has to read it.** It says that no AI gets the player's text; change it before task 7 is switched on.
4. **The assistant.** Done 2026-12-25 (`content/helper.json`, `moments` in the engine, `Helper.tsx`). It looks like the pick for p07. Friendly on days 1 and 2, on day 3 it knows how many mails the player
   wrote, on day 4 it asks about Bett. It finds an empty room in Lights out, honest and free on levels 1 and 2. From level 3 on its tips aren't always right. Days 5 and later need lines.
5. **Day 3's pictures.** Done 2026-12-25. The plain description always counts there now; the desk was the one where it didn't. On day 4 the line that knows too much is wanted: that is the step up.
6. **More music.** Done 2026-12-25. `morning`, the old one, `evening`. A tune is never cut off, the next one starts when it has wound down.
6b. **Every game a bit different** (Alex, 2026-12-25). `seed` in the run. Done: order of the answers, 20 versions of every floor (`more` in the sets, and mirroring). Still open:
   - Pictures: story pictures are pinned (set 1: p01, p04, p07, p08, p09). Go through mails, answers, surveys and `from` before calling any other one free. The rest is drawn from a pile.
   - Sentences and pairs: done, `more` in the set is the pile, `pinned` ones always come (the chair, Bett's pair, Terry for p34, the glove for p35). Calls too: the pizza man always comes.
   - Then filling the piles is the work for whenever something is blocked. A test plays many draws and looks for a story line about something that wasn't drawn.
6c. **Day 3 again.** Done 2026-12-26. Every picture set from day 3 on has a rule of the day. Gordon says it, the assistant repeats it after the first mistake, and the portal shows what a
   wrong label was changed to (`corrects`). Day 3: the plain one. Day 4: nobody has to worry. Harder first pictures on day 1 and first pairs on day 4, too.
7. **A real model, switched off.** Done 2026-12-26. `server/writer.ts` (the only door: counts the money, checks the mail), `server/models.ts` (the package), `server/ai.ts` (the switch), `content/prompts/`.
   - The script still decides what happens. Its block is what the model has to get across; a block with a signal has to be in the mail word for word. So no signals from the model, simpler than planned.
   - The player's mail is saved at once, then the client asks for the answer (`api/me/answer`). If anything fails, the scripted answer comes, after 45 seconds at the latest.
   - Limits: 2 cents per player and day, 1 dollar per day in all, UTC days. The most a call can cost is taken off first. The band is worked out from the price table.
   - Each voice draws a model, kept outside the day like the draw. Whoever replaces somebody gets another one.
   - **To switch it on (Alex):** `MARLOW_AI=on` and at least one key (`ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `MISTRAL_API_KEY`, ...). The Policies page changes by itself.
   - Before that: he or Simona runs `npm run test:live` and we read what the models write. **No real model has ever answered yet.** Models that fall out of character leave the band.
   - Then ask him about the delay again (2c), with measured times.

## Phase 5: day 5, somebody is gone. Built 2026-12-26

Reason: two strangers wanted a sign that disagreeing does something.

1. **One label that can't be corrected.** Done. Ruta sleeps with the radio on. Whoever says that the radio in the picture plays loses five points, the portal says "could not be corrected", and she writes in
   the evening. Whoever says it's quiet gets the points. Her address bounces, her old mails are from "Nobody", and Wendy has never heard of her. `gone` and `picked` in the story, `stays` in the set.
2. **The player's own words** in pictures, sentences and pairs (level 3 and 2). Done. `{end:}`, `{mails}`, `{mine}`.
3. **Colm** writes first and wants names. Done. `toldColm` (gave him Ruta) and `shutColm` (told him nothing) are saved and do nothing yet.
4. Voices of day 5 for all six. Done, checked with about five likely mails each.
5. **A stranger plays day 5.** Done 2026-12-26, see `NOTEBOOK.md`. Since then the five points for a held label are never won back (`best` in the engine).

## Phase 6: day 6, Gordon doesn't write. Next

Reason: after day 5 the player knows that a label can hold somebody. Now the rule isn't handed to them anymore, holding somebody costs something, and there is a first trace of a way out.

1. **The morning.** For the first time there is no mail from Gordon. The Helpdesk has "written it for him, so that he can rest": his mail from day 1, with one sentence changed. Gordon himself answers if asked, short,
   and doesn't know that he has already written today. Nobody says the rule of the day.
2. **Pictures, level 3, `set06`.** The rule has to be found through the correction box: every line that is wanted has the player in it ("You took this one."). Eight pictures, two of them returning.
   - **Two labels can't be corrected this time, but only one of them holds.** A stair with Colm's notes on it (unread or read), and Ruta's flat or, if she is gone, her empty stairs (fourteen steps, somebody on
     them or not). Whoever holds the first one with a true line finds the second one corrected as usual. The portal says so in its calm voice: "Only one at a time, please."
   - Notes unread: Colm's report never arrives, he gets no answer from upstairs, and he writes his first mail without a question in it. Notes read: he is promoted, and his address answers like Martin's.
   - Ruta held on day 5 and not on day 6: she's gone after all. Ruta gone on day 5: whoever puts somebody on the stairs gets one mail from "Nobody".
3. **What Colm knew.** `toldColm`: Wendy thanks the player for the name. `shutColm`: he has asked Bett, and she has told him everything the player ever wrote to the real one.
4. **The old help article.** In Training there is suddenly a finished course that nobody gave out, "When the portal does not load", from before the portal. Slides only: a black screen, a word to type, a machine called
   `bureau`, which is the second host in the bounce headers. No comment from anybody. The assistant doesn't see it ("There's nothing new in Training! I checked."). First piece of the machine. Works on phones.
5. **The second unsigned remark.** It wrote on day 5 that the portal wouldn't let them change a label. Now: "if the page goes white dont ring them. its in with the trainings, right at the bottom. mind the date". It types like the real Bett.
6. **Drawn B, level 1.** The pool has three types (Lost property since 2026-12-26). A plain, pleasant task between two bad things. Slot B must also work for the test that plays every draw.
7. Voices of day 6, lines for the assistant, the goodbye, a survey. Then likely mails, then a stranger.

Later, from the same ideas: drawn A at level 3 with the other porter (4b, 2b). Lost property level 3, where the things are the player's. The drawer in the player's desk, which Martin mentions on day 5 (`martin-5`,
his whole name comes from Gordon). "Finish the sentence" level 3 has to mind nonsense: "a whale" beats every guess, and that would win the fight at the end too cheaply.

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
