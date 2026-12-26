# Designer's notebook (spoilers)

## Decisions
- Rejected first idea: the AI is trapped and begs the labeler for help. Everyone made that one.
  Here a person begs, and it looks like the AI's trick.
- LLM characters drift into sounding like a chatbot. In this game that is a clue, not a flaw.
  So the real Bett has to resist it hard: her prompt needs sample mails, not adjectives.
- Replacement = same history, swapped system prompt, plus the traits the player picked.
- Alex, 2026-12-25: psychologically disturbing, slow burn, evil mystery, mystical. No gore,
  no physical hurt, nothing sexual. No windows, no clock.
- HR's writing sample must not ask for anything personal. "Describe a meal you remember."
  Say it is used inside the game.
- Login: the portal hands out the employee number and password. Never ask for a real one.
- Alex's second message, 2026-12-25: pictures with four descriptions are the main task, several task
  types, no staff page, people are discovered, player can be fired, AI can win, several ways to stop it.
- Mine on top: MARLOW believes what you pick. Quality score against how well it knows you: a good
  employee loses, a rebel is fired. Lies told in tasks are the weapon in the terminal fight.
- Pictures stay ordinary, the words go wrong. Cheaper, and scarier than a scary picture.
- Two ways to lose someone: gone (bounce, no-sharing mail) and replaced (same address, nicer).
- Alex, 2026-12-25: every day is a checkpoint. Mine: you can go back to any earlier morning, not only
  the last one. Both numbers build up over days, so "this morning" can already be too late. Going
  back restores the whole save and drops the days after it.
- MARLOW takes labels literally, and what nobody mentions stops existing. "Three closed doors" on day 1,
  so on day 3 the fourth door is a wall. "Everyone is ready except one": on day 4 that one is gone.
- The one wrong thing on day 1: "a family of six" where there are five. Whoever holds the camera is
  the sixth, if you want to feel better.
- The yellow cardigan: Bett blinks in the office photo, disappears from it, and sits at the family
  dinner with her back to us. No text ever mentions it. Same day she turns nice.
- Returning pictures get one edit each. What the player picked changes the words, not the picture.
- Set 1 jokes are bait: "a television watching an old man" is the last joke of day 1 and reads as one.

- Firing happens overnight. You clock out as usual, clock in, and the number isn't recognized. Two
  notices always come first. Quality: right +2, wrong -5, a night below 70 is a notice. Untested guesses.
- No mail may comment on the picture with the wrong count. I had Gordon say "if one seemed off, that's
  normal" and cut it: it told the player where to look. Bett is the one who brings it up.

## Phase 1, played by a stranger (2026-12-25, a subagent, about 5 minutes, before the fixes)
- Worked: guessed that labels become the truth, and that the chair is kept for the player. Remembered Bett first ("then I
  was in one"), Wendy's chair second, and "nobody at this address" for their own number third. Would come back for Bett.
- **When a line makes the player ask something, write the answer to that question first.**
- Two questions in one mail got one answer, five times. Now both are answered. The limit of 15 mails came without warning.
- Not done: only two of the ten pictures have anything in them to find. Set 2 needs more to look at and less to laugh at.
- Second stranger, impatient and rude, on a phone, after those fixes and with the drawings: counted five people and six
  plates without help and asked Gordon who is missing. Wants to come back. First questions get great answers, **the second
  follow-up still got filler** ("are they dead?", "what is the other picture?"). Those have answers now, untested by a player.
- Scripts can't win that race: each good line makes two new questions. That is the case for a real model, with these lines
  as its samples. Until then: at most one open hook per character and day, with two follow-ups written.
- Guessed Bett's address from the training slide, before the set. Good, but she talks about a picture nobody has seen yet.
- Bett says she remembers the office photo being taken, "its the other one I dont", and that she knows what she looks like
  from the back. That is the dinner on day 4. Keep that promise.

## Phases 2 and 3 (2026-12-25)
- Set 2 works the other way round from set 1: the wrong answers make you look. "The footprints of whoever built it" sends you to the snow, and
  there are none. Better than any line about it. **A wrong answer is the cheapest pointer there is.**
- The house picture turns the dinner around. There the company saw one too many, here it refuses to see one.
- The best line of day 2 is the player's own label coming back as "your writing sample". No writing needed, just their pick.
- Gordon's mail that breaks off in the middle of a sentence, and is still signed. Keep that for him, once.
- Bett and the cardigan: she isn't scared in a scary way, she put it back on because the empty one bothered her.
- Martin is the lad before the player. He couldn't spell, and then one day he could. That is what "replaced" looks like, told on day 2, shown on day 4.
- Talking to every character with ten likely mails (`talk.mjs`, thrown away) found more in a minute than tests do. Worse than any missing
  answer: "hello" in a question got a greeting back.
- What a person says today beats what the same person said yesterday on the same subject. Without that Bett answered herself.
- **First stranger, two days, 14 mails** (a subagent; it could only see the screenshots as gray text art, so nothing it said about pictures
  counts). Remembered: their own meal with the chair in it, then Bett's "I have ONE chair"; "dont write to him. somebody will answer"; "corrected so that you
  are both right". Would come back for Bett and the mails, **not for the pictures**. Bored in day 1 from picture 3 to 7. Lights out: fair, good length.
  Worst miss: asked Bett for the man's name on day 1 and got a stock line. Fixed. The day ended flat, so the portal now says something different each evening.
  Wants to write to Martin. Somebody will answer. That is a scene, and it's free.
- **Second stranger,** rude and impatient, three days: day 3 is the best one. Remembered Gordon's "very smooth wall", the cardigan, and the sample made from their own pick. Skips
  the slides of the training. Three floors of Lights out are one too many when nothing strange happens. The inbox is a long flat list by day 3.
  **"Give me a sign that my choices matter."** Didn't know if a wrong answer was a punishment or a mistake. The bus stop on day 4 is a first answer; day 5 needs
  a bigger one. It also ended the chair sentence with "me", and the guess was "you".
- Day 4 found by reading, not by tests: the nice Bett fell back on the real Bett's typos. `replaced` in the story now cuts the old voice off.
- With four days there, always picking the first answer gets you fired after day 3. Reachable for the first time.
- **Alex plays (2026-12-25), three days, the first human.** Day 1: 8 of 10 wrong, probably on purpose, for the jokes. Day 2: 8 of 10 right, and still the second
  notice, because the score was 69 and the line is 70. "I tried to do everything right." Day 3: 3 of 8, fired. He read the sentence game backwards and tried to
  hit the guess ("morning", "cup"). The rule stood on the first page only. **A rule that turns the usual one around has to stand on every page.**
- He took the wrong answers on day 3 that sound like the game talking. A player who looks for the story picks those, and pays for it. That is the squeeze, but on day 3 it is too early to pay that much.
- Mail replies make little sense to him. Two of his seven mails got an answer to another question. Real model soon.
- Lights out felt like guessing to him. I replayed the newest save, probably his: at every press there was a room that had to be empty, 5 people startled
  over three floors anyway. **Solvable isn't enough, the player has to believe it.** Level 1 now promises "You never have to guess", and startling costs 1, not 3.
  That promise is worth breaking: level 2 leaves it out, and on level 4 it comes back and isn't true.
- Same model for everybody would make all voices cousins. A random band helps, and a replaced person on another model is the replacement done for real.
- **Night porter, after Alex's push (2026-12-25).** His falling number is better than my moving person: you see it go. The trick is what it means: the number was right, so somebody had to stop being there.
  **Horror that keeps the rules of the puzzle beats horror that breaks them.** The other porter counts as a person, so he is a sum before he is a scare.
- He plays a game more than once and noticed that everything is the same. The second game has to be a new shift, not a memory test.
- **The falling number, built (2026-12-25).** The best part wasn't planned: when the 1 is gone the room is a zero, so half the floor goes dark by itself, one wave. The person's light is somewhere in it and you can't say which.
- The assistant is whatever the player called the parrot. "I'm good at empty rooms" is the first line of it that isn't cute. It should go on being right for a long time.
- Its bubble covered an answer on phones when the lines were long. Only a test that played faster than before found it. On a phone it has a row of its own now.
- **Third stranger (2026-12-25), all four days** on a phone, 14 mails, stopped just before the end of day 4. Theory: "labels don't describe reality, they correct it", and the sixth at the dinner is Bett. That is all of it, by day 4. Good.
  Remembered: the chair in the sample, "so that you are both right", the button, "It is only a cardigan". Kept the assistant, then distrusted it. "Don't pick it up" landed. Being stopped at clock-out by a mail: "lovely".
  - **Day 3's pictures are the problem, for the second player in a row.** Five wrong in a row, "just felt random". No sign why. On day 2 a remark by Bett made an unfair one feel deliberate; day 3 needs the same: somebody says how it wants to be answered.
  - Day 1: the first half too easy. The first four message pairs too obvious.
  - My answers failed where the mail had two or three questions. The one that mattered most ("somebody writes as Bett, don't trust it") got a stock line. Real players will write that sentence. A model fixes this, a list never will.
  - Its script played the lights, so it missed the fall. Nobody has yet seen that moment who didn't know about it.

## Day 5 and the correction box (2026-12-26)
- **Teaching the player and scaring them turned out to be the same box.** "Your last label has been corrected. It now says: A swimming pool, closed for the winter." It explains the rule better than any mail,
  and it is what the company does. Two days later the same box says that it could not. Nothing new had to be invented for the best moment of day 5.
- A rule of the day makes disagreeing a decision. Without a known rule, a wrong answer is only an accident.
- "Nobody" as a sender in the old mails is colder than a mail that says she's gone. The list does it, not the text.
- The player's own mail as one of two messages: they have to pick it to prove that they are a person. Later, on level 4, it loses.
- Don't explain why the radio label holds. The Helpdesk says two people were holding it. That is the rule for the ending with the people (everybody leaves the same set unanswered), planted here.
- The library for the models printed the players' mails to the server log by a second way that its settings don't reach. There is a test for it now. Check again after every update of the package.

- **Fourth stranger (2026-12-26), days 1 to 4,** careful, no wrong answer at all, 13 mails. (Couldn't see the pictures properly either: screenshots have to be in the project folder.) Theory complete by day 4: "I'm next".
  The rule of the day works; they quoted Gordon's sentence. On day 3 the shortest line always won, so three short lines are false now. Day 4 was the best day "because I had to reason".
  Never saw the correction box, so whether that box teaches anybody is still untested. A perfect player's score never moves from 100: doing well feels like nothing. Open.
  Asked for "one real choice, such as refusing a label at a cost that matters", without knowing that day 5 is that.
  Nonsense in "Finish the sentence" scores and gets praised. On day 5 the guesses are better, but "a whale" still always wins. Level 3 has to mind.

- **Fifth stranger (2026-12-26), day 5 only,** started from a prepared save and read the inbox first. Could see the pictures. Understood the radio before the pick, because of Ruta's mail that morning. "Best moment of the day."
  After it they feared for whoever belonged to the next picture (the table for one) and gave up points for nobody. That fear is worth more than the radio. Day 6 can use it.
  The score was back at 100 in the evening, so the price was gone. **A sacrifice that heals by itself isn't one.** Now the best possible score stays five lower, and Gordon's is 85.
  "The soup was too the wrong shoe" looks broken to a careful player: endings carried over from day 3 are nonsense if the player played nonsense. Pairs still too easy, "the warm, tidy one is always the machine".
  A save prepared by a script makes a good test of one single day: four minutes instead of twelve.

## Task ideas
"Who is speaking" and "Lost property" are in (Alex, 2026-12-25). Details worth keeping:
- Who is speaking: early, a man ordering a pizza, badly. Later some lines fit neither speaker, and the two
  never react to them. Then one does. Marking a stray line as one of the two makes it theirs:
  MARLOW believes it, and they talk like that afterwards. The recording is "not available to labelers".

Small games, offered to Alex 2026-12-25. He asked for simple JS games, the choice is open:
- **Lights out** (my favorite). Minesweeper as a night porter: an office floor from above. Switch off the light in
  every empty room, never on someone still working. A dark room shows how many rooms next to it have somebody in
  them. L1 fair logic. L2 a number changes after you've seen it: somebody moved. L3 and L4: the other
  porter, see `PLAN.md` 4b, task 2b.
- **Seating plan.** Put people at desks by rules ("Mr. Oar can't sit by the window"). L2 a rule about
  someone not on the list. L3 a rule about you. L4 one desk too many, and it may not stay empty.
  Made-up names early, or it becomes the staff page we don't have.
- **Pairs.** Memory with our own pictures. L2 two halves of a pair differ slightly. L3 a card is different when you
  turn it again. L4 one card has no pair and asks to be matched anyway. Needs the real pictures first.
Why games at all: everything else is reading. A player needs one thing to do with their hands.
At L1 and L2 a game must be solvable without guessing, or people blame the game and not MARLOW.

## Training, guests, music (2026-12-25)
- Training repairs the score. Without it a rebel is simply fired; with it, disagreeing has a price instead of an
  end. Its quiz also shows what the company calls right this week, which is a clue.
- Later courses: "Recognizing a colleague". "What to do if you are contacted by someone who no longer works here".
  "Your work area": the photo of a good work area is a room you described in a mail.
- L4: the certificate was issued before you took the course. Nobody has to say anything.
- A guest should leave with one question, not a scare: when did I apply before?
- Music: a note missing for each lost person. Someone may notice on day 6 that the tune has a hole in it.
  That needs single notes played by code, not one finished track. Suno can't do it.

## Open
- Can a player tell "it's getting weird" from "it's broken"? In a game more than in a text. The portal should
  confirm the wrong thing in its own calm voice ("Rooms occupied: 3. Rooms occupied: 4.").
- Too much of a pattern: every task 1, 2, 3, 4. One of them should stay normal to the end, and that should bother you.
- Are the pictures all from staff homes? The parrot and the group photo are Bett's. If yes, who does
  the fish belong to? Gordon, I think. Would be found out in the second week, not said.
- Does MARLOW remember a day the player undid? One line from it, once, would be enough. Tempting.
- The meal comes back again as a picture later, with the chair in it.
- Scripted lines are said once each. A player who asks the same thing twice gets a stock line. With a model this goes away.
- Quality score is visible, the other number isn't. How does a player ever suspect it exists?
- Being fired must feel earned, never like a parser misread a mail. Warnings come first, always.
- The passphrase has to be guessable from Bett's hints, also for a player whose Bett is replaced.
- Fight on a phone: typing commands is slow. Tappable suggestions, which MARLOW gets to supply?
- Does Gordon know? He should be sadder than he is guilty.
- What does a player do who never writes to anyone? Monday has to work for them too.
- If the cap runs out mid-day, backup lines must not read like a replaced person.

- The score in the status bar moves right after a pick, so it tells you at once if you were wrong. Good on
  day 1. When nothing fits, it turns into MARLOW's opinion of you, live. Keep it, I think.
- Clip art (`tools/clipart.mjs`): I can move one chair and nothing else changes. A generator can't promise that, and the
  returning pictures live from exactly that. Photos would be more unsettling. Asked Alex.

## Tech notes
- `@hiper2d/ai-agents` 0.53.0 installs from the sandbox. Wants zod ^3.25 and Node 20+.
  Server only.
- `AbstractAgent` is exported, so the fake NPC can be a subclass and everything above it
  runs the same code as production. `askWithZodSchema` fits reply + signals.
- `BudgetController` with `setBeforeAskHook` covers the per-player cap. The total daily cap
  can be a second subject.
- Tests: saved histories per state (npc, state, command, history, expected signals). Main
  suite runs them with saved replies; `test:live` runs the same files on real models and
  skips providers without a key. Alex or Simona run live.
- Model calls can be slow and phones drop requests: save the player's mail first, make the
  call repeatable by id, let the client ask again.
- The sandbox blocks file watchers and tsx's socket, so the server is plain `node server/main.ts`
  (Node 22.18+ runs TypeScript as is: no enums, imports need the .ts ending). Restart after server edits.
- `test/play.mjs` plays desktop and phone at once, on localhost and 127.0.0.1 so saves don't mix.
- A mail is a text file in `content/mails/` (From, Subject, empty line, body). The browser gets a number, not the file name.
- A signal from a character is `engine.signal(progress, name)`, inside `store.update`. The model call goes before
  it, outside the update, because updates wait for each other.
- `SAVE_VERSION` in `server/store.ts`: raise it when the save's shape changes, and add the step to `parseSave`. Mornings
  are saved runs too, so change them as well. Players online keep their saves.
- Online: `npm run play:built` plays the exact folder Vercel gets, with a fake Upstash. `play` and `play:built` can run
  at the same time. Don't rebuild while something is being played from `.vercel/output`.
- Tabs in the shared headless Chrome hide each other; music is silent in a hidden one. The play test turns that off.
- `python3 tools/music_box.py --without E6 --out /somewhere.mp3` plays the tune with a hole in it, for later.
