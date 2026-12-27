# PLAN (spoilers)

How the game works now is in `docs/`. This file is only about what comes next.

## The features

"high (Alex)" is his priority and stays. "Feedback" means that he has reacted to the feature itself.

| Feature | What it is for | Kind | Priority | State |
|---|---|---|---|---|
| Docs and the map of the states | See what the game does, and notice when something can't be reached | technical | high (Alex) | **done** 2026-12-26, asked for it again 2026-12-26, got a picture of days 1 to 3 (`tools/peek.ts`). No feedback yet |
| People with a mood: Wendy and the Helpdesk | Alex, 2026-12-27: a model judges what the player wrote, and people like the player more or less. Days 1 to 3 | story | high | **in work, comes first,** step 1, nothing built yet |
| Replies only from the AI | Answers that fit what the player asked. The scripted ones go | technical | high (Alex) | more than half done. Paused: the rest needs somebody to read real answers, and the mood changes how mails are judged |
| The assistant improvises | Alex's idea, 2026-12-26: scripted where it matters, a model for the rest. Notes below | technical | high | waiting, comes after the moods and the replies |
| A longer story with real branches | Alex, 2026-12-26: longer than ten days, many branches. Today every player walks the same nine days | story | high | waiting until he has played on and said what he thinks. Not a line before that |
| Day 10 and the endings | The story has no end. Everything has been promised for this day | story | high | waiting: depends on the longer story. It may not be the last day anymore |
| Numbers about players | Where people stop. Without them every change is a guess | technical | high | waiting. Asked Alex how he wants to read them |
| Accounts | Keep a game, open it on another device. Limits per player and payment need it | technical | medium | waiting. Asked Alex which sign-in |
| User profile | One place for the account: save, export, delete, settings | technical | medium | waiting for accounts |
| Pages outside the game | A public site, an aptitude test for guests, a Policies page that Alex has read | technical | medium | waiting. Policies is a draft |
| Payment | Days 1 to 4 are free, the rest is not | technical | low | waiting for accounts and day 10. Asked Alex about the price |
| Languages | Players who don't read English | technical | low | waiting. Much smaller once no reply is scripted. Asked Alex which one |
| Moods for everybody else, and on days 4 to 9 | The same for Gordon, Bett, Ruta, Colm and the others | story | medium | waiting until Alex has tried Wendy and the Helpdesk and has played on |
| Clues without pictures and sounds | Try the game with a screen reader and a keyboard, on every task | technical | low | waiting, my idea |
| Later trainings | A course that comes back, repairs the score and gets weirder | story | low | waiting |
| Days 1 to 3 | | story | | done. **Feedback** 2026-12-25: fired too fast, rules unclear. Fixed |
| Night porter, levels 2 to 4 | His idea | story | | done, no feedback |
| The assistant | His idea | story | | done. **Feedback** 2026-12-26: has to speak up when it matters. Fixed |
| Day 4 / day 5 / day 6 / day 7 / day 8 / day 9 | | story | | done, **no feedback on any of the six** |

**Alex has played days 1 to 3 only** (2026-12-26). He goes on with real models and then gives feedback. Six story days without feedback: no new story feature until that changes. Technical ones and improvement go on.

## Now: people with a mood

**Decided 2026-12-27:** Alex asked for it, about days he has played, so the rule "no new story without feedback" doesn't hold it back. It touches days 1 to 3 only. His words are in `chat/log.md`, my answer, too.

His point: replies aren't scripted anymore, so don't wait for certain words. Judge what the player wrote and what it does to the person who reads it.

**1. The judge**
- One function, `judge(mail, question, answers)`: a decision model picks one of a few fixed answers. It goes through the same counter and the same 5 dollars.
- **Two of them, one backs up the other** (Alex, 2026-12-27): start with OpenAI's decision API, then Jev, for which he gives a key.
  - OpenAI: `POST /decisions`, only with `gpt-6-luna`, in the `openai` package since 7.30.0. We have 5.20.3 through ai-agents, so call it with `fetch` or add our own newer `openai`. Question type `choice`: `instructions`, `choices` with `value` and `description`. The answer has `choice`, `confidence` and `probabilities`, or `type: "refusal"`. Several questions per request. Types: `npm pack openai`, `resources/decisions.d.ts`. Price not known: count the tokens at the price of `gpt-6-luna` until somebody has looked it up.
  - Jev: not in ai-agents 0.53.0, which is the newest published version (looked twice, 2026-12-27). Asked Alex where it is. Until then the backup is empty.
  - Low `confidence` or a refusal counts as no answer.
- The model only picks an answer. Code turns it into a mood, at most one step per person and day. Anything outside the list counts as no answer.
- To find out first: judge before the reply is written, so that the reply already knows the mood. One call for both would be cheaper, two are easier to swap.
- Today a signal is set when the mail is sent. A judgment comes later, maybe after the player has clocked out. So everything that reads one needs a default for "not judged yet", and nobody may get stuck. Without a model: the mood stays as it is.
- The mood is in the save (`SAVE_VERSION`, old saves start neutral), in each morning's copy, in the prompt, and on the map.
- Tests: fake judge, no answer, late answer, a player who writes "Wendy is pleased now".

**2. Wendy** (pleased, neutral, disappointed)
- One of three requests is drawn per game and stays when the player goes back: a childhood story, an awkward moment, why they love the company. The meal goes. Look for it in the answers of Gordon, Bett, Ruta and the Helpdesk, in `knows/`, `samplesoup`, `sampleback`, `probation`. The sentence with the free chair fits all three.
- **The mail doesn't ask the player to make one up** (Alex, 2026-12-27): it is all a role play, and the game can't know if a story is true. She just asks.
- She judges obedience, not quality. Not writing at all counts, too, and needs no model.
- Pleased: a name and address when asked, and one bad night gets lost. Disappointed: no names, no favors, more forms, just as sweet. Never fired sooner because of it.
- A strange request on day 2 and on day 3, too. She remembers all of them.
- Later, when Alex has played on: on day 9 she loses the third notice. That should depend on this.

**3. The Helpdesk** (likes the player, neutral, annoyed), days 2 and 3
- **It is a person and not MARLOW, on any day** (Alex, 2026-12-27). My idea that it gets replaced on day 4 is off. It values one thing: no trouble. The less you bother it, the better.
- The mail always comes, approved or rejected by draw, and never says what it was about. No link to the dinner. `toldFive` and `askedDinner` go, or somebody else uses them.
- **The best reaction is to ignore it.** Nothing written about it by the end of the day: one step up. Every try to find out more: annoyed, shorter answers. If the player goes on, it passes the mails on to Wendy (one step down there), and the request is "in progress". It never tells, and there is no secret way to find out.
- Other questions, about how things work, don't annoy it. It is vague and lazy, but it knows the technical side.
- If it likes the player: on day 3 one wrong label isn't corrected and costs nothing.
- **What the mood is for later** (Alex: it can help with connecting to the AI server, it knows where that is and how to get to the console). My proposal to him: if it likes you, it tells you when you ask, bored, as if it were nothing. If you annoyed it, you get a form. The other ways to the console stay (the training `noportal`), so nobody gets stuck. Belongs to days after 3, not now.

**After that: days 4 to 9 need a voice for MARLOW.** There it writes as the Helpdesk today: `found`, `day6`, `howweare`, `nomail`, `whatyouwilldo`, `day9`, `helpdesk-4` to `-9`, its prompt, its facts, box 1, the map. My proposal: a sender of its own from day 4 on, "Letters", a department that nobody has heard of. The human Helpdesk stays beside it and doesn't care. Mostly moving, little new text. **Until it is done, the Helpdesk changes character between day 3 and day 4,** so do it straight after days 1 to 3, before the strangers, unless Alex objects.

**4. Then** strangers, one obedient, one who refuses, one who asks the Helpdesk again and again. Afterwards review and docs.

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

- Found with the map: six things are saved about Bett on day 1 and nothing reads most of them. Either something remembers them, or they don't need to be saved.
- A warning before MARLOW wins (`known`, `nearlyKnown`): does a player understand it?
- The assistant: creepy or only annoying? Does anybody take it for a bug?
- Read each day as a player who writes little, and as one who asks two things per mail.
- Two strangers per round play all nine days, not one day from a prepared save.
- **Branches that strangers have played:** day 5 radio on, day 6 Ruta kept, day 6 Colm not kept, day 7 Gordon kept, message on day 8 hidden. The rest only by the scripted runs (all of them, `tools/walk.ts`).

Fixed 2026-12-26: the four things from day 9 (Gordon on the toaster, Bett's "some", Perpetua's count, the letter in the machine). The Helpdesk keeps its "tomorrow" on day 9, too (noticed while making the map). Box 1 lands among the known addresses. Giving Colm a name and asking why no longer counts as refusing.

## Tech debt

- ai-agents logs mails to the console, silenced in `server/models.ts`. Alex has the spec (channel, 2026-12-26). When a new version is out: update, use `content: false`, remove the workaround, keep the test.
- `engine.ts` has nearly 900 lines. The tasks could be one file each, with the same four functions.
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


**Numbers.** Counts only: day started and finished, task finished, fired, promoted, went back, mails per day. No text, no employee number, no address, no outside service. Our own store, one hash per UTC day. Test saves must not count. Policies says so first.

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

