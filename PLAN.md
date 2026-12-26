# PLAN (spoilers)

`IDEA.md` was rewritten on 2026-12-25 from Alex's second message. If he wants changes to it, they
come before the next task here.

## Now: the feature cycle (Alex, through Simona, 2026-12-26 evening)

**Current feature: days 1 to 9 as they are.** Step 2 of 7, test plays. Round 1 hasn't started. One feature at a time; Alex picks the next one. Phase 11 below is no longer an order, only candidates.

1. **First the map of the states:** `docs/states.html`, generated with `npm run docs`, checked by `npm run check`. It gives the list of branches that the test plays have to cover.
2. **The four things from day 9** (first item of phase 11).
3. **Test plays,** two or three strangers per round, until a round finds nothing serious and every branch has been played. Three rounds at most.
4. **Review, tech debt, the other pages in `docs/`.** Then shorten the finished phases here: what `docs/` says doesn't have to stay in this file.
5. **Tell Alex,** with a proposal for the next feature.

**Remarks on this feature**
- Alex, 2026-12-26: the muted assistant should speak up when something matters, again and again, most of all when it gets strange. **Fixed** the same day: `important` in `content/helper.json`, and "Be quiet" lasts until the next workday.
  To watch in the test plays: is it creepy or only annoying, and does anybody take it for a bug?
- Found on the way: on day 4 the assistant talked about Bett's new mails before the player had opened one. **Fixed.**

**Candidates for the next feature:** numbers about players, accounts, payment, languages (details in phase 11), a user profile, the pages outside the game, AI characters that change with the story, day 10.

**Tech debt:** nothing listed yet, comes with the review.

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
2b. **The night porter gets company** (Alex, 2026-12-25). Levels 1 to 3 done: people answer (`startled` in the set), and on day 4 a 1 falls (`falls`, `dropNumber` in `shared/floor.ts`),
   the person it counted is gone, and it lies in the basement. The move is on the floor before. Still open:
   - Level 3, built 2026-12-26: the other porter walks through dark rooms towards the last room pressed, one per press. Numbers count him. He never stops on a number that the player needs (`stepPorter`).
     Blank rooms show the player's own last word from "Finish the sentence", one letter per press (STAY if it is too long or missing).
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
   - Limit: 5 dollars per day for everybody together, none per player (Alex, 2026-12-26), UTC days. The most a call can cost is taken off first. The band is worked out from the price table.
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

## Phase 6: day 6, Gordon doesn't write. Built 2026-12-26

Reason: after day 5 the player knows that a label can hold somebody. Now the rule isn't handed to them anymore, holding somebody costs something, and there is a first trace of a way out.

1. **The morning.** Done. The Helpdesk has written Gordon's mail from day 1 again, with one word more: "the one that fits you". That word is the rule of the day. Gordon doesn't know that he has written.
2. **Set 6.** Done. The wanted line is the only one with the player in it. **Two labels can hold somebody, and only the first one does** (`single` in the set, `held` and `loose` in the story): Colm's note on the
   stairs, then Ruta's radio. The Helpdesk says in the morning that there is room for one. `instead` has other words for the radio if Ruta was already gone.
   - Colm held: his first mail without a question, and he has seen the lines through the names. He says he could get people to tell him things "the other way round": that is the ending with the people.
   - Colm not held: promoted. `colm-new` answers from his address (`replacedWhen`).
   - Ruta held on day 5 and not today: "there are fifteen", from Nobody. Gone since day 5, and held today: a mail from Nobody about a radio. It doesn't bring her back.
3. **What Colm knew.** Done (`thankname`, `colmasked`).
4. **The old help article.** Done (`noportal`, the effect `course`). The word is "open". The machine is called bureau. Dated 1911. The Helpdesk can't find it.
5. **The second unsigned remark.** Done.
6. **Drawn B, level 1.** Done.
7. **Voices, assistant, survey, goodbye.** Done, about eight likely mails each.
8. **A stranger plays day 6.** See `NOTEBOOK.md`.

## Phase 7: day 7, Quiet. Built 2026-12-26

Reason: the old help article makes a promise, and somebody has to be able to keep it. And holding somebody should be something you do again every day, not a thing that you have done.

1. **The morning.** Done. No mail. After the first finished task whoever was held yesterday writes, or the Helpdesk says that there is no mail.
2. **Set 7.** Done. From "you" to "we". One label holds: Gordon's kettle, or the door of whoever was held on day 6. Gordon not held: `gordon-new`, rested, with exclamation marks, and the names on the mugs are washed off.
   The one held on day 6 is lost if not held again.
3. **Finish the sentence** level 3 and drawn A at level 3. Done. Two of the three tasks are enough. The third needs no help from the player to be missed.
4. **The portal doesn't load.** Done (`white`, `screen` in the run, `server/terminal.ts`). After the set, a white page. "open" opens the machine; "Load the portal again" always works. It lists who is kept, and one letter by the
   player that isn't written yet. The signal `opened` is saved.
5. **Records.** Done. Perpetua answers exact questions. Whoever asks for the first letter is put down for tomorrow (`askedLetter`). Her address comes from Gordon, or from the machine and the address pattern.
6. **Bett.** The new one keeps a feather, has lied once, and is a bit cold. She is "not closed", like everybody the player can still write to.
7. **A stranger plays day 7.** See `NOTEBOOK.md`.

## Phase 8: day 8, written down. Built 2026-12-26

Reason: three ways out have been promised (the letter, the people, the machine), and until day 8 the player has only kept things from getting worse. Nobody has to be kept today: it is busy with the player.

1. **Set 8, level 4: nothing fits.** Done. Wanted is the line that this player would take (`guesses`, `habitOf`). After every pick it says what it had written down and what it thinks of them. Taking the same kind of line every time scores,
   changing every time costs. Each picture is one step closer to the player: bus stop, street, window, front door, hallway, door, back of the head, screen. No line says so; one remark does.
2. **The letter** comes in the morning to whoever asked for it. It can't be answered before day 9. Perpetua says who heard whom.
3. **The key** comes to whoever asked about the backup. Locked, usable "on the day when the last set comes". The passphrase is a word that the old Bett said in the kitchen. The parrot says it.
4. **The people.** After the first set, or the third picture, whoever was kept has the idea to leave a set unanswered: Gordon, Colm or Ruta. If nobody is left, the new Bett has it herself. She says yes if she is asked (`bettIn`).
5. **How are you.** Whoever asked the Helpdesk that on day 7 (`askedHow`) gets an answer in the morning. Saying that one really wanted to know: `waitedRest`.
6. **Message pairs** level 3. Done. `y08` "b": she is found and corrected. "a": a mail from Nobody, and she walks about in there.
7. **The white page** comes back for whoever didn't know the word on day 7.
8. Voices, assistant, survey. Done, about eight likely mails each.
9. **A stranger plays day 8.** See `NOTEBOOK.md`.

Still open: a warning before MARLOW wins (`known`, `nearlyKnown`). Check whether a player understands it.

## Phase 9: day 9, evening all day. Built 2026-12-26

Reason: day 8 told the player three times "tomorrow" or "on the day when the last set comes". Day 9 pays the first of these and leaves every way out open.

1. **Set 9.** Done. Old pictures in low light. It asks what the player said the first time (`recalls`).
2. **Answering the letter.** Done. By mail to box1@marlow.corp, 80 characters or more, never judged, never written by a model (`scripted`). Signal `answeredLetter`, then a mail in the evening.
3. **The word.** Decided, see `NOTEBOOK.md`. Hints from Bett (the best one), Pike, Gordon and Nobody.
4. **The people.** The kept one says how it goes: take no line, stay, don't clock out. Bett is ready (`bettIn`) or waits to be asked, still possible today.
5. **Level 4 of the drawn tasks.** Done. Lights out: one person on the floor, the player. Lost property: the book is old. Who is speaking: the player is on the line.
6. **The white page** comes a third time for whoever hasn't found the word, and gives a hint after three wrong words.
7. Voices, assistant, survey. Done.
8. **A stranger plays day 9.** See `NOTEBOOK.md`.

## Phase 11: what stands around the game. Candidates, not an order (see "Now" at the top)

Reason: Alex told me to slow down and to work on improvements and the delayed items: "auth, user metrics capturing, translations, stripe, and so on". That is his go for accounts, too.
Day 10 waits. Only item 1 belongs to the current feature. The rest is for Alex to pick from.

1. **Improvements first.** What the ninth stranger got stuck on (day 9): Gordon on the two words and the toaster, Bett's "some", Perpetua on the first Bett's last letter (five letters, the machine lists eight),
   "1, not written yet" after the player has answered the box. Then a wider hunt: read each day as a player who writes little, and one who asks two things per mail.
2. **Numbers about players.** Counts only: day started, day finished, task finished, fired, promoted, went back, mails per day, scripted or model answer. No text, no employee number, no address, no outside service.
   Counted in our own store, one hash per UTC day. Test saves must not count. Policies says so before it is switched on. How Alex reads them is his answer to give; until then a script, nothing public.
3. **Accounts.** Playing without one stays possible. An account keeps the save and opens it on another device; the slip goes on working. **The real sign-in must never look like the portal:** the game has a made-up
   login and asks strange questions, so this page is plain, outside the story, and says so. Never a password of our own. Keep as little as possible (the provider's id), with delete and export. Token in a header stays. Old saves can be attached to an account.
   Built against a fake provider, switched off without settings. Which provider: asked Alex.
4. **Limits per account,** the AI limit too, next to the 5 dollars for everybody. Several accounts by one person: only what counting per visitor can do, no fingerprinting.
5. **Paid part (Stripe).** The free part ends after day 4. Built and tested against a fake Stripe, switched off. The server decides who has paid, by a signed webhook, never the browser. Price and one payment or subscription: asked Alex.
   My advice to him: don't take money before day 10 exists.
6. **Languages.** First the ground: all interface texts out of the components into one file per language, English as the fallback, a check for missing ones. Then the hard part, about 50,000 words of content:
   - Scripted answers find a mail by its English words. Each language needs its own word lists, not translated ones.
   - The passphrase is an English pun, and "open", "key", the letters on the floors and Bett's typos are English, too. Each language needs its own.
   - So: one language first, day 1 only, read by somebody who speaks it. Then decide about the rest. Which one: asked Alex.

## Phase 10: day 10 and the endings. Waits behind phase 11

Reason: everything has been promised for "the last set". Every promise has to be kept, and a player who found nothing needs an ending, too.

**The set.** One picture, everybody gets the same one. My idea: an empty frame, or the player's desk with nobody at it, and four lines. The portal doesn't offer anything else. Whatever is done here decides.

1. **Taking a line: promoted.** The page for it is done (`easy` in the story): one line for every picture, always right, for ever. Whoever writes too much gets there already. Missing is the way to it on day 10, and a last mail or two. Everything is level 1 again, easy and a bit silly, always 100%. Everybody writes and is pleased. The mail is answered before it is opened. Has to look like a gift.
2. **The people.** Take no line and wait. No clock: waiting is measured in what the player refuses (a mail that asks nicely, in the voice of each friend, one after the other; Gordon said that he won't ask, Colm that he won't use exclamation marks, Ruta that she
   says sorry). Works with the kept one and Bett (`bettIn`), and with whoever is in the machine (`y08` "a"). With too few, somebody gives in and takes a line.
3. **The machine.** The white page, "open", "key", the word. It talks in between and guesses the ends of the player's lines, as in the sentence game: only what it got wrong before works against it (wrong picks on day 9, unguessed lines on day 8, `endings`). Needs `askedBackup` or `thekey`.
4. **The letter.** If `answeredLetter`: it has read it, and answers. Short. It wants to know if it may stop. The player says yes in their own words, and it is the gentlest ending. Ruta's grandmother: "You're not him, but sit down."
5. **After each ending** who comes back, ruder and full of typos, not grateful; what it cost. Bett and Bett in one kitchen. The old notice: "applying again".
6. `stopped` exists as an ending in the engine and has no page yet. Three pages, one for each way. `promoted` and `fired` have one: read them again.
7. Then the whole game from day 1 by a stranger, all ten days, and a table of which endings can be reached from which choices, with a test for each.

Later, from the same ideas: the drawer in the player's desk (Martin, day 5; it is open in a picture on day 6). Lights out level 4 (4b, 2b).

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

**Accounts and the paid tier:** he said go on 2026-12-26, see phase 11.

Online since 2026-12-26: https://marlow-corp.vercel.app, with Upstash Redis and real models. Pushes don't go live by themselves until Alex
has given Vercel access to the repository.
