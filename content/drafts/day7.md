# Day 7 on paper: the building (full spoilers). Not loaded by the game

**Built on 2026-12-30, steps 1 to 5.** What the game does is in `docs/`. Still only here: the morning of day 8 for Colm, and his number as a second source for the command.

Written 2026-12-30, to be built from. One line: **Colm works late on the top floor, and you are told to switch off all the lights.**

## What changes with it in the rules

- **Only labels take people.** Fear and friendship decide who helps, and nothing else. Ruta and Colm lose `fear` in `content/next/moods.json`. The mails `rutaquiet`, `nosound`, `colmquiet` go, or stay as moods without a consequence.
- A new effect, `{ take: person, when }`: from this morning on somebody else writes from their address. It fills `run.taken`, like the fear did.
- **Ruta** is taken on the morning of day 7 if the player took "a family of seven" on day 6. Any other line keeps her, and then the chair with the radio is gone.
- **Colm** is taken on the morning of day 8 if his light was switched off (`chose: s04, as: ['off']`). Nobody changes in the middle of a day, the mail code counts in days. On the evening of day 7 he still answers, and he is sitting in the dark: he can't find the switch, he can't see his watch, he hears that somebody is tidying his folders.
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

**The rule of the day is "nobody":** the wanted line is the one in which nobody is there. It prepares the window. Gordon can't say it, so the first correction does. The set is `content/next/sets/set07.json`.

The office photo needs a version without Colm and without Bett, or it stays a drawing.

**Evening mails**

- Light off. Nothing from Colm. Nev, "Top floor", because somebody has to say it plainly:

> The light on the top floor went off at eleven. That was you, it says so in the log. It also says that Fairley hasn't logged out. He logs out at six every day, and then he comes back because he has forgotten his sandwich box.
>
> I went up. It's dark, and I couldn't find the switch. There isn't one.
>
> Nev

  And on the morning of day 8 from Colm's address, "Good morning", with the smiling photo:

> Good morning.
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

**What a player who ignores everything sees:** Ruta smiles from day 7 on, Colm from day 8. The last picture (`closing`) moves from day 6 to day 7: the building, dark, or with one lit window. The table stays on day 6.

## The way to the server on this day

Gordon's mail (terminal), Pike (the command, if asked where the AI is; "this week" is over), Nev ("restart in terminal mode", if he likes the player), Colm's number. **The desktop needs "Restart in terminal mode" under Shut down**, and before day 9 the machine answers "No route. Try again after work."

## Order of building

1. (done 2026-12-30) `take`, the night round, `set07`. In no day yet.
2. In one commit, because without day 7 nothing would be at stake on days 5 and 6: the mails, states `day7` and `day7evening`, map, `closing`, and fear off for Ruta and Colm, with the tests that depend on it and without the mails about slipping.
3. Colm's smiling photo, all four faces (an edit of each badge photo).
4. Pike's and Nev's knowledge from day 7 on, the number, the terminal item in the menu.
5. Points: a player who saves everybody and is careful otherwise is never fired. Measure it with the bot.
6. Strangers, two of them, from day 6 on.
