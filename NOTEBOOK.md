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

## Open
- Does MARLOW remember a day the player undid? One line from it, once, would be enough. Tempting.
- Quality score is visible, the other number isn't. How does a player ever suspect it exists?
- Being fired must feel earned, never like a parser misread a mail. Warnings come first, always.
- The passphrase has to be guessable from Bett's hints, also for a player whose Bett is replaced.
- Fight on a phone: typing commands is slow. Tappable suggestions, which MARLOW gets to supply?
- Does Gordon know? He should be sadder than he is guilty.
- What does a player do who never writes to anyone? Monday has to work for them too.
- Monday needs exactly one wrong thing, small enough to shrug off.
- If the cap runs out mid-day, backup lines must not read like a replaced person.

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
