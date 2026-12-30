# Documentation

**Alex: you are a player, too.** Pages marked "spoilers" give away the story.

| Page | What is in it | Spoilers |
|---|---|---|
| [architecture.md](architecture.md) | The parts of the code, how an action travels through them, how to run and test it | none |
| [design.md](design.md) | How the game works: days, tasks, scores, mail, characters, saves, winning and losing | a few rules that the game never explains |
| [plot.md](plot.md) | What is really going on, day by day, person by person, in both versions | **everything** |
| [states.html](states.html) | The map of the game's states. Open the file in a browser, it needs no server | **everything** |
| [states-next.html](states-next.html) | The same for the second version, days 1 to 6, which players can't open yet | **everything** |
| [first-version/](first-version/README.md) | An article about the first version with pictures and GIFs: the nine days, the tasks, the scores. Written before the photos and the new story | **everything** |

Both maps are generated with `npm run docs`. Don't edit them by hand: `npm run check` fails when they don't match the game.

Elsewhere: `content/README.md` has the formats of the handwritten files (spoilers), `IDEA.md` is what was agreed at the beginning, `PLAN.md` is the list of features.
