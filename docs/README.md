# Documentation

**Alex: you are a player, too.** Pages marked "spoilers" give away the story.

| Page | What is in it | Spoilers |
|---|---|---|
| [architecture.md](architecture.md) | The parts of the code, how an action travels through them, how to run and test it | none |
| [design.md](design.md) | How the game works: days, tasks, scores, mail, characters, saves, winning and losing | a few rules that the game never explains |
| [plot.md](plot.md) | What is really going on, day by day, person by person | **everything** |
| [states.html](states.html) | The map of the game's states. Open the file in a browser, it needs no server | **everything** |

`states.html` is generated with `npm run docs`. Don't edit it by hand: `npm run check` fails when it doesn't match the game.

Elsewhere: `content/README.md` has the formats of the handwritten files (spoilers), `IDEA.md` is what was agreed at the beginning, `PLAN.md` is the list of features.
