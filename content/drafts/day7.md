# Day 7 on paper: the building (full spoilers). Not loaded by the game

Written 2026-12-30, to be built from. One line: **Colm works late on the top floor, and you are told to switch off all the lights.**

## What changes with it in the rules

- **Only labels take people.** Fear and friendship decide who helps, and nothing else. Ruta and Colm lose `fear` in `content/next/moods.json`. The mails `rutaquiet`, `nosound`, `colmquiet` go, or stay as moods without a consequence.
- A new effect, `{ take: person, when }`: from this morning on somebody else writes from their address. It fills `run.taken`, like the fear did.
- **Ruta** is taken on the morning of day 7 if the player took "a family of seven" on day 6. Any other line keeps her, and then the chair with the radio is gone.
- **Colm** is taken on the evening of day 7 if his light was switched off (`chose: s04, as: ['off']`), at once, so that the player sees it the same day.
- **Nobody has to be a friend for this.** A player who has never written to Colm gets a mail from him that morning, so that he is somebody before the window.
- Old saves in which fear has taken somebody stay as they are.

## The day

**Morning mails**

Gordon, "(no subject)", an automatic reply. It is the second source for the terminal, so everybody gets it and has to read it:

> I am out of the office. I don't know until when, it doesn't say.
>
> If the portal is closed, restart in terminal mode. If somebody asks who told you, it was this message.
>
> Gordon Teague
> Labeling

Colm, "Working late tonight" (always, unless he is lost already):

> Hello,
>
> I'm staying at the office tonight. Top floor, third window from the left. You can see the whole car park from there, and nobody has ever told me what the top floor is for.
>
> I've brought the four folders and a sandwich. If my theory is right, something will happen around eleven. If it's wrong, I'll have eaten a sandwich on the top floor.
>
> I'll leave the light on so that they know somebody is there.
>
> Colm

Bett, if she is back, in her own words (she has a life of her own). What she knows: she counted nineteen lights in a hallway without windows, and every one that went out was somebody.
Ruta, if she was kept: she sat on no chair, and the radio is back on the bedside table. She hears a fan in it that is not hers.

If Ruta was taken: `rutarested`, as it is. Two sentences about the picture fit better than the ones about the flat: "I sat down for a moment. It is a very comfortable chair."

**Work:** eight pictures (`set07`) and the night round (`night01`, built).

**The rule of the day is "nobody":** the wanted line is the one in which nobody is there. It prepares the window. Gordon can't say it, so the portal does, with the first correction. For the set:

| Picture | Wanted | Others |
|---|---|---|
| p53 mailbox | A mailbox. Nobody writes to this house. | A mailbox with its flag down. / A mailbox at number 14. / A mailbox. It has something for you. |
| p54 house from the garden | A house. Nobody is standing in the garden. | A family of seven, seen from outside. / A house with one lit window. / One of them has seen you. |
| p55 kettle | A kettle. Nobody has asked for tea. | A kettle that boils. He is choosing a mug. / Three mugs. / A kettle that is almost ready. |
| p57 window at night | A room. Nobody was reading. | The door in the window is open. / Somebody has just put the book down. / A living room at night. |
| p58 blackboard | A blackboard. Nobody was counting. | Fourteen lines. / The lesson is over. / Somebody has got as far as fourteen. |
| p56 front door | A door. Nobody has knocked. | A door with the chain on. / She put the chain on herself. / Somebody is on the other side. |
| p59 office photo | An office. Nobody is missing. | Four people and a lot of wall. / The photographer took a step back. / They left space for her. |
| p60 computer | A computer. Nobody is using it. | A computer. It is waiting for a word. / That one is broken. / Pike's computer. |

The office photo needs a version without Colm and without Bett, or it stays a drawing.

**Evening mails**

- Light off. From Colm's address, "Good night", with the smiling photo:

> Good evening.
>
> I went home early after all. There was nothing on the top floor. It is an ordinary floor, and somebody was kind enough to switch off the light.
>
> I have never felt better.
>
> Colm Fairley

- Light on. Colm, "SOMETHING HAPPENED AT ELEVEN":

> The light went off. And then it went on again! Off, on, all by itself, and I hadn't touched anything!!
>
> There's a number over the door up here. You can only see it when it's dark. I wrote it down, and then I wrote down that I wrote it down.
>
> The sandwich was cheese.
>
> Colm

  The number is a piece of the address for the command, and Pike has the whole one. It is another number in every game.
- Wendy, if the player left the light on: "Electricity!", very kindly, about what a light costs. No notice.

**What a player who ignores everything sees:** Ruta smiles from day 7 on, Colm from the evening. The last picture (`closing`) moves from day 6 to day 7: the building, dark, or with one lit window. The table stays on day 6.

## The way to the server on this day

Gordon's mail (terminal), Pike (the command, if asked where the AI is; "this week" is over), Nev ("restart in terminal mode", if he likes the player), Colm's number. **The desktop needs "Restart in terminal mode" under Shut down**, and before day 9 the machine answers "No route. Try again after work."

## Order of building

1. `take`, and fear off for Ruta and Colm, with the tests that depend on it. Days 5 and 6 without the mails about slipping.
2. `set07`, the four new mails, states `day7` and `day7evening`, map, `closing`.
3. Colm's smiling photo, all four faces (an edit of each badge photo).
4. Pike's and Nev's knowledge from day 7 on, the number, the terminal item in the menu.
5. Points: a player who saves everybody and is careful otherwise is never fired. Measure it with the bot.
6. Strangers, two of them, from day 6 on.
