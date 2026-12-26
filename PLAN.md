# PLAN (spoilers)

How the game works now is in `docs/`. This file is only about what comes next.

## The features

"high (Alex)" is his priority and stays. "Feedback" means that he has reacted to the feature itself.

| Feature | What it is for | Kind | Priority | State |
|---|---|---|---|---|
| Docs and the map of the states | See what the game does, and notice when something can't be reached | technical | high (Alex) | **done** 2026-12-26, no feedback yet |
| Replies only from the AI | Answers that fit what the player asked. The scripted ones go | technical | high (Alex) | **in work**, step 1 |
| Day 10 and the endings | The story has no end. Everything has been promised for this day | story | high | waiting: six days without feedback, see below |
| Numbers about players | Where people stop. Without them every change is a guess | technical | high | waiting. Asked Alex how he wants to read them |
| Accounts | Keep a game, open it on another device. Limits per player and payment need it | technical | medium | waiting. Asked Alex which sign-in |
| User profile | One place for the account: save, export, delete, settings | technical | medium | waiting for accounts |
| Pages outside the game | A public site, an aptitude test for guests, a Policies page that Alex has read | technical | medium | waiting. Policies is a draft |
| Payment | Days 1 to 4 are free, the rest is not | technical | low | waiting for accounts and day 10. Asked Alex about the price |
| Languages | Players who don't read English | technical | low | waiting. Much smaller once no reply is scripted. Asked Alex which one |
| AI characters that change with the story | Mood, trust, memory | story | not set | **Alex has a plan. Don't start** |
| Clues without pictures and sounds | Try the game with a screen reader and a keyboard, on every task | technical | low | waiting, my idea |
| Later trainings | A course that comes back, repairs the score and gets weirder | story | low | waiting |
| Days 1 to 3 | | story | | done. **Feedback** 2026-12-25: fired too fast, rules unclear. Fixed |
| Night porter, levels 2 to 4 | His idea | story | | done, no feedback |
| The assistant | His idea | story | | done. **Feedback** 2026-12-26: has to speak up when it matters. Fixed |
| Day 4 / day 5 / day 6 / day 7 / day 8 / day 9 | | story | | done, **no feedback on any of the six** |

Six story days without feedback: no new story feature until that changes. Technical ones and improvement go on.

## Now: replies only from the AI

**Decided 2026-12-26:** it is "high (Alex)" and he said that it comes right after the map. Then an improvement round over days 1 to 9, because nobody has played them from start to end.

His order, in short: every reply to a player's mail is written by a model. Mails that characters send first stay mine. The game decides what happens, never the model. If no model answers, the mail stays unanswered, the portal shows it, and it is answered later. Nobody gets stuck. Tests use a fake model that lives in `test/`. Build it so that mood, trust and memory fit in later.

How I build it:

1. **Notes instead of blocks.** Every block in `content/answers/` becomes a short note: when it applies, facts, what the person wants to get across, and the signal. No finished text. The old texts that sound best move into the prompts as samples of the voice.
2. **The code still decides.** It matches the player's words with the notes, as now, but a match is only a fact for the model. The model reads everything that the person knows today and answers the question that was asked.
   A signal is raised by the match, as before, never by what the model writes.
   Passages that the player needs exactly (an address, a word to type) are the only thing that has to be in the mail: a few words, not a paragraph.
3. **Several models.** If one fails, the next one of the band is asked. If none can, the mail waits: "Delivered, not opened yet". It is tried again when the player comes back or does something, with a pause in between.
4. **Nobody gets stuck.** Signals are raised when the mail is sent, so the story never waits for a reply. Check each place where the player needs to *read* something: Records, the key, Martin's name, Ruta's question.
5. **Box 1** isn't a conversation. My proposal: it stays a fixed receipt. Ask Alex.
6. **Fake model** in `test/`, for the tests and the browser runs. Strangers in test plays: ask Alex or Simona, a fake one can't have a conversation.
7. **Policies and About** have to say that a model always answers. Without a key the portal says so instead of falling back.
8. Order: the engine and the writer first, behind the switch, with the scripted answers still there. Then the notes, person by person. The scripts go last, in one commit.

**To check with real models (Simona):** see the list at the end of this section when it is ready.

## Remarks, open

For the improvement round over days 1 to 9:

- Day 9, from the stranger: Gordon on the two words and the toaster, Bett's "some", Perpetua on the first Bett's last letter (five letters, the machine lists eight), "1, not written yet" after the player has answered the box. The first three are replies, so they belong into the notes above.
- **Found with the map:** whoever asks the Helpdesk on day 8 or 9 how it is, is told "until tomorrow", and nothing ever comes. The mail exists only for those who asked on day 7.
- Found with the map: six things are saved about Bett on day 1 and nothing reads most of them. Either something remembers them, or they don't need to be saved.
- A warning before MARLOW wins (`known`, `nearlyKnown`): does a player understand it?
- The assistant: creepy or only annoying? Does anybody take it for a bug?
- Read each day as a player who writes little, and as one who asks two things per mail.
- Two strangers per round play all nine days, not one day from a prepared save.
- **Branches that strangers have played:** day 5 radio on, day 6 Ruta kept, day 6 Colm not kept, day 7 Gordon kept, message on day 8 hidden. The rest only by the scripted runs (all of them, `tools/walk.ts`).

## Tech debt

- `engine.ts` has nearly 900 lines. The tasks could be one file each, with the same four functions.
- The map is generated in one long file (`tools/docs.ts`), fine for now.
- Slow mail (`pace`) is built, tested and switched off. When only models answer, it can go.

## Notes for the waiting features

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

