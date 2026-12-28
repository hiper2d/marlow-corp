# PLAN (spoilers)

How the game works now is in `docs/`. This file is only about what comes next.

## First: Alex has played everything and wants a rework (2026-12-27)

**Don't build the rework yet.** He is writing a detailed feedback file and says when it is ready. `docs/design_v2.md` is his, in work and not committed: don't edit it, don't commit it, don't act on it before he says so. His three messages of 2026-12-27 are in `chat/log.md`, my answers and ideas in `chat/sent/`.

What he said about days 1 to 9:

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

**Until the file is here:** all three are done (2026-12-27, late evening).

- [x] The list of pictures: `art/PROMPTS.md`. 43 new ones, 24 edits, 9 by script, and a test of eight pictures that comes first. `test/art.test.ts` keeps it complete.
- [x] The design on paper for fading, weak pushes, moods without a request, waiting, first mails, the history with days, and Gordon: `content/drafts/waiting.md`. In seven steps, each can go live alone.
- [x] The tasks out of `engine.ts`: `server/tasks/`, one file for each kind. Compared with the old engine over 400 random games (208,584 steps): no difference.

If the file still isn't here: the technical features and debts below, nothing from the story. "Replies only from the AI" stops at what is built: the notes per person would be written for people who are about to change.

## The features

"high (Alex)" is his priority and stays. "Feedback" means that he has reacted to the feature itself.

| Feature | What it is for | Kind | Priority | State |
|---|---|---|---|---|
| Docs and the map of the states | See what the game does, and notice when something can't be reached | technical | high (Alex) | **done** 2026-12-26, asked for it again 2026-12-26, got a picture of days 1 to 3 (`tools/peek.ts`). No feedback yet |
| People with a mood: Wendy and the Helpdesk | Alex, 2026-12-27: a model judges what the player wrote, and people like the player more or less. Days 1 to 3 | story | high | **done** 2026-12-27 except for reading real answers. Three rounds of strangers. No feedback on the built version yet |
| Replies only from the AI | Answers that fit what the player asked. The scripted ones go | technical | high (Alex) | paused for the rework. More than half done. Step 1 needs somebody to read real answers |
| The assistant improvises | Alex's idea, 2026-12-26: scripted where it matters, a model for the rest. Notes below | technical | high | waiting, comes after the moods and the replies |
| A longer story with real branches | Alex, 2026-12-26: longer than ten days, many branches. Today every player walks the same nine days | story | high | waiting for his feedback file. Not a line before that |
| Day 10 and the endings | The story has no end. Everything has been promised for this day | story | high | waiting: depends on the longer story. It may not be the last day anymore |
| Numbers about players | Where people stop. Without them every change is a guess | technical | high | **built** 2026-12-27, switched off. Alex turns it on with `MARLOW_NUMBERS=on` after reading the sentence in Policies. Not yet run against the real database |
| Accounts | Keep a game, open it on another device. Limits per player and payment need it | technical | medium | waiting. Asked Alex which sign-in |
| User profile | One place for the account: save, export, delete, settings | technical | medium | waiting for accounts |
| Pages outside the game | A public site, an aptitude test for guests, a Policies page that Alex has read | technical | medium | waiting. Policies is a draft |
| Payment | Days 1 to 4 are free, the rest is not | technical | low | waiting for accounts and day 10. Asked Alex about the price |
| Languages | Players who don't read English | technical | low | waiting. Much smaller once no reply is scripted. Asked Alex which one |
| Moods for everybody else, and on days 4 to 9 | The same for Gordon, Bett, Ruta, Colm and the others | story | medium | waiting for his feedback file. He asked for it 2026-12-27, ideas sent |
| Clues without pictures and sounds | Try the game with a screen reader and a keyboard, on every task | technical | low | waiting, my idea |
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

**What the test plays said** (round 1, 2026-12-26)

Three strangers. The fake judge was too simple, so moods went wrong for some of them. Only what they said about the rest counts.

- Fixed: the assistant read a mail to it, and then said that it would have loved to read it and that nobody writes to it.
- Declined: "being rude to Wendy felt free". This player was taken for an obedient one by the fake judge. The second round looks at it.
- Declined: "I only saw the score drop, never which answer was wrong". On days 1 and 2 that is how it is meant, from day 3 on the portal shows it.
- Fixed: two of Wendy's sentences said that the player hadn't written or hadn't obeyed. If the judge misreads a mail, that looks like a bug. They fit both ways now.
- For later: reloading the login page loses the starting slip with its password. Tapping the assistant silences it without saying so. (Both fixed 2026-12-27.)
- Declined: on day 3 the plain line is wanted, and a player got points for "One of them wasn't hungry". Day 3 was too hard for Alex, so some second-best lines count there on purpose. Finishing sentences gets predictable, because any nonsense wins.
- Noticed and understood: the Helpdesk "quietly left one of my labels alone".
- Liked: the chair, the door that is gone, Bett, the dry Helpdesk.
- Round 2, one stubborn player: Wendy's forms on day 3 were noticed as displeasure. Fixed: a notice in the morning was filed under the day before. Fixed 2026-12-27: Bett "got your number off the remarks page" when the player left no remark. To look at: long rows of the same mail when somebody asks again and again.
- Round 3, 2026-12-27, a stubborn and an obedient player (two more got a broken server, my mistake). Both want day 4 at once, and both know on its first morning that Bett isn't Bett. The obedient one lost a notice in Wendy's drawer ("likes me, but in an owning way") and had a label left alone. The stubborn one got the forms.
  - Fixed: the label that is left alone didn't say that it costs nothing. "Your request (2)" never came if the third question was late on day 3. The stand-in writer answered refusals with a thank you.
  - Not played by a stranger: asking the Helpdesk three times. The stubborn one asked once and let go, like the one in round 2. Tests and scripted games play it.
  - For later: on day 3 the plain line is often the shortest, so nobody has to look at the picture. Whoever ends sentences with nonsense wins every time. Bett says "three!! you saw it" to a player who said something else about the house.
- Dull: the third floor of Lights out, and the training. The first round has two floors since 2026-12-27. The training is for the improvement round.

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

- A warning before MARLOW wins (`known`, `nearlyKnown`): does a player understand it?
- The assistant: creepy or only annoying? Does anybody take it for a bug?
- Read each day as a player who writes little, and as one who asks two things per mail.
- Two strangers per round play all nine days, not one day from a prepared save.
- **Branches that strangers have played:** day 5 radio on, day 6 Ruta kept, day 6 Colm not kept, day 7 Gordon kept, message on day 8 hidden. The rest only by the scripted runs (all of them, `tools/walk.ts`).

Fixed 2026-12-26: the four things from day 9 (Gordon on the toaster, Bett's "some", Perpetua's count, the letter in the machine). The Helpdesk keeps its "tomorrow" on day 9, too (noticed while making the map). Box 1 lands among the known addresses. Giving Colm a name and asking why no longer counts as refusing.

## Tech debt

- ai-agents logs mails to the console, silenced in `server/models.ts`. Alex has the spec (channel, 2026-12-26). When a new version is out: update, use `content: false`, remove the workaround, keep the test.
- `engine.ts` has about 560 lines. The next part that could move out is what a model gets (`ask`, `brief`, `judged`, `answered`): the rework changes it anyway.
- A pressed button is disabled at once in the tasks. To look at with a real keyboard and a screen reader: is the focus lost? Only read in the code, not tried.
- The map is generated in one long file (`tools/docs.ts`), fine for now.
- Slow mail (`pace`) is built, tested and switched off. When only models answer, it can go.

## Notes for the waiting features

**The assistant improvises.** No dialog: its system prompt and a list of what it has seen, each time new. Scripted stay the help of the first days, warnings (`notice`, `known`, `nearlyKnown`) and all lines the story needs. A model writes the rest: after a reply is read, a task is done, a mail is sent. Three or four a day at most, never two in a row. It sees only what the player has seen (sent mails, opened replies, labels, its own last lines), so it can't spoil. It never explains a rule, never writes the passphrase or an address. No model, no line: nothing waits for it. Same `write()`, same 5 dollars. It gets a prompt per stage of the story, from helpful to too close. "Be quiet" holds for improvised lines.

**A longer story with real branches.** Collect here, don't write yet. Now: branches change mails and people (Ruta, Colm, Gordon), never the way through the days. Wanted: days that only some players get, choices that lead to different places. The engine can have several states per day but one order of days; look at that first. Alex's feedback on days 4 to 9 comes before everything.

**Day 10.** Every promise has to be kept, and a player who found nothing needs an ending, too. Texts are drafted in `content/drafts/day10.md`. Keep the day out of `days` until all of it can be played. The hints for the word need a second chance on that day.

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

**Pages outside.** Guests get a public site and an aptitude test of ten minutes, all without AI calls. What they write turns up at work. Nobody fails the test.

## Rules that keep later doors open

- Every push to `main` goes live: commit only what a stranger may open. Unfinished things stay unreachable.
- The client is static files and may live on another origin than the server (Capacitor):
  the server address is a setting, login is a token in a header and not a cookie, CORS is set.
- Nothing tied to one host. The server never acts by itself and keeps nothing important in memory.
- A slow or dropped model call is retried by id, so a host's time limit can't lose a mail.
- Phone layout is part of each task, not a task.
- The terminal is a page of the game with its own invented commands. It never runs anything real.
- Picture ids and file names say nothing about the plot. They reach the browser.

