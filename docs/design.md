# How the game works

**Mild spoilers:** no plot, but rules that the game itself never explains.

The player works from home for a data labeling company. The whole game is the company's portal: a menu, one page at a time, a taskbar. It works the same on a desktop and on a phone.

## Days

- Nine workdays can be played. Day 10, the last one, is not built.
- No clock runs. A day ends when the player has done what it needs and clocks out. Until then the button says what is missing.
- Most days have two or three tasks, and from day 3 on one of them can often stay open.
- Every morning is saved. The player can go back to any of them. That undoes everything after it, except for the drawn tasks.

## Tasks

| Task | What one does |
|---|---|
| Pictures | Pick one of four descriptions |
| Finish the sentence | Type an ending that the machine hasn't guessed |
| Sounds like a person | Two messages, pick the one from a person |
| Lights out | Switch off the light in empty rooms; the numbers say how many people are next door |
| Who is speaking? | Mark each line of a phone call as speaker 1 or 2 |
| Lost property | Put found things into the right box |

- The first three are in every game, because the story needs them. Of the other three, two are drawn when a game starts.
- Every task has four levels, from normal to broken rules. A new task starts at level 1, however late it comes, and no level is skipped.
- Every picture set from day 3 on has a rule that can be learned. After a wrong label the portal shows what it was changed to.
- Answers come in another order in every game. Floors, sentences and messages are partly drawn from a pile. Whatever the story needs always comes.

## Scores

- **Quality score,** on the screen, 0 to 100. Right is +2, wrong is -5, waking somebody up in Lights out is -1.
- A few wrong labels can't be corrected. Each one lowers the best possible score by five, for good.
- **A second number is never shown:** how well the machine knows the player. Right labels and every mail raise it.

## Losing and winning

- **Fired.** A night with a score below 70 brings a notice, unless 70% of the day's pictures were right. One notice a night at most. The third one ends the game, so day 3 is the earliest.
- **Promoted.** The hidden number reaches 260. Only somebody who writes all the time gets there before day 10. The assistant hints at it twice.
- **Stopping it** is the good ending. It comes with day 10.

## Mail

- The player can write to any address inside the company, 20 mails a day. Unknown addresses bounce. No page lists the people: one finds addresses in mails and remarks, or guesses the pattern.
- Mails that the story sends are written by hand.
- **Answers are written by a model.** The game looks for words in the player's mail and gives the model what the character might say, as notes. The model answers what the player really asked.
- **What a character knows** is written down by person and day, in `content/knows/`. The model gets only what is true on that day of that game. Days 1 to 4 are written, later days still lean on the old answers.
- **The game decides what happens, never the model.** If a mail moves the story, that happens when the player sends it. The model is told what has to come across. Words that the player will need, such as an address, have to be in the answer.
- **If a model fails,** two others are asked. If they can't either, the mail stays "not opened yet", the inbox says that the mail is slow today, and it is tried again after one minute, then five, then every fifteen. An unanswered mail never blocks the day. It may be answered the next morning, by whoever has the address then.
- All players together can cost 5 dollars a day. After that, mails wait for the next day.
- Without a model (no key, or in the tests) the handwritten answers are sent as they are. They are going away: replies only from the AI is the feature in work.
- Box 1 always sends the same receipt. No model writes for it.
- Everybody says a thing once. After their last answer of the day they are silent until the next one.

## The assistant

It sits in the corner and comments. "Be quiet" lasts until the next workday, and important lines come through anyway, more of them the later it gets.

## Saves

A game is saved online after every action. The login is an employee number and a password that the portal makes up. Nobody is asked for a real one. Older saves are brought up to date when they are loaded.
