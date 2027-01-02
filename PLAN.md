# PLAN (spoilers)

How the game works now is in `docs/`. This file is only about what comes next. What was done and what strangers said about it is in version control.

## Now

**What each person likes (Alex through Simona, 2027-01-01): part of the rework, active.** The note is `handoffs/in/2027-01-01-simona-what-people-like-and-the-judge.md`, and it has every decision. It comes before the company's page, because it is his feedback on Bett and Ruta. Parts:
1. [x] The judge: gets the last twenty mails, narrow zero answers, what matters wins over small talk, answers that do the same are added up, the cheapest chat model is asked when it isn't sure (second version only, until Simona has run it)
2. [x] New likes and dislikes for Wendy, Nev, Bett, Ruta and Colm. Bad moods that are madder and truer for Bett, Ruta and Colm, and a Wendy in love. Old answer names are kept, so no save jumps
3. [x] Bett loves the company: her life, what she knows, what she thinks when she is back
4. [x] Gordon: a boss and no help, with something small and true now and then. On day 7 the automatic reply is his last mail, then something better has his job and gives every wanted line
5. [ ] **Simona runs `npm run test:live:next`** (127 mails, the verdicts are counted at the end), then `test:live:bett` and `test:live:ruta`. Fix what is wrong
6. [x] So that one can guess it: everybody drops what they like in their own words. Bett and Ruta in the remarks on days 1 and 2, Wendy in her first mail. Colm and Nev did already
7. [x] A change of mood shows in the next answer: one text for each person and each step, up and down (`turned` in `content/next/moods.json`). Only the mail that caused it gets it
8. [x] Wendy at very good writes first on the next morning (days 3 to 7, on 4 and 6 twice), and in the evening she is hurt if the player wrote nothing to her. No points, no step, and nobody has to read it to clock out. On day 6 the mail about the train nearly always takes the place of the hurt one
9. [x] Colm tells Bett that the player thinks along with him: one mail from her on the morning of day 3, only if the judge said so on day 2 and the player has written to her. He makes more of it than it was, so she asks
10. [x] Gordon's morning mails on days 2 to 5 are about items, points and deadlines now, with one small true thing in each. Day 6 stays: that is the morning on which he stops pretending
11. [x] When Bett is back (day 6), blaming the company pleases her and praising it hurts
12. [ ] Strangers for days 1 to 7: two rounds on 2027-01-02, lists below, every serious point is fixed. Days 1 to 4 have changed since their round. Left: the design check, the review, `docs/plot.md` and `docs/design.md` against the game

**The company's page is done (2027-01-02),** built while the strangers played. One visitor on a phone: understood that it is in character, saw that somebody was missing on the second look and that "the position has just become free" means something. Fixed: "Delete them" in the test stood in the middle of a sentence. Declined: that many may miss the missing man (nothing points at it, on purpose), that Policies hints at it (it has to be honest), that two men in the photo look alike.

**The improvement round of 2027-01-01, done.** Looked at: this file, the docs against the game, the whole week with two strangers, day 4, the code of the view, days 6 and 7 with three more strangers. Every light has been played both ways. No stranger of this round has sent a train to the piano that is being played, or to "Eleven years".
- Fixed in the last session: the first three lights cost nothing when they stay on, and the page says that the last one is on the bill. "Nobody else can switch it off" is now "somebody has tried, and it came on again", which is what Colm sees at eleven. Gordon says that he heard the trains and that they only take the lamp. Ruta says that she heard it coming, so her sign was true. After a train it is dark for a second. The page for clocking out names the unread mail, or says that it is the training. A page opened from a scrolled list starts at the top (both versions). The list of lights fits on a phone. The table of day 6 says "We had expected seven" to whoever didn't say it
- Declined: the sign "She can hear it" stays. One of the two new strangers fell for it and remembers Ruta on the track most of all. The other one saw that she is tied up and didn't trust it. The bill names no amount: 15 was a shock to one of them, but both would do it again, and both liked Wendy's mail about it. Whoever is hit twice writes only once
- Done on 2027-01-02: the middle of day 7 is shorter. Open: the gutters (day 2), the pool (day 3), the window and the cake (day 6) are guesses for whoever has no friend. Only real answers can show if that is fair

**Strangers of 2027-01-02.** One played day 1 and half of day 2, one days 3 and 4 as a flirt on a phone. The third wrote to nobody on day 3 and played to the middle of day 5. Days 6 and 7 weren't played.
- Worked: Colm telling Bett, and every new mail was understood. Two spoons touched them. "I believed it" about Bett at very good
- Worked: the hurt mail. "I only had lunch at my desk today, in case" made the silent one feel guilty, and they knew why it came
- [x] Wendy's "Congratulations!" has a cool version (`probationcool`) for whoever she is angry with, or whoever let her wait since the morning
- [x] Whoever doesn't answer Bett's question about Colm hears about it in her cardigan mail (`cardiganheard`)
- Declined: "three people cooler after a day of silence". It takes two days. The stranger began on day 3, and the prepared games had old mails. I looked whether an unanswered request and two silent days can fall into one night: they can't
- Declined: the parrot's line about "yourself" comes from the fake writer. The page that was tiled four times was one screenshot and gone in the next
- [ ] "And when?" right after "Two spoons" was too much for one of them, but "it fits her". Too much is the idea. Wait for a second opinion
- [x] A name is free until the notice is read or the training is done. Before, a night was enough, and a mail before the training cost points for a rule nobody had seen
- Declined: Wendy goes from very good to good overnight without a word. The strongest feelings fade for everybody, her morning mail shows that she still cares, and Alex wants to guess
- [x] Ruta says that the parrot can wait until tomorrow, because the other one will be there then, too
- Declined: the training starting again at slide 1. The place is kept in the tab, and the stranger's scripts open a new tab each time
- [x] The sample comes back without the greeting, the name under it and a last question to her (`server/manners.ts`), in both versions
- [x] Human or machine on day 4: the machine doesn't ask what something is like anymore. It knows something it shouldn't. Declined for the pictures: on day 4 the wanted line can't be seen, that is what friends are for
- [x] The remark about the bus is about the cake now. Whoever does one favor a day says so with the first one (`limit` in `moods.json`)

**Second round of 2027-01-02.** Days 5 to 7, two strangers: one skims on a phone and wants points, one reads and writes to everybody.
- Worked (the skimmer): told every day in one sentence, who was taken and by what. Took seven for two points, and remembers the chair with Ruta on it most of all. Left Colm's light on and paid. "We have written down that this was your choice" made them angry, "in a good way"
- [x] Day 7 dull after "Nobody" is clear: the third stranger who says so. Five pictures, not seven (the mailbox and the door are gone). Easy to undo, told Alex
- [x] "Please keep doing it" from Gordon was wrong after the player had put Ruta on the chair. He has another mail for that (`mugsseven`)
- [x] Ruta had white hair on the track and is dark on her photo. Wendy's colors fit hers now, too
- Worked (the friend): saved Bett, and what stays is "Everybody is here" and "every time you said it I could move a bit". Guessed who the lights are, and that the names are forbidden because they hold people
- [x] "There's nothing new in Training" on day 6, next to "Training (1)". It says "today" now
- [x] Choose the image: with the corrected photo on top, the lower two pictures were cut off on a computer
- [ ] Ruta asks which track it was, and "Which one I pressed" was taken for a question about a picture ("Not twice on one day"). The fake judge goes by single words, the real one reads the whole mail. It's in `test:live:next` now. Look at it first
- [ ] Wendy likes somebody very much and can't help with pictures, and Gordon says "ask somebody who likes you". Does she say whom to ask? With the real writer
- [ ] 65% in the evening of day 7 for the kindest player. See "Before day 8"
- Declined: the window on day 6 has "you" in all four lines. It can't be seen, friends know it, and Gordon says so in the morning
- Declined: at 100% a right answer shows no "+". Nothing goes up, and a wrong one shows its minus
- Declined: the doubled full stop in an answer of Gordon comes from the fake writer

## What Alex has decided (high (Alex))

What the game is for: `handoffs/in/2026-12-29-simona-what-the-game-is-for.md`. Where it disagrees with `docs/design_v2.md` or with anything below, it wins. `docs/design_v2.md` is his file: don't edit it, and don't commit it before he says so. The same goes for his change in `.gitignore`.

**Where it stops (Alex, 2026-12-29, 14:14 UTC, high (Alex)).** "We don't need the full version yet - we stop at the terminal and the command. Once connected - we'll see what should be there. It will be the second part of the story." So:

- The second version is **part one**. It ends when the player types the command and the connection opens. Nothing is designed behind that: no fight, no letter, no word, no promise in a mail about what waits there.
- Part one needs a last screen that feels like an end and not like a bug. Mine, easy to undo: the machine answers with one line, then a plain page outside the story says that this was part one. The save is kept, so that part two can begin from it.
- Being fired stays as the way to lose. Whether the AI can win in part one ("promoted", the 260) is a question for the design on paper.
- The page with one line per day ends with the day of the connection. How many days that takes comes out of the design, it doesn't have to be nine or ten.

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

**How a mail is judged and what everybody likes:** decided 2027-01-01, see "Now". The six mails without a verdict were all under 0.6.

**Motives stay secret (2026-12-31).** He wrote the likes of 2027-01-01 himself, those he knows. Never tell him what comes on top, and never whether Colm tells the truth.

**The trains stay in the drawn style (2026-12-28).** Living characters (`handoffs/in/2026-12-29-simona-living-characters.md`): Bett and Ruta are built. Next, after he has met both: the new Bett with a page of her own.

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

## Waits for Alex

- His reaction to: the dinner, day 7, names in mails, the assistant. For Bett and Ruta he has given it (2027-01-01).
- Lost property: keep or cut? Every stranger calls it dull or too long. Since 2027-01-01 it has five things and not eight.
- A name in a mail costs once a day. After that one can gossip for free until the evening. Every mail instead?
- Model-written first mails, yes or no. The design is in `content/drafts/waiting.md`.
- `IDEA.md` out of his file: the draft is `content/drafts/idea2.md`, the short version went to him on 2026-12-28.
- His file in the repository or not. The fear on the attitudes page: offered.
- Sign-in, price, which language. Policies: to be read by him, two new sentences about the assistant.
- "Choose the image" is my reading of his words.
- **Before day 8:** the kind lines for the radio (day 5), the note and the stairs (day 6) take five points for good each, and since only labels cost somebody, they save nobody anymore. That is 15 of the 30 points missing on day 7. Either they get a consequence one can see, or the points come back. My proposal: the second.

## Waits for real models (Simona or Alex, needs keys)

Nobody has read real answers yet: `npm run test:live:next`, `test:live:bett`, `test:live:ruta`, `test:live:assistant`, and `test:live` for the first version. Then one full game with real models. To look at:
- The assistant: silent in the two sad cases? Does it get somebody's name or a fact wrong? How many lines are thrown away?
- The names: do the others understand "the one with the parrot"?
- Colm in the dark on day 7. Does Nev lead to Pike? Does Ruta sound like Bett?
- Is it too easy? One kind mail makes "good", and one friend at "very good" solves all pictures of a day.
- Help with pictures: of ten tries one worked, with the fake judge. 
- The new Bett: does she say a wrong line when asked about four?

## Open remarks from strangers

- Day 1: the training was dull (three pages since 2027-01-01, not five). So is the middle of day 2.
- Day 3: "costs you nothing" comes after the wedding, and the next odd pick costs five points.
- Day 7: 48 and 56% in the evening for players who were kind. What becomes of them on day 8?
- Somebody wanted to write to the anonymous one who liked "He ran after it". Could be a way into the next days.
- Nobody but the tests has played: the stubborn Colm, a line of the assistant about an opened answer.
- The page About speaks of nine workdays. Change it on the day the second version replaces the first (a test holds it).
- First version: long rows of the same mail when somebody asks again and again. Asking the Helpdesk three times was only played by tests.

## The features

"high (Alex)" is his priority and stays. "Feedback" means that he has reacted to the feature itself.

| Feature | What it is for | Kind | Priority | State |
|---|---|---|---|---|
| **The rework** (`docs/design_v2.md`) | People one can befriend, who really help, and who can be saved | story | high (Alex) | **in work** since 2026-12-28, days 1 to 7 can be played, only with `?next` or `dev:next`. Alex has begun to play (2026-12-30) |
| Names in mails | Naming a coworker to another one brings a notice and a training. One has to talk around people | story | high (Alex) | **done** 2026-12-31 (late), no feedback yet. `docs/design.md` says how it works |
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
| Pages outside the game | A public site for the company, a Policies page that Alex has read | technical | medium | **done** 2027-01-02, no feedback yet. Policies is still a draft and waits for Alex |
| Payment | Days 1 to 4 are free, the rest is not | technical | low | waiting for accounts and day 10. Asked Alex about the price |
| Languages | Players who don't read English | technical | low | waiting. Much smaller once no reply is scripted. Asked Alex which one |
| Moods for everybody else, and on days 4 to 9 | The same for Gordon, Bett, Ruta, Colm and the others | story | medium | part of the rework, step 2 |
| Clues without pictures and sounds | Try the game with a screen reader and a keyboard, on every task. Does every photo show what the texts say? | technical | medium | **done** 2026-12-31. No feedback |
| Later trainings | A course that comes back, repairs the score and gets weirder | story | low | waiting |
| Days 1 to 3 | | story | | done. **Feedback** 2026-12-25: fired too fast, rules unclear. Fixed |
| Night porter, levels 2 to 4 | His idea | story | | done, no feedback |
| The assistant | His idea | story | | done. **Feedback** 2026-12-26: has to speak up when it matters. Fixed |
| Day 4 / day 5 / day 6 / day 7 / day 8 / day 9 | | story | | done. **Feedback** 2026-12-27 on all of them: see "What he said about days 1 to 9" |

**Alex has played all nine days** (2026-12-27). What exists has feedback now, and the rework comes before any new story.

## Paused: replies only from the AI

Every reply is written by a model, the game decides what happens. Built: only a model answers on the live site, a failed mail waits and is tried again, `content/knows/` says what everybody knows. Paused for the rework.

**Next, in this order, after the moods** (step 1 as soon as real answers are here)

1. **Read what real models write.** Simona runs `npm run test:live` (28 mails over all days, `-- --dry` shows them without cost). To look at: do they answer both questions in a mail? Does Ruta ask about the bus stop in a natural way? Does Bett keep the word to herself on day 9? Is the new Bett still nice and empty on day 4 and a bit cold on day 7? How many mails are thrown away, and why?
2. **Short notes in place of finished text** in `content/answers/`, person by person: words, conditions, signal, and one line on what the person wants to get across. The best old texts, about ten per voice, become samples in `content/prompts/`.
3. **The scripted answers go,** and with them `join`, `always`, `default` and "said once". What the model needs instead: a rule for when somebody has had enough for today.
4. **Without a key** the portal says that it isn't open, except in tests. `npm run dev` without keys says so, too.
5. Tests that read scripted texts become tests of notes and facts. `play.mjs` always uses the fake writer.
6. Policies and About once more, then review, docs, done.

Don't do 3 before 1 has happened: until then the scripts are the only answers that somebody has read.

**Open questions to Alex:** Box 1 keeps its fixed receipt (my proposal). Test plays: strangers here can't write to a real model. Either Simona runs those rounds, or they play with the fake one and only judge the rest.

## Tech debt

- "Taught" is 3 per mail to somebody replaced (`rules.taught`). Work out 260 again when all days exist.
- The costs are worked out, not measured: about 0.1 cents for a mail, 0.25 to Bett or Ruta after sixty, 5 cents a day for a player who uses all 40. So 5 dollars are enough for about 100 of them.
- ai-agents logs mails to the console, silenced in `server/models.ts`. Alex has the spec (channel, 2026-12-26). When a new version is out: update, use `content: false`, remove the workaround, keep the test.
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

**Pages outside.** Done: the aptitude test and the company's page. Policies has to be read by Alex.

## Rules that keep later doors open

- Every push to `main` goes live: commit only what a stranger may open. Unfinished things stay unreachable.
- The client is static files and may live on another origin than the server (Capacitor):
  the server address is a setting, login is a token in a header and not a cookie, CORS is set.
- Nothing tied to one host. The server never acts by itself and keeps nothing important in memory.
- A slow or dropped model call is retried by id, so a host's time limit can't lose a mail.
- Phone layout is part of each task, not a task.
- The terminal is a page of the game with its own invented commands. It never runs anything real.
- Picture ids and file names say nothing about the plot. They reach the browser.

