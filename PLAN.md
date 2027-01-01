# PLAN (spoilers)

How the game works now is in `docs/`. This file is only about what comes next.

## First: names in mails (Alex, 2027-01-01, 00:44 UTC, high (Alex))

His words: "We can make names of coworkers are detected automatically in emails. And the player gets a notice and a new training. It's ok to mention you name and your subject's name but not other collegues." He likes that Colm says he didn't pass the names on. Never tell him if that's true. Second version only. Told him what I chose (marked M), easy to undo.

Today only the signal `toldColm` leads to it: `TOLD` and `NOTICE` in `server/next.ts`, the mail `everybody`, the training `names`, both the next morning.

**Built 2026-12-31 (late evening, 2027-01-01 UTC).** How it works: `docs/design.md`, "No colleague's name in a mail". Code: `server/names.ts`, `noticeName` in `engine.ts`, `names` in `server/next.ts`. Tests: `test/names.test.ts`, `npm run play:named`, `node test/points.ts`.

- [x] 1. The check. Martin and Perpetua count, too. The player may sign with a name or say "I'm Martin", because somebody may really be called that. A mail that only consists of a name counts
- [x] 2. Quotes: lines with ">", and lines or quotation marks with words that the player really got in a mail or sees in today's pictures
- [x] 3. The notice comes at once (`nameseen`), the training on the next morning, once
- [x] 4. Free the first time. Then 5 points, once a day, and never before the notice is read or a night has passed. "Sent mail" says so in red
- [x] 5. Colm: the player's notice is the one that comes at once. The others hear of it the next morning and talk about it (`notice_out` in `knows/`). The mail `everybody` only comes for "I write with the helpdesk", which is no name
- [x] 6. One line for each in `knows/`: they understand "the one with the parrot", don't ask for names, and have a reason why they say names themselves. No mail of the story forces the player to name somebody: I read all with a question
- [x] 7. Nothing waits for a name, the mail is answered as before. Nev and Colm find an address by "the one with the radio", too (`known`)
- [x] 8. The training says that one's own name and the one of the person written to are fine
- [x] 9. Points, 60 games each: nobody was fired with 0% or 25% wrong labels, also when naming somebody every day. With 40% wrong it is 26 of 60 instead of 13
- [x] Two strangers, days 2 and 3 (2026-12-31, late), fake writer: a gossip on a phone, one on a computer who looks for loopholes. Both found the rule clear, funny and fair, and both walked into Colm's question with three names. The training is "the best part". Nothing serious, so one round is enough
  - [x] The red line stayed on "Sent mail" all day and looked like a new fine with every mail. It goes with the next mail now
  - [x] Both typed "HR" as an address and the mail came back. It works now, like the button
  - [x] Gordon had "six out of eight" in a task that has six pairs. Four out of six now
  - [ ] **For Alex:** once the day's 5 points are paid, one can gossip for free until the evening, and two right labels bring them back. Both noticed. Possible: every mail costs, or the second one of a day costs 10. I wait for what he feels
  - Declined: the training says a first letter is "most of a name", and the program lets it through. The program can't spell, and Nev says so. `C0lm`, `W e n d y` and names backwards get through, too. Whoever does that has earned it
  - Declined: Helpdesk approves a request that nobody made (the joke), the fine has no mail of its own (the red line and the -5 say it)
- [ ] **Nobody has read real mails about it:** five new lines in `npm run test:live:next` (Simona or Alex)

## Newest: what the game is for (Alex through Simona, 2026-12-29, all of it high (Alex))

The whole text is `handoffs/in/2026-12-29-simona-what-the-game-is-for.md`. Where it disagrees with `docs/design_v2.md` or with anything below, it wins. It answers how the player wins, as far as it goes: find the terminal, and the command with the address of the server. What happens after connecting is open, so build only up to there.

- [x] 0. Keep the first version before it changes: `docs/first-version/`, an article with pictures and GIFs (2026-12-29).
- [x] 1. **The menu** (2026-12-29): online with the first version, played by three strangers.
- [x] 2. **The design on paper:** `content/drafts/part-one.md` (2026-12-29). It says what is built and where that differs. What Alex says about it wins. The rule was: every set with its days, lines, logic and what happens if the player does nothing; who can be lost and how they come back; the way to the server day by day, with a second source for every piece. A task that doesn't take or save somebody, show what the AI wants or lead to the server goes.
- [ ] 3. **The pictures:** the dinner of days 1 to 4 and 6, the desk, one office and six badges are in the game (`art/PROMPTS.md`, first chapter). Ruta's scared and replaced photos, four last tables, a kitchen, a hallway and three empty offices came on 2026-12-29 (evening), the office photo (days 1 and 4) and the telephone (days 2 and 5) on 2026-12-30. Missing: scared and replaced photos for Colm, Pike, the building, the trains.
- [x] 4. A short version to Alex: in the report of 2026-12-29. Then build piece by piece.
- [ ] 5. **The first piece he can play: the dinner, all the way.** **Done 2026-12-30** (steps 1 to 6: design checked on both sizes, documented). Alex's feedback is missing, he is going to play it. Built: photos, badges, the line with her name, Ruta's plain mail, Bett's return on the evening of day 6. Tests: `test/next.test.ts`, `npm run play:dinner`. Left:
  - [x] round 1 of strangers, remarks below
  - [x] round 2, in which somebody gets her back (2026-12-29, the skimmer did)
  - [x] rounds 3 and 4 (2026-12-30), days 1 to 6 in parts. No stranger has played all six days of this version in one go, and Choose the image and the last picture only once. After the open remarks of round 4 no more rounds
  - [x] "A family of seven" costs Ruta (2026-12-29): after clocking out on day 6 the portal shows the table once more, with whoever sits at it. Four pictures. Once day 7 exists, she has to be gone that morning, too
  - [x] "Choose the image" on day 5 (2026-12-29), four rounds, in place of Lost property. `server/tasks/image.ts`, `content/next/sets/image01.json`. No stranger has played it yet
  - [x] take out Odile and Abel, Pike comes in (2026-12-30): `pike` in `content/next/`, four badge photos. He was let go seven years ago, the work came anyway, and he writes the three wrong lines. Some of them are simply true, for whoever is in the picture. Colm and Nev lead to him, a remark on day 5 gives a reason to ask. **Nobody has read a real mail of his yet** (seven lines in `test:live:next`)
  - [x] the portal says that somebody moved, each time Bett's name is said (2026-12-30, `stirs` in `server/next.ts`). A remark from round 2
  - [x] review, 2026-12-30: whoever let Wendy put the label with the name right lost Bett by it, and on day 6 Ruta, too. Now the points come back and what was said stays said (`was` in a pick)
  - [x] the living Bett (step 6): built 2026-12-29. **Nobody has read a real mail of hers from the game yet:** `npm run test:live:bett`
  - [x] (2026-12-30, with day 7) fear and friendship still took Ruta and Colm (`fearAt`). On paper they no longer decide that, only labels do. So a player who saves Bett and never writes to Ruta finds Ruta at the table. Change it together with day 7
  - [ ] real models have to write one full game (Simona or Alex: needs keys)
- [x] **The living Ruta (Alex, 2026-12-30, high (Alex)): built the same day.** Prompt `content/next/prompts/ruta2.txt`, her days in `content/next/knows/ruta2.txt`, models in `alive` (`server/next.ts`).
  - Whoever has a life of their own still gets no notes, except for lines with words that the player needs: her question about the bus stop (day 3) always arrives with both answers, and never in a mail that is told to have no question.
  - She is 36 and not 57, because her photo is. Liv is her sister. "We can see your light" waits for day 7 (`content/drafts/ruta-life.md`).
  - Whoever takes over her address knows the mails, not the life (tested).
  - Played in the browser on days 1 to 6 with the fake writer (`node test/next.mjs` writes to both). Alex has been told how to try them.
  - [ ] **Nobody has read a real mail of hers:** `npm run test:live:ruta` (eleven mails, days 2 to 5). Her order of models is a guess, glm-flash first, so that she doesn't sound like Bett.
- [x] **Day 7, the building: done 2026-12-31.** Three rounds with five strangers, design checked on both sizes, reviewed, documented. Everything is written out in `content/drafts/day7.md`. Every branch has been played by strangers: Ruta kept and lost, Colm's light on and off, Pike found, the command typed in. No feedback from Alex yet.
  - [x] the night round (`server/tasks/switch.ts`, `Night.tsx`, `night01.json`), `npm run play:night`
  - [x] the effect `take`, the eight pictures (`set07`), the day itself: mails, two states, a survey and assistant lines of its own (the ones of the first version had slipped in), the building as the last picture
  - [x] **only labels cost somebody now.** Fear is gone for Ruta and Colm. Six mails about slipping are retired, their files stay for older saves (`RETIRED` in `server/next.ts`)
  - [x] Gordon is an automatic reply from day 7 on (`away`)
  - [x] whoever takes over from Colm has a photo, for each of his four faces. Nobody sees it before day 8
  - [x] "Restart in terminal mode", and Pike's command with another number in every game
  - [x] points, 1200 simulated games: whoever saves everybody and makes no other mistake ends day 7 at 70%, without a notice. With 25% wrong answers on top nobody was fired, with 40% 17 of 200
  - [x] strangers, design check, review, 2026-12-31. New by it: the light panel, three untrue lines at the end of the pictures, a terminal that knows the right number
  - [ ] nobody has read a real mail of day 7: eleven new lines in `npm run test:live:next` (82 mails now)
- [ ] **Before day 8 is written:** the kind lines for the radio (day 5), the note and the stairs (day 6) take five points for good each, and since only labels cost somebody, they save nobody anymore. That is 15 of the 30 points missing on day 7. Either they get a consequence one can see, or they cost points that come back. My proposal: the second. Decide after Alex has played.
- [ ] 6. **Living characters,** `handoffs/in/2026-12-29-simona-living-characters.md` and the folder `2026-12-29-bett-trial/`: a life for each, they may invent private things, what they invent is saved, goals instead of messages. After the menu, Bett first: **she is built** (`alive` in `server/next.ts`, rules in `content/next/prompts/alive.txt`). What she invents isn't collected in a list, she simply sees all her mails (60 at most): nothing to extract, nothing to lose. Ruta is built, too (2026-12-30). Next, after Alex has met both: the new Bett with a page of her own. Simona goes on working on the stories. Martin's desk stays Martin's, only the cardigan on it is Bett's, so what saves her is that the cardigan stays hers.

**Where it stops (Alex, 2026-12-29, 14:14 UTC, high (Alex)).** "We don't need the full version yet - we stop at the terminal and the command. Once connected - we'll see what should be there. It will be the second part of the story." So:

- The second version is **part one**. It ends when the player types the command and the connection opens. Nothing is designed behind that: no fight, no letter, no word, no promise in a mail about what waits there.
- Part one needs a last screen that feels like an end and not like a bug. Mine, easy to undo: the machine answers with one line, then a plain page outside the story says that this was part one. The save is kept, so that part two can begin from it.
- Being fired stays as the way to lose. Whether the AI can win in part one ("promoted", the 260) is a question for the design on paper.
- The page with one line per day ends with the day of the connection. How many days that takes comes out of the design, it doesn't have to be nine or ten.
- He wants to be told when he can play. That is step 5, the dinner. The message has to say how he opens it (the second version is behind `MARLOW_NEXT`), so solve that before writing it.

**Tasks and people (Alex, 2026-12-29, 14:04 UTC).** He said "good, let's try" to the anchors, and left the people to me: he wants to play a new version and then decide. His words are in `chat/log.md`.

- His: picture sets are one type among others. Human vs Machine stays, because it opens a dialog with the AI and shows that it reads private chats. The building comes once. "Choose the image" goes with the picture sets, for the choice between right for points and right for the story. Bett and Ruta can get into the pictures and be saved, Colm can fall and can probably be saved, one secret coworker is found by talking. Everybody has a main line, may wander off it, and may go on after being saved.
- Mine, told him, easy to undo:
  - **Choose the image:** one line, four photos. "Nobody is in this office.": three are empty, Bett is behind the glass in the fourth, and that is the accepted one. My reading of his words, he may have meant something else.
  - **Human vs Machine:** it quotes the player's own mails and answers the pick of the round before.
  - **Fewer people:** Wendy, Nev, Gordon, Bett, Ruta, Colm and one secret one. Odile goes. The secret one is Dunstan Pike: he ran the servers, knows the command, and secretly writes the wrong lines (that was Abel, who goes, too). So there is a reason why wrong answers get people out. One hears of him from Nev or Colm.
  - **After being saved:** ruder, not grateful, still writing. Each knows something about where the AI is, but never the only source.
  - **Taken again:** once, late, never by chance: a picture with an empty place and a line with their name. Twice is for good, and somebody says so before.
  - **Colm:** the light with his name can be kept on (costs points), or a train brings him back later.
- To solve on paper: what happens to the replacement when the real one comes back?

**Anchors (Alex, 2026-12-29, high (Alex)).** "Your story details and connections are often too tiny. The core things have to be simpler." The measure is the dinner: an empty chair, a scared coworker, then she sits in it. He never saw that the falling number had to do with the photos. Rules for step 2 and everything after it:

- The story in two sentences: the AI takes coworkers and puts them into the pictures. The answers the company wants keep them there, wrong ones can get them out.
- One big event a day, visible in a picture without counting or comparing.
- The player knows the person first: photo next to the mails, scared before it happens.
- Afterwards somebody says it in plain words, in a mail one can't miss.
- Small details are extras. Whoever misses all of them still understands the story and can still win. No piece of the way to the server may hang on one.
- The design on paper starts with a table, one line per day: what happens, to whom, in which picture. A day that doesn't fit into its line is too complicated.
- Lights out, the single event: a named person falls, not a number. Colm (Alex, 2026-12-29).
- Test plays: after each day the stranger says in one sentence what happened and to whom. One stranger per round only skims (pictures, the four lines, first line of each mail). AI strangers read everything, so their "I got it" counts for little.

Changed by it: Bett can come back. Players see how people feel about them (a face next to the photo). Lights out stays as a single event with a falling coworker. Gordon can't be saved.

**Attitudes on a debug page (Alex, 2026-12-29, 18:54 UTC, high (Alex)): done.** `MARLOW_DEBUG`, on with `npm run dev` and `dev:next`, never online. The taskbar says what the last mail did, a click shows every step with its reason. His reaction is missing. What it showed at once:

- [x] Whoever never writes to Wendy was at "can't stand you" on day 3. In the second version silence goes no lower than "doesn't like you" now (2026-12-29).
- [ ] The fear isn't on the page. Offered to Alex.
- [x] Alex restarted and saw nothing new (19:22 UTC): his saved game was one of the first version. With `dev:next` every new game is now the second version, the login window says so, and the taskbar shows the version.

**Four wishes (Alex, 2026-12-30, 05:29 UTC, high (Alex)): built the same night,** not yet read with real models. He likes the menu, the photos and the attitudes.

- [x] One of four photos per game for Wendy, Nev, Gordon and Colm (`badges.json` takes a list). Bett and Ruta keep one face, it is in the story photos. **Colm in a picture (the building, the rails) needs four versions of it, or he gets one face again.** Decide when that picture is made.
- [x] Colm tries harder for names on day 2, and lets go after the third no. Afterwards he only mentions the gap in the list.
- [x] A real name: Wendy's notice and the training "Talking about colleagues" (`content/next/trainings/names.json`).
- [x] Nev minds every question about requests, on all days (`request` in his `talk`, one step down).
- [ ] Read real mails of both: `npm run test:live:next` has one new line for each.
- [ ] Nobody has played the training or the stubborn Colm yet: round 3 of strangers, one of them refuses and one tells.

### Remarks from strangers

Only what is open or declined. What was fixed is in version control.

**The menu, three strangers.** Fixed: Log in was clickable while empty, no New game in the Start menu, no login after turning on, "Tap to skip" on phones, the taskbar covered the focus, Escape, and a starting slip that was lost with the tab. Declined: the Policies are long (that is the joke). Later: arrow keys in the Start menu, no message after a wrong label on day 1, "Music 6" says nothing, the assistant's empty shape looks like a missing picture, Continue opens the inbox and not the picture.

**The dinner, round 1 (2026-12-29).** Two strangers, fake writer. The careful one got to the start of day 4, the impatient one (phone, always the wanted answer, no mails) to day 6. **Neither named Bett, so her return has only been played by the script.** Both can say what happens to her. The impatient one remembers her on the chair, staring, and saw the line with her name "and still took the points".

- [ ] Boring: training on day 1, the middle of day 2.
- [ ] A picture's description gives away what one should see. AI strangers read it, so tell them not to, or they notice too much.
- Declined: the pickles in Lost property (goes anyway), Nev's wrong answer on day 5 (meant like that).

**The dinner, round 2 (2026-12-29, evening).** Two strangers from day 4 on, fake writer, still with Lost property on day 5.

*The skimmer on a phone finished, wrote two mails, and got Bett back.* Said why: "each time I said her name she could move a bit". Best shock: Bett behind the glass. Remembers the four dinners. Would go on "right away".
- [ ] The score fell from 89 to 51 and "only a notice followed, so I stopped caring". They played without Wendy's new mail. Ask the next ones.
- [ ] The last train that ignores the choice: "unfair, but good unfair". On paper the choice counts. Think again before changing it. One line of text is easy to miss, a picture would help.
- [ ] "You" pictures on day 6 where all four lines say "you" are a guess for somebody who doesn't write.
- Not clear to them, and all right: who Martin is, whether Colm can come back.

*The one who cares about people finished, too, was never bored, and got Bett back.* "Five was the truth from day 1." Both felt relieved and proud at the last picture, and both worry about "Gordon says good night. We asked him."
- [ ] Glove (day 4): left or right can't be seen, and friends didn't know (stand-in answers). Look at it with real ones.
- Declined: "Nev gave me a wrong line for the elevator". Two lines are right there, and it was one of them.
- Good: naming her, the radio and the stairs were understood as saving people. Odile's bus stop, Terry and Martin stayed riddles.

**The dinner, round 3 (2026-12-30).** Two strangers were to play from day 1, but **I gave them the address without `?next`, so they got the first version.** What they say about it is under "Remarks, open". Only a third one played the second version, days 4 to 6. A fourth one then played days 1 to 3 of it. **Giving Colm a name is still untested by strangers.**

*The suspicious one (days 4 to the middle of 6, stopped by the time) would go on "at once".* Best: "It's on", and Bett behind the glass. The sentences about somebody moving were read the way they are meant.
- [ ] Wanted to write to the anonymous one who liked "He ran after it". Good sign. Could be a way into the next days.
- The false Nev felt worst of all. That is what it's for.

*The trusting one (days 1 to 3 and the first picture of day 4, in 9 minutes) would go on "at once", to find out what happened to Bett.* Best: five people looking at the player, and the cardigan mail. Saw at once that the new Bett isn't Bett. "The lines seem to decide what is true, not describe it."
- Declined 2026-12-31: Wendy goes from "likes you" to "isn't sure" on day 3 and nothing says why. Alex wants to guess what moves people.
- [ ] The new Bett offers help with all pictures, and a question about four lines got only "Noted." Maybe the stand-in answers. Look at it.
- [ ] Felt guilty about Bett without knowing why, and suspects "An empty desk" again. Ruta's mail about it comes later on day 4.
- Declined: Helpdesk refuses a request nobody made (that is the joke).

*The impatient one on a phone played the FIRST version, days 1 to 6, and would go on at once ("I want Ruta back").* Best: "Your last label could not be corrected", then "It's on". Stopped caring about the score after the radio, ended on 76%. All of this is about the version that is online:
- [ ] Day 3: "costs you nothing" comes after the wedding, the next odd pick costs 5.
- Declined: Clock out on day 5 lists an optional task as if it had to be done. The second version has no optional tasks.
- Declined: after a set the Labeling button stays on the remarks page. With one set a day there is nothing else to show.
- [ ] Boring: the second round of Lights out on day 4, the slides on day 1, "Who is speaking?" (just alternates 1, 2, 1, 2).
- Test plays: give every stranger a folder of their own. Two shared `$TMPDIR` and one overwrote the other's script.

**The dinner, round 4 (2026-12-30, morning).** Two strangers, days 1 to 3 of the second version from the start, fake writer: an open one who tells everything (stopped in the middle of day 3 by the time), and a private one on a phone who refuses everything (finished). Both would go on at once. **Giving Colm a name and refusing it have both been played now.** The open one gave three names, got the notice and the training, and "understood at once that it was Colm". Best: "An empty desk" ("it counted as fine, and I felt bad"), and five people looking at the player. The new office photo works: closed eyes and the cardigan were connected with the empty desk without help.
- Bored again: the middle of day 1 (bus, fish, desk), third round. "Sounds like a person" is 8 of 8 again.
- Declined: "Three people and a house" is true and costs points. It is what Bett writes about.


**Alex, 2026-12-31, 04:30 UTC.** From playing. His screenshot didn't arrive.
- [ ] **High: mails without a verdict.** In his save of 2026-12-30 (day 2) 6 of 16 have none, among them the clearest: "that picture was weird" to Bett, the compliment and the invitation to Wendy, "The actual sound?" to Ruta, both questions about the request to Nev. Not known why: timeout, declined, or under 0.6. The server's console says it now (`judge: ...`), since 2026-12-31 also when a call is refused or the day's money is gone. Needs a run with real models (Simona or Alex). Then decide: lower `SURE`, more time, or simpler questions
- The assistant as two parrots is meant like that: it is his answer to the refrigerator on day 1

**Alex, 2026-12-31, 13:29 UTC (high (Alex)).** The picture of the red page is here now, the fix covers it.

- **How a mail is judged: he works it out with Simona. Don't change `judge.ts`, `SURE` or the `talk` questions in `moods.json` before that.** His remark, "small talk question is too aggressive", as I read it: too much is put down as small talk and counts for nothing. It says so in the data: a greeting, small talk, a question about people or work and a request for help are all step 0 for everybody but the Helpdesk. For their talk: (1) two questions in place of one, how friendly the mail is and whether it touches what this person cares about; (2) friendly mails add up slowly, the right kind moves at once; (3) mails under `SURE` move nothing today, a clear first and second place could.
- **UI testing. Why nobody saw the red page:** the color came on 2026-12-30 with a change for the second version. The page is only in the first one, and every stranger since then played the second. `play.mjs` had pictures of it, and nobody looked.
  - [x] (2026-12-31) `test/next.mjs` failed now and then: it asked more than 300 times a minute whether a mail is there. It asks less often now

**Day 7, round 1 (2026-12-30, night).** Two strangers, days 6 and 7, fake writer.

The skimmer (phone, first lines of mails, wants the points) finished, took "seven" and lost Ruta, left Colm's light on. Can say in one sentence what happened to whom, on both days. Strongest moment: the last picture of day 6 with Ruta on the chair. "I turned off three lights without thinking, then left this one on." Found the terminal through Gordon's reply and wants to ask Nev and Colm for the number.

- Not changed: "seven" isn't felt as a decision before the evening. That is the point of it, and one can go back to the morning. The window and the cake of day 6 can't be solved alone, the last train goes where it wants. The spare lamps are gone since 2026-12-31.
- [ ] The first three lights have nothing at stake. Fine as a run-up? Look at what the next ones say.

The careful one (desktop, reads everything, writes back) finished on 49%, kept Ruta, left Colm's light on ("his happy mail was worth it") and also the one over the coat, because of the shoes under it. Never bored, the pictures of day 7 were the flattest part. Both branches of the last light: only "on" has been played by strangers, "off" only by the scripts.

- [ ] 49% on the evening of day 7: what happens to a player like this on day 8? There is no notice after the last written day. Measure it when day 8 exists.
- [ ] The page About speaks of nine workdays, which is the first version. Right as long as that one is online (a test holds it), so change it on the day the second one replaces it

**Day 7, round 2 (2026-12-31).** Days 6 and 7, fake writer.

The dutiful one (phone) finished on 100%, took "seven" and lost Ruta, and **switched Colm's light off**. "The form said so. Leave it on was there, so that one is on me. 100% felt like an accusation." Best: Ruta on the chair at clocking out, and Nev who can't find the switch. Would replay day 7 and leave the light on.

The nosy one (desktop) finished on 41%, was kind to everybody, kept Ruta, left Colm's light on ("his happy mail was worth it"), **got Pike's address from Nev and the command from Pike, and typed it in.** "I want to know what answers there." Best: the last train that writes down "that this was your choice". Would go on at once.
- [ ] The train never moves, the picture just changes.
- Declined: the parrot repeats its last line when clicked (wanted like that).

**Round 3 (2026-12-31), day 7 only,** an honest one on a desktop, with the new lines and the light panel. From 95% to 65%, left Colm's light on, would go on: "I want that address." Refused all three untrue lines. "You are sitting in front of it. I won't sign myself away. Best one." Best scare: somebody took the coat. Worked out alone who writes which lines. Tried the terminal, asked Colm and the Helpdesk for the address, and didn't think of asking for whoever writes the lines.
- [ ] D.P. in the terminal is the only trace of Pike for somebody who has never heard of him. Look at it with real answers: does Nev lead there?
- Declined: `portal.exe` leaves without a word (it starts the portal), a fresh reply doesn't hold anybody back at clocking out.

- Declined, from round 2: the small picture after a correction (or the fourth answer isn't in sight), the first mistake on day 7 (it is how one learns the rule), the coat in a hallway that looks like a home (it should).

**What comes next, decided 2026-12-31: an improvement round over days 1 to 7 of the second version.** Three done story parts wait for Alex's reaction (the dinner, the living Bett and Ruta, day 7), so no day 8. No waiting feature that is high (Alex) can go on without real answers or him. The technical ones wait for an answer from him, too. The round, in this order:

1. What Alex says while he plays, always first. Now that is the rest of UI testing (his message of 13:29 UTC). The mails without a verdict wait for him and Simona.
2. The mail limit (round 2 above), because it hits exactly the players this version is for.
3. The dull places that several players named: the middle of day 1, the third picture of day 7.
4. Moods that change without a word (Wendy on day 3), the false Nev on day 5 that looks like a mistake, the guesses on day 6.
5. One stranger plays days 1 to 7 in one go. Done to the morning of day 7 (2026-12-31), see below.
6. `docs/` against the game, `IDEA.md` step 0, the tech debt.

### The improvement round, what was looked at

**The sheet (2026-12-31).** A tester who knows nothing looked at all screens, I fixed what was ugly, a second one looked again.
- [x] The assistant lay on the mail list on a computer: it sits under the menu now (a window lower than 720 keeps the old place). On phones the silenced one stood in a teal hole
- [x] Round buttons in the surveys and scrollbars looked like 2026. The tag on a string had no outline on its slanted side. Grey strips beside photos on phones. No space between a correction and "Set finished"
- Declined: the black square in the progress bar (the label that can't be corrected), the bubble's round corners, the bar that cuts off a button on a phone (the page scrolls free), the white page
- The portal four times in one picture (`night-1-desk`) was the camera, not the game: it can happen when many plays run at once. Take the picture again before looking for a bug

**The version that is online, on a phone (2026-12-31).** An impatient one, days 1 to 3 in ten minutes, 74%. Would go on because of the cardigan mail on day 3, "without that probably not".
- [x] Lights out: the rules pushed the buttons off the screen. They stay at the bottom now
- [x] A correction and the assistant together made the picture tiny. The assistant explained the sentences during the pictures, and repeated "Your score went down" at 100%
- [x] Clock out said "not finished" after 10 of 10: it says "a few questions left". The music panel stayed open on the next page. The envelope had its flap upside down
- Declined: answers move by a line after a correction, the training starts at its first slide after a reload, nothing happens to whoever ignores Wendy on days 1 to 3, the Helpdesk refuses a request nobody made (the joke)
- [ ] Known and waiting: "Show me an empty room" is free, anything counts in Finish the sentence ("asdf"). Both are gone in the second version

**One stranger, days 1 to 7 in one go (2026-12-31).** Likes people more than points, 1280x800, fake writer. Got to the morning of day 7 in twenty minutes (nothing of day 7 played), 60%, 48 mails (11 on the busiest day). Got Bett back, kept Ruta. "Day 1 is the weakest day, from day 3 on I didn't want to stop." Knew what happened to whom on every day. Best: Bett's mail on day 6, and "This label could not be corrected" on the last picture.
- [x] **Bug:** a mail to Ruta said "Not opened yet" from day 3 to day 7. Her own question came together with a hint, and "one" in it counted as a hint to the wrong line, so every answer was thrown away. Filler words don't count anymore. It could have happened with real models, too
- [x] A mail that nobody could write for more than a whole day is given up, so the portal doesn't say "slow today" for days
- [x] Choose the image didn't fit on a low screen, and the picture that matters could be below the edge
- [ ] Complained that nobody helped with pictures: of about ten tries one worked. Mostly the fake judge, but look at it with real ones
- [x] (2026-12-31) Day 2: mailbox and picnic are cut, eight pictures are left. The desk of day 1 stays, day 3 needs it
- [x] (2026-12-31) "Send answers" was below the edge after a correction. It stays at the bottom now
- [x] (2026-12-31) Bett asked about the cardigan after the player had written to her about it. A third version of the mail, `cardiganstill`
- [x] (2026-12-31) Gordon said that one can write remarks. He says now that new people don't get a field for it yet
- Not changed: feelings that move without a reason given. Alex wants to guess, and the fake judge got two of them wrong

**Two strangers, days 1 to 3 (2026-12-31, afternoon),** second version, fake writer: a curious one on a computer who wrote to everybody, an impatient one on a phone. Both finished all three days in under ten minutes and would go on, "for Bett and the door". Day 3 is the best for both, day 2 a little long, day 1 right.
- [x] The photo of the cardigan had no buttons, and Bett writes about the blue one. Both looked for it. The photo has it now (0.07 dollars)
- [x] "Three closed doors" on day 3 felt arbitrary: whoever had been wrong about the doors on day 1 got a strange line in place of the plain one. It says "Three closed doors" first now
- [x] "Two people" saw less than "A wedding" and cost points. It's another line now
- [x] The bar under the survey cut into the frame and hid an answer without a sign. It has an edge now
- "Four doors" costs points: "unfair, there are four. Good unfair, though." Both said that, stays
- [ ] Lost property is two items too long, both say so. Waits for Alex: does it stay at all?
- [ ] An unread mail blocks clocking out on day 1, an unread reply doesn't on day 3. Meant like that (only mails of the story count), but nothing says so
- [ ] On a phone the training is the dullest part, still
- Declined: the buttons under the remarks of day 2 are below the edge (the page scrolls, and nobody has to press them), the rules of Lost property are gone after the first item

**Docs against the game (2026-12-31).** `docs/design.md`, `docs/architecture.md` and the map of the second version against the code. Wrong and corrected: the night round "has no day yet", day 1 "ten pictures" in the map of the second version, tasks on days 2 and 3 there that this version doesn't have, the number of mails in `test:live:next`. `docs/plot.md` fits. New: buttons and pictures without a name for a screen reader fail the browser plays.

**The round is over (2026-12-31).** Looked at: all screens of both versions, the version that is online, days 1 to 7 in one go, days 1 to 3 again, the mail limit, the docs, the debts. What is open needs real answers or Alex.

**What comes next, decided 2026-12-31, afternoon: the technical feature "Clues without pictures and sounds".** Three story parts wait for Alex's reaction (the dinner, the living Bett and Ruta, day 7), so no day 8. Accounts, profile, payment, languages and the pages outside each wait for an answer from him. This one needs nobody, and it checks every description of a picture against the photo, which is where the cardigan went wrong. Steps:
1. [x] Every photo next to its text in `pictures.json`, `alt` in the sets and what people say about it in their mails. Descriptions of all 42 done (2026-12-31): the radio, the soup, the shoes under the coat and the button were wrong or missing. The 37 drawings of the second version done, too (2026-12-31, late): the note on the refrigerator, the writing on the cat's box and the yellow back in the window of day 7 were missing. What the mails and `knows/` say fits, too: the third window from the left, second from the right with her eyes shut, the blue button, the radio on the chair
2. [x] A stranger played days 4 and 5 with the text alone (2026-12-31): finished, never helpless, understood both days. Fixed: the score is announced, a correction is read with the next heading, unread mails say so
   - [x] (2026-12-31, late) The badge only says "Photo of Bett Kowal". It needs what one sees: who the woman at the dinner is hangs on it. And the scared and the replaced photo each need a text of their own
   - [x] The kitchen of day 4 has its kettle in the text. The window of day 5 shows no light, the text is right. The soup on day 5 steams in words, too
   - [x] "Choose the image" ended without a word about the last answer. It says thank you now
   - Not changed: "its dial is lit" gives the radio away. One sees that at once, too
3. [x] A stranger played them with the keyboard alone: nothing out of reach. After every answer the focus is on the next heading now (`npm run play:keys`). Fixed: the last answer behind the bar of the survey, the invisible focus on "New mail from" and on the photos
   - Declined: from the inbox one needs 31 Tabs to get past all mails. The menu comes before the page, so Shift+Tab is short, and every page begins at its heading
   - [x] "New mail from Bett Kowal" opens the mail. If several came, the inbox
4. [x] Review, docs, done (2026-12-31, late)

**What comes next, decided 2026-12-31, late: the technical feature "The assistant improvises".** Four story parts wait for Alex's reaction (the dinner, Bett and Ruta, day 7, names in mails), so no day 8. Accounts, profile, payment, languages and the pages outside wait for an answer from him. The assistant is his own idea, high, and can be built and tested with a fake model. What speaks against it: nobody reads real answers yet, and this is one more thing to read. So first on paper, short, and behind a switch. Steps:
1. [x] On paper: `content/drafts/assistant.md`
2. [x] Built (2027-01-01): `server/remarks.ts`, `api/me/remark`, `test/remarks.test.ts`, `npm run play:remark`. Policies says it, too
3. [x] `npm run test:live:assistant` for Simona or Alex. **Nobody has read a real line yet**
4. [x] Two strangers (day 3 chatty, day 6 and 7 suspicious, phone), design, review, all plays (2026-12-31 to 2027-01-01). Both said that the amount is about right, and that it is funny first and unsettling later. One took it for the one that learns. Remarks:
   - [x] "Your mail is on its way" flashed by and came back with every mail. Now it is over once the answer is there
   - [x] A line stayed through two more mails. It goes with the next one now
   - [x] Clicked much later, it repeated an old line. Now only for three more pictures
   - [x] Called back after "Be quiet", it talked about an old mail. Now about the last thing
   - Declined: silent during the trains, the night round and the message pairs. Those moments speak for themselves, and the model would know nothing about them
   - Declined: "You can go home now!" on top of a frightened mail from Ruta. That is exactly like it
   - For the improvement round: on day 4 "nobody has to worry" misled a careful player twice, five points each ("A pair of gloves", "The cleaners have just arrived"). On the cake of day 6 every line says "you", so one guesses
   - Not tried by a stranger: a line about an opened answer. Only tests have played it
   - An answer about grief or illness in words that the filter doesn't know depends on the prompt alone. Two cases in the live test are for that

**What comes next, decided 2027-01-01: an improvement round.** Five things wait for Alex's reaction (the dinner, Bett and Ruta, day 7, names in mails, the assistant), so no day 8. The technical features left wait for an answer from him: accounts, profile, payment, languages, pages outside. Besides, this file has 70 KB and nobody can find anything in it. The round:
1. [ ] This file: throw out what is done, under 25 KB. What was decided and why goes to `docs/design.md`, the rest is in version control
2. [ ] `docs/` against the game: read `design.md` and `plot.md` line by line
3. [ ] One stranger plays days 1 to 7 of the second version in one go, with a break whenever they like. Until now each one got one to three days. What is forgotten, what comes twice?
4. [ ] Day 4 and the cake (remarks above)
5. [ ] `engine.ts`: what the player sees (`view`, `letter`, `badgeOf`) into a file of its own

**The mail limit (2026-12-31).** Worked out from the prices of the models and the real length of the prompts, with a guess of 700 tokens for each answer: a mail costs about 0.1 cents, to Bett or Ruta after sixty mails 0.25, the judge 0.01 to 0.02. A player who uses all 40 costs about 5 cents a day, so 5 dollars are enough for about 100 of them. Not measured with real models.
- [x] 40 a day in the second version (`rules.mails`), the first keeps 20
- [x] **Found by it:** every morning kept a copy of all mails before it. A player with 20 long mails a day had a save of 574 KB on day 7, sent twice with every click. Now 160 KB, and 297 with 40 a day (`writeSave`, save version 7, older ones are brought up to date)

## The rework (Alex's file is ready, 2026-12-28)

`docs/design_v2.md` is his direction. He pointed me to it on 2026-12-28 ("check the design_v2.md file"). It is his file: don't edit it, and don't commit it before he says so. The same goes for his change in `.gitignore`. My answers and proposals went out the same night (`chat/sent/`, "your-file", "people", "tasks"). Whatever he doesn't object to is built like that.

**Steps**

- [ ] 0. A new one-page `IDEA.md` out of his file. The draft is in `content/drafts/idea2.md`, the short version went to him on 2026-12-28. Into `IDEA.md` after his yes.
- [ ] 1. **Wendy and the Helpdesk guy, days 1 to 3.** Built 2026-12-28, switched off, see "The second version" in `docs/design.md`: the fade, days in what the model knows, every mail judged, favors, two pictures a day that need a hint. Left:
  - [ ] Somebody reads real answers and real verdicts (`npm run test:live:next`). Until then nobody knows if it feels like friendship.
  - [ ] Is it too easy? One kind mail makes "good", and the next one may ask for a favor (not the same one, since 2026-12-28). Four people make four hints a day, and only two pictures need one. Look at it with real answers.
  - [ ] How strongly a mail says it: so far only as an answer of its own ("only polite", no step). A second question if that isn't enough.
  - [x] (done 2026-12-28, she has her own files in `content/next/answers/`) Wendy on days 1 to 3 still has her old scripted notes about not sharing names (`content/answers/wendy-1` to `3`). Read them against her new facts.
  - [ ] Strangers, once a real model answers them. The fake one can't be befriended.
  - [x] The map of the states for the second version: `docs/states-next.html`, 2026-12-28.
- [x] 2. Colleagues. Built 2026-12-28: moods and hints for Bett, Ruta, Colm, Odile and Abel, paranoia, replacement, the notice for everybody. Rules in `docs/design.md`.
- [x] 3. The assistant as a channel. Built for days 3 to 5: Nev on two pictures, something else on one. Later days need more of it.
- [x] 4. Human against machine quotes the real people (day 4). The train is on day 6, one set.
- [ ] 5. Days 4 to 9 with the new people, then the ending. **Days 4, 5 and 6 are built.** Day 7 waits until somebody has read real answers, see "Next" below. A paper draft of days 7 to 10 is in `content/drafts/next-days.md`: on day 8 the friends doubt the player, who has to prove who they are.
- [ ] 6. Video, when we know what the pictures look like.

**Next, chosen 2026-12-28:** nothing new after day 6 before a real model has written some of these mails (`npm run test:live:next`, 71 mails) or Alex has played. Six days stand on friendship, and nobody has felt it yet. Until then:
- [x] The map of the states for the second version. A page of its own, `tools/docs-next.ts`, made from 148 played games. `npm run check` fails when it is out of date or a mail can't be reached.
- [x] Strangers for what doesn't need a model, three rounds, finished 2026-12-28. **Round 1 on 2026-12-28**, two of them, days 4 to 6 with placeholder replies: the impatient one finished, the careful one stopped in the middle of day 6. Trains 4 to 6 were read by nobody carefully. Neither asked the new Bett and got a wrong line. Round 3 didn't either. What they said:
  - Not changed: the last train ignores the choice and costs points (that is the point of it), the 100% cap.
- [x] **Round 2 on 2026-12-28**, a careful one and a suspicious one, days 4 to 6 with placeholder replies (`test/strangers.ts`). Both finished. Best moment for both: Ruta's radio coming back on. Both saw through the false Nev on day 5 because of the exclamation mark ("my proudest moment").
  - [ ] Lost property is dull in the middle, both say so. Waits for Alex's answer whether it stays.
  - Not changed: the window and the cake on day 6 can't be solved alone (that is what friends are for), and nobody explains the spare lamps.
- [x] **Round 3 on 2026-12-28**, an impatient one who hardly writes (phone) and a sociable one who asks for help (desktop), days 4 to 6 with placeholder replies. Both finished, both want to go on at once. Nothing serious. Best moment again Ruta's radio: one lost it for the points, one saved it. Nobody was bored for long.
  - Not changed: a fresh reply doesn't hold anybody back at clocking out. In the trains all squares are blue, because no label is corrected there. "Spare lamps" stays unexplained.
  - Waits for Alex: Lost property, called dull or flat by all four players of rounds 2 and 3.
  - **Played by strangers in days 4 to 6:** radio off and on, Ruta's and Colm's label both ways, fifth train on both tracks, the false Nev followed and caught, the real friends asked for lines. **Only by scripts:** asking the new Bett for a line, Odile and Abel, somebody replaced on day 5 because they were hurt.
- [x] **Review of the second version, 2026-12-29** (step 4 of a feature): engine, favors, brief, writer, store, next, all texts in `content/next/`. Found and fixed:
  - Measured with 400 random games each, nobody written to: whoever labels everything right that can be seen gets no notice at all, even if they guess every hard picture, every pair and all of Lost property. With 2 of 10 ordinary pictures wrong a quarter is fired by day 5, with 3 of 10 more than half. So the hard pictures punish nobody for being alone, only being careless does.
- [x] A friend's hint in the model's own words could describe the wrong line, and that would look like betrayal. Such a mail isn't sent now (`misleads` in `server/writer.ts`). `test:live:next` marks them.
- [ ] Is it too easy? One friend at "very good" solves all pictures of a day, as Alex's file says. What the others are for is saving them. Look at it with real answers.
- [ ] The sign says who the train took, and the picture shows somebody tied there, who looks the same on every train. Do people understand that it was somebody they know?
- [x] All six trains in the drawn style. Alex, 2026-12-28, about the picture with the tied people: "this is better. Do it in this style for the rest of these train images". Cow, workers and pianos redrawn to match. So no photos for the trains; the prompts stay in `art/PROMPTS.md` in case he changes his mind.
- [ ] "Taught" is 3 per mail to somebody replaced (`rules.taught`). Work out 260 again when all days exist.

**The old game stays online until the new one is better.** The new one is behind a setting that is off, and Alex has to be told how to open it (promised). Old saves go on in the old game or start over politely.

**Asked him, open:** how the player wins (proposal: the sane friends each bring one piece); model-written first mails, yes or no; whether he had Lost property, keep or cut; the eight test pictures, made by Simona.

**Rules I proposed**

- Hints are about the picture that is open, the server knows which one. Good: one a day. Very good: no limit. From day 2 on at least two pictures a day that one can hardly solve alone. The game gives the model the right line, the model never guesses it.
- Paranoia 0 to 5, at 5 replaced. Each morning +2 at bad or very bad, +1 neutral, 0 good, -1 very good. Start 0, nobody but Bett before day 5. So neutral is gone on day 6, bad on day 5. Built with one change: any mail that doesn't hurt stops it for that night. A visible warning the day before. Bett starts at 2 and always gets +1: day 4. Two days without a mail: good falls to neutral. Ruta and Colm have to turn up by day 2 (today: day 3 and day 5).
- Colm's leak: a mail from Wendy to everybody with a notice that doesn't count. The counter on the screen must not move.
- The Helpdesk guy: Nev Stobbs. Beer in the server room, the last episode he won't watch, a text adventure for many players that had two: him and Pike. Pike's place in it is the way to the AI.
- (Replaced 2026-12-29, see "Tasks and people" at the top.) The secret coworker writes the three wrong lines: Abel Fenn. The one behind the sane remark: Odile Marsh.
- Finish the sentence, Who is speaking and Lights out go. Video: stop the clip when the sentence is true. Train: was a signal panel without people. Alex, 2026-12-28: it should look like a train and people tied to the rails, more realistic. Redrawn the same day (`client/src/Rails.tsx`). Nobody is seen being hit.

**What his file collides with, to solve while building**

- **Every mail adds 1 to `closeness`,** and 260 ends the game (`rules` in `server/story.ts`). In a game about writing that is a punishment. Built: only mails to somebody replaced count.
- 20 mails a day and 5 dollars a day for everybody were made for less talk. Measure before changing. The 5 dollars are his.
- "Room for one" on days 6 and 7 and the radio decide by label who stays. Now friendship decides. Idea: a label about a person moves their paranoia by one, so labels still have power. Told him 2026-12-28.
- With hints and Wendy's repairs, being fired may stop being a danger. The pictures have to get harder for it.
- Finish the sentence was the training for the fight on day 10 (`endings`). Without it the fight needs something else.
- Wendy: lonely and open to more than friendship. Flirting by mail, nothing sexual, and they can't meet.

**What he said about days 1 to 9** (2026-12-27; ticked off when the rework has dealt with it):

- [ ] Everybody went mad, and it got boring and lonely. He wants normal colleagues to team up with. Wendy and the Helpdesk stay normal to the end, one can befriend them, and they help against the machine.
- [ ] Being close to Wendy or talking to the Helpdesk changed nothing. The Helpdesk should like talk that isn't about work, and hate talk about requests.
- [ ] The assistant is boring. Wendy or the Helpdesk could help through it, or the machine speaks through it and threatens.
- [ ] Finish the sentence has no point: "your mom" always wins on levels 1 and 2. A decision model could check sense and sameness. Who is speaking didn't work. Finding the human message was interesting at first.
- [ ] Real images instead of the drawings. Asked him if he means generated photos. No money without his yes.
- [ ] Very bad and very good fade by one step the next morning. A weak push changes nothing.
- [ ] Moods for everybody, each with their own motivation. Bett gets calmer and types cleaner when she likes the player.
- [ ] People can wait for a mail, are displeased the next day, and may write first. Asked him for a yes to model-written first mails. The history needs days: `brief` in `engine.ts` gives the model the last mails without dates.
- [ ] Gordon doesn't answer. Measured: on days 1 and 2 he answers five small-talk mails, then nothing that day, and the portal says only "Opened". Whether he saw this or something else is open, I asked. His idea: rare answers, one mail the next day.
- [ ] "Show me an empty room" costs nothing. My proposal: one free per floor, then a point each.
- Liked: how Bett changed, Colm asking for names, Ruta as the one who shows it, Gordon's disappearing, the Helpdesk that avoids talking about requests, the anonymous mail (but it leads nowhere).

**Ready for it since 2026-12-27:** the list of pictures (`art/PROMPTS.md`, with a test of eight first), the design for moods, waiting and first mails (`content/drafts/waiting.md`, seven steps that can each go live alone), and the tasks in files of their own (`server/tasks/`).

"Replies only from the AI" stops at what is built: the notes per person would be written for people who are about to change.

**The aptitude test for guests, 2026-12-29: done and in the menu.** Two rounds with four strangers. The second round got the old page by mistake (the dev server doesn't see changed files here), so a fifth one played the final version. All five would go on to the game, "mostly because of the chair and the missing woman".
- [x] "What would you write under the picture?" without a picture. [x] A full stop that the player hadn't typed. [x] The letter counted one change too few. [x] One text for "No" and "I don't remember". [x] The letter was lost on reload. [x] No way to delete the answers. [x] The first three questions were the same on the second visit. [x] A double click answered two questions. [x] A long word ran off the screen, and the field was too wide on a phone. [x] Policies names the answers.
- Declined: a way back to the question before (three minutes, and a form that takes no answer back suits the company). A hint that somebody is missing from the photo (all who came back saw it). A question before deleting (ten answers can be given again).
- Declined, my own idea: the sentence turns up at work. The test promises that nothing leaves the device.
- **All branches played:** first, second and third visit, 5, 6 and 7 people, all three answers to "which sentence", reload in the middle and at the end, deleting.

**What comes next, decided 2026-12-29:** day 7 waits for real answers or for Alex, its message game is ready on paper (`content/drafts/next-days.md`). Accounts, profile, payment and languages each wait for an answer from him, and so do the company's other pages (Policies has to be read by him first). That leaves **"Clues without pictures and sounds"**: play days 1 to 6 of the second version with the keyboard and with the text alone. It's low, but it needs nobody, and what it finds helps the pictures, too.

## The features

"high (Alex)" is his priority and stays. "Feedback" means that he has reacted to the feature itself.

| Feature | What it is for | Kind | Priority | State |
|---|---|---|---|---|
| **The rework** (`docs/design_v2.md`) | People one can befriend, who really help, and who can be saved | story | high (Alex) | **in work** since 2026-12-28, days 1 to 7 can be played, only with `?next` or `dev:next`. Alex has begun to play (2026-12-30) |
| Names in mails | Naming a coworker to another one brings a notice and a training. One has to talk around people | story | high (Alex) | **done** 2026-12-31 (late), no feedback yet. At the top of this file |
| Docs and the map of the states | See what the game does, and notice when something can't be reached | technical | high (Alex) | **done** 2026-12-26, asked for it again 2026-12-26, got a picture of days 1 to 3 (`tools/peek.ts`). No feedback yet |
| People with a mood: Wendy and the Helpdesk | Alex, 2026-12-27: a model judges what the player wrote, and people like the player more or less. Days 1 to 3 | story | high | **done** 2026-12-27 except for reading real answers. Three rounds of strangers. No feedback on the built version yet |
| Replies only from the AI | Answers that fit what the player asked. The scripted ones go | technical | high (Alex) | paused for the rework. More than half done. Step 1 needs somebody to read real answers |
| The assistant improvises | Alex's idea, 2026-12-26: scripted where it matters, a model for the rest | technical | high | **done** 2027-01-01, no feedback yet. Nobody has read real lines (`npm run test:live:assistant`) |
| A longer story with real branches | Alex, 2026-12-26: longer than ten days, many branches. Today every player walks the same nine days | story | high | waiting: part of the rework, step 5 |
| Part two: what happens after connecting | Day 10, the fight, the letter, the endings. Alex, 2026-12-29: comes later, he decides what is there | story | low | waiting for Alex, after he has played part one |
| Numbers about players | Where people stop. Without them every change is a guess | technical | high | **built** 2026-12-27, switched off. Alex turns it on with `MARLOW_NUMBERS=on` after reading the sentence in Policies. Not yet run against the real database |
| Accounts | Keep a game, open it on another device. Limits per player and payment need it | technical | medium | waiting. Asked Alex which sign-in |
| User profile | One place for the account: save, export, delete, settings | technical | medium | waiting for accounts |
| The aptitude test for guests | Something to do before one starts a game, and a reason to start one | technical | medium | **done** 2026-12-29, in the menu. No feedback yet |
| Pages outside the game | A public site for the company, a Policies page that Alex has read | technical | medium | waiting. Policies is a draft |
| Payment | Days 1 to 4 are free, the rest is not | technical | low | waiting for accounts and day 10. Asked Alex about the price |
| Languages | Players who don't read English | technical | low | waiting. Much smaller once no reply is scripted. Asked Alex which one |
| Moods for everybody else, and on days 4 to 9 | The same for Gordon, Bett, Ruta, Colm and the others | story | medium | part of the rework, step 2 |
| Clues without pictures and sounds | Try the game with a screen reader and a keyboard, on every task. Does every photo show what the texts say? | technical | medium | **done** 2026-12-31. No feedback |
| Later trainings | A course that comes back, repairs the score and gets weirder | story | low | waiting |
| Days 1 to 3 | | story | | done. **Feedback** 2026-12-25: fired too fast, rules unclear. Fixed |
| Night porter, levels 2 to 4 | His idea | story | | done, no feedback |
| The assistant | His idea | story | | done. **Feedback** 2026-12-26: has to speak up when it matters. Fixed |
| Day 4 / day 5 / day 6 / day 7 / day 8 / day 9 | | story | | done. **Feedback** 2026-12-27 on all of them: see the top of this file |

**Alex has played all nine days** (2026-12-27). What exists has feedback now, and the rework comes before any new story.

## Now: people with a mood

Alex asked for it on 2026-12-27, about days he has played, so the rule "no new story without feedback" doesn't hold it back. His words are in `chat/log.md`. How it works is in `docs/design.md` under "Moods", and as a picture in `docs/states.html` under "How people feel about the player".

**Step 7 of 7.** Built on 2026-12-26 (late evening):

- The judge (`server/judge.ts`, `deciders.ts`): OpenAI's decision API, and Jev if that fails or isn't sure. Each has three seconds, and both pay from the same 5 dollars (`server/purse.ts`). Below 60% confidence it counts as no answer. **Nobody has seen it work with the real API yet.** `npm run test:live` asks each of the two nineteen questions first.
- Wendy: three requests drawn on day 1, "what would you never say" on day 2, a goodbye on day 3. Names for whoever obeys, one lost notice, more forms for the others.
- The Helpdesk is a person. The request, approved or rejected. Third question: it tells Wendy. On day 3 one wrong label is left alone if it likes the player.
- **Letters** (`letters@marlow.corp`) writes everything that Marlow wrote as the Helpdesk, from day 4 on. The human Helpdesk stays and sends people there. Alex can still say no: it is one name in `content/people.json` and the signatures.

**Alex, 2026-12-27 (second message):** he explained the framework, now in `IDEA.md` under "Feelings". Built the same night: five states, motivations by name, every judged mail one step. How it works is in `docs/design.md`. All five states of both are reached in `tools/walk.ts` by day 3, and the check fails if one isn't anymore. Old saves are converted (version 6).

**Left to do,** and only this:
1. Read what the real judge says, and the real Wendy and Helpdesk in each of their five states (`npm run test:live`, Simona). The two judges may need different limits for "sure".
2. Alex's reaction.

**What was to come next** (decided before his feedback, now paused): "Replies only from the AI", because it is high (Alex) and waits. Seven story features have no feedback from him, so no new story. If no real answers are here by then, begin with step 2 for Wendy and the Helpdesk and keep the scripted texts beside the notes.

**For later, when Alex has played on:** on day 9 Wendy loses the third notice. That should depend on her mood. The Helpdesk knows where the AI server is and how to get to the console: if it likes the player, it just says so. If not, there is a form. The other ways to the console stay.

**Still open from the test plays of the first version** (three rounds, 2026-12-26 and 27; the rest is fixed or declined, see version control):
- Long rows of the same mail when somebody asks again and again.
- On day 3 the plain line is often the shortest, so nobody has to look at the picture. Bett says "three!! you saw it" to a player who said something else about the house.
- The training is dull. For the improvement round.
- Asking the Helpdesk three times was never played by a stranger, only by tests.

## Paused: replies only from the AI

**Decided 2026-12-26:** it is "high (Alex)" and he said that it comes right after the map. Then the assistant, which uses the same parts, and then an improvement round over days 1 to 9, because nobody has played them from start to end.

His order, in short: every reply to a player's mail is written by a model. Mails that characters send first stay mine. The game decides what happens, never the model. If no model answers, the mail stays unanswered, the portal shows it, and it is answered later. Nobody gets stuck. Tests use a fake model that lives in `test/`. Build it so that mood, trust and memory fit in later.

**Done 2026-12-26**

- Live, only a model answers. If one fails, two others are asked. Then the mail is "not opened yet", the inbox says that the mail is slow, and it is tried again after 1, 5, 15 minutes. A scripted answer never fills in.
- Nobody gets stuck: two whole games are played in the tests in which no model ever answers, and the story goes the same way.
- `content/knows/`: what each character knows, by day and by what happened in that game. All voices, all nine days.
- The model answers the player's question first. What the script found is only notes. What moves the story has to come across, in other words. Only words that the player needs are checked (`= he is waiting; ...`, and addresses).
- A mail with the passphrase in it is never sent, even if a model works it out.
- Fake writer for the browser runs: `node test/play.mjs --ai`, and `node test/late.mjs` for the slow mail.

**Next, in this order, after the moods** (step 1 as soon as real answers are here)

1. **Read what real models write.** Simona runs `npm run test:live` (28 mails over all days, `-- --dry` shows them without cost). To look at: do they answer both questions in a mail? Does Ruta ask about the bus stop in a natural way? Does Bett keep the word to herself on day 9? Is the new Bett still nice and empty on day 4 and a bit cold on day 7? How many mails are thrown away, and why?
2. **Short notes in place of finished text** in `content/answers/`, person by person: words, conditions, signal, and one line on what the person wants to get across. The best old texts, about ten per voice, become samples in `content/prompts/`.
3. **The scripted answers go,** and with them `join`, `always`, `default` and "said once". What the model needs instead: a rule for when somebody has had enough for today.
4. **Without a key** the portal says that it isn't open, except in tests. `npm run dev` without keys says so, too.
5. Tests that read scripted texts become tests of notes and facts. `play.mjs` always uses the fake writer.
6. Policies and About once more, then review, docs, done.

Don't do 3 before 1 has happened: until then the scripts are the only answers that somebody has read.

**Open questions to Alex:** Box 1 keeps its fixed receipt (my proposal). Test plays: strangers here can't write to a real model. Either Simona runs those rounds, or they play with the fake one and only judge the rest.

## Remarks, open

For the improvement round over days 1 to 9:

- From a sociable stranger, 2026-12-30, first version, days 1 to 5 ("I never wanted to stop"; best moment the radio that could not be corrected):
  - [x] Ruta introduced herself on day 4 to somebody who had written with her for a day. She has a fourth mail now, online.
  - [x] (2026-12-31) Day 3: labels that aren't plain weren't corrected in p25 and p26. Only the plain line is right now, in both versions.
  - [x] (2026-12-31) Gordon spoke of the cardigan before the picture was open. He waits until the set is done (`?-todo_set03`).
  - [x] (2026-12-31) Bett says "I put four" about the doors, and there was no such line. Now there is one. It is true and costs five points, and on day 3 the picture answers it.
  - Declined: starting a new game makes the browser forget the old employee. It says so and asks first.
  - Dull: pictures 5 to 9 of day 1, Lost property. Couldn't write to whoever signs nothing in the remarks, and wanted to.

- A warning before MARLOW wins (`known`, `nearlyKnown`): does a player understand it?
- The assistant: creepy or only annoying? Does anybody take it for a bug?
- Read each day as a player who writes little, and as one who asks two things per mail.
- Two strangers per round play all nine days, not one day from a prepared save.
- **Branches that strangers have played:** day 5 radio on, day 6 Ruta kept, day 6 Colm not kept, day 7 Gordon kept, message on day 8 hidden. The rest only by the scripted runs (all of them, `tools/walk.ts`).

Fixed 2026-12-26: the four things from day 9 (Gordon on the toaster, Bett's "some", Perpetua's count, the letter in the machine). The Helpdesk keeps its "tomorrow" on day 9, too (noticed while making the map). Box 1 lands among the known addresses. Giving Colm a name and asking why no longer counts as refusing.

## Tech debt

- ai-agents logs mails to the console, silenced in `server/models.ts`. Alex has the spec (channel, 2026-12-26). When a new version is out: update, use `content: false`, remove the workaround, keep the test.
- `engine.ts` has about 470 lines, since the assistant moved to `server/helper.ts` (2026-12-31). Next could be the rest of what the player sees (`view`, `letter`, `badgeOf`).
- The judge of the first version still sees one mail alone. If the change works with real answers in the second, take the `story.edition` out of `earlierMail` in `server/brief.ts`.
- A pressed button is disabled at once in the tasks. Tried with a keyboard on 2026-12-28: nothing has the focus then, but Tab goes on inside the new task, so one can play. What a screen reader says is still untested (feature "Clues without pictures and sounds").
- The map is generated in one long file (`tools/docs.ts`), fine for now.
- Slow mail (`pace`) is built, tested and switched off. When only models answer, it can go.

## Notes for the waiting features

**A longer story with real branches.** Collect here, don't write yet. Now: branches change mails and people (Ruta, Colm, Gordon), never the way through the days. Wanted: days that only some players get, choices that lead to different places. The engine can have several states per day but one order of days; look at that first. Alex's feedback on days 4 to 9 comes before everything.

**Day 10** (notes from the first version, for part two. Don't build from them before Alex has said what is behind the connection). Every promise has to be kept, and a player who found nothing needs an ending, too. Texts are drafted in `content/drafts/day10.md`. Keep the day out of `days` until all of it can be played. The hints for the word need a second chance on that day.

**The set.** One picture, everybody gets the same one. My idea: an empty frame, or the player's desk with nobody at it, and four lines. The portal doesn't offer anything else. Whatever is done here decides.

1. **Taking a line: promoted.** The page for it is done (`easy` in the story): one line for every picture, always right, for ever. Whoever writes too much gets there already. Missing is the way to it on day 10, and a last mail or two. Everything is level 1 again, easy and a bit silly, always 100%. Everybody writes and is pleased. The mail is answered before it is opened. Has to look like a gift.
2. **The people.** Take no line and wait. No clock: waiting is measured in what the player refuses (a mail that asks nicely, in the voice of each friend, one after the other; Gordon said that he won't ask, Colm that he won't use exclamation marks, Ruta that she
   says sorry). Works with the kept one and Bett (`bettIn`), and with whoever is in the machine (`y08` "a"). With too few, somebody gives in and takes a line.
3. **The machine.** The white page, "open", "key", the word. It talks in between and guesses the ends of the player's lines, as in the sentence game: only what it got wrong before works against it (wrong picks on day 9, unguessed lines on day 8, `endings`). Needs `askedBackup` or `thekey`.
4. **The letter.** If `answeredLetter`: it has read it, and answers. Short. It wants to know if it may stop. The player says yes in their own words, and it is the gentlest ending. Ruta's grandmother: "You're not him, but sit down."
5. **After each ending** who comes back, ruder and full of typos, not grateful; what it cost. Bett and Bett in one kitchen. The old notice: "applying again".
6. `stopped` exists as an ending in the engine and has no page yet. Three pages, one for each way. `promoted` and `fired` have one: read them again.
7. Then the whole game from day 1 by a stranger, all ten days, and a table of which endings can be reached from which choices, with a test for each.


**Numbers.** `server/numbers.ts`, read with `npm run numbers -- 7`. Each game counts once for each day begun and finished, each task begun and finished, a mail written that day, and its ending. They come from the view, so they hold no more than the player's screen. Games of Alex and Simona on the live site count, too. Not counted: going back to a morning.

**Accounts.** Playing without one stays possible. The sign-in page must never look like the portal, because the game has a made-up login. Never a password of our own. Keep as little as possible, with delete and export. Built against a fake provider, switched off without settings. Several accounts by one person: only counting per visitor, no fingerprinting.

**Payment.** Built against a fake Stripe, switched off. The server decides who has paid, by a signed webhook. My advice to Alex: don't take money before day 10 exists.

**Languages.** First all interface texts into one file per language. The passphrase is an English pun, and "open", "key", the letters on the floors and Bett's typos are English, too. One language first, day 1 only, read by somebody who speaks it.

**Pages outside.** The aptitude test is done. Left: About the company, with the staff photo and always exactly one open position. In character, so it must not be mixed up with the plain pages (About, Rules, Policies).

## Rules that keep later doors open

- Every push to `main` goes live: commit only what a stranger may open. Unfinished things stay unreachable.
- The client is static files and may live on another origin than the server (Capacitor):
  the server address is a setting, login is a token in a header and not a cookie, CORS is set.
- Nothing tied to one host. The server never acts by itself and keeps nothing important in memory.
- A slow or dropped model call is retried by id, so a host's time limit can't lose a mail.
- Phone layout is part of each task, not a task.
- The terminal is a page of the game with its own invented commands. It never runs anything real.
- Picture ids and file names say nothing about the plot. They reach the browser.

