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

## Open
- Does Gordon know? He should be sadder than he is guilty.
- What does a player do who never writes to anyone? Monday has to work for them too.
- "Pick neither" must be findable without a hint page.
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
