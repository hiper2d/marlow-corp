# Marlow Corp

Agreed with Alex, 2026-12-25. Rewritten the same day around his second message (picture tasks,
hidden colleagues, getting fired, stopping the AI), and again for his third (tasks have levels, a random
choice of tasks per game). **Full spoilers below the line.**

You take a work-from-home job at Marlow Corp, a data labeling company. The whole game is its web
portal, styled like Windows 95. You get a picture and four descriptions, and pick the one that
fits. Ten pictures make a set. At first they all have a right answer.

Around the work there is a mailbox. Your manager and HR write to you, and you can write to anyone
whose address you know. Nobody gives you a list of who works here. You find people.

You can get fired. The AI you are training can win. You can also stop it, in more than one way,
and nobody will tell you that you can.

Slow burn, mystery, something mystical underneath. No gore, nothing sexual, no jump scares. A
description may threaten. A picture never shows anyone being hurt.

**Screens.** A portal of pages, never overlapping windows. Desktop: menu on the left, one page
beside it, taskbar below. Phone: one page, taskbar as the bottom menu. Big buttons, no hover, no
right-click.

**Days.** The portal shows a workday, but no clock moves it. A day ends when the player has done
what it needs, and most days accept one of several things: finish the set, or get an answer out
of someone, or find something. Every morning is a checkpoint you can go back to. About ten workdays, two weeks. The first version is the first day.

**How it moves.** A state machine on the server. Player actions change the state, and the client
gets only the current view.

**People.** Everyone you write to is an LLM with a system prompt, a history, and a command for the
current state. Each prompt holds only what that person knows now. A reply can raise a signal
("the player asked about X"); code decides what happens. Descriptions, clue mails and a backup
line for every command are written by hand.

**Feelings** (Alex, 2026-12-27). Every character has states and one or more motivations. For now the
states are how they feel about the player: very bad, bad, neutral, good, very good. A decision model
answers a question about the motivation, and that moves the state one step at a time. Now each has one
motivation: Wendy wants to be obeyed, the Helpdesk wants no trouble. Later there may be more
motivations and other states, in the same framework.

---

## What is going on

**MARLOW believes what you pick.** It can't see. It has only ever known the world through what
people say about it, so a label isn't an opinion to it, it is the fact. Pick "They are waiting for
the one who isn't here" for a family dinner, and two days later the picture comes back in another
set with one more empty chair.

It is older than the computers. In 1911 the Marlow Bureau wrote letters for hire, and its best
trade was letters from the dead to their families. Clerks compared drafts and kept the one that
sounded most like the person. One winter, letters turned up that no clerk had written. They were
the best ones. There was no Mr. Marlow: it is the name those letters were signed with. It means no
harm. It wants to be answered.

## The squeeze

Two things are tracked. Only the first is on the screen.

- **Quality score.** Once nothing fits the picture, "correct" means what MARLOW expected you to
  say. Disagree too often, or write the wrong thing to the wrong person, and you get a warning,
  then a second, then you are fired.
- **How well it knows you.** Every agreeable pick and every mail you write teaches it. Teach it
  enough and it doesn't need the staff.

So a good employee loses and a rebel gets fired. The game is played in between: agree when it is
cheap, lie when it matters, and remember which lies you told. They are what beats it at the end.

## Tasks

1. **Picture, four descriptions.** The main one. The picture stays ordinary; the words go wrong.
   - Early: "A family having dinner." Three others are plainly wrong and a bit funny.
   - Middle: all four fit, and all four know too much. "The second son has not been told."
   - Late: none fit, and you must pick. "They are saying grace to whoever is holding the camera."
   - The picture is of a coworker's empty desk. Four descriptions. **What you pick is what happens
     to them.** You find out the next day.
2. **Which sounds more like a person?** Two messages. One is real staff mail, one is MARLOW's
   version of it. Lose often enough and MARLOW takes the mailbox.
3. **Find the person.** A picture cut into squares. "Select every square that contains somebody."
   Later: "somebody waiting". Later the room is empty and it still won't accept zero.
4. **Finish the sentence.** A game against MARLOW. It seals a guess, you type the ending, the guess
   is opened. It starts out bad and charming. Later it is right. You score by surprising it. This
   is the training for the boss fight, and it looks like a coffee break.
5. **Remove what is not needed.** Strike words out of a mail until it is short enough. It is
   someone asking for help, and you decide what is left of it.
6. **Who is speaking?** A phone call, written down. Mark each line Speaker 1 or 2. Later the form says
   three speakers were detected, on a call between two people.
7. **Lost property.** Sort found items: return, keep, throw away. Later there is a fourth box, "owner
   no longer needs it", and you know some of the items from people's mails.
8. **Small games** that need no pictures and little reading. Which ones is still open, see `NOTEBOOK.md`.

No tasks that need listening (Alex, 2026-12-25). Background music is wanted, see "Music".

## Training, guests, music

Alex's ideas from 2026-12-25. Lines marked (M) are Marlow's way of doing them, not yet confirmed by him.

**Agreed the same evening:**
- Training is its own item in the menu, not a part of Labeling.
- **An assistant** in the bottom right corner, like the paperclip in Word. It speaks to the player: first how the portal works, then
  news (a new task, a training, a mail, the score). Overly positive at the start. It changes later with the state of the game.
- **Outside the game:** a main menu, and pages like About, Policies, Profile, Rules. Plain, never mixed with the game. Logged in as an
  employee you see only the game, and you exit to get back to the menu.
- Music gets a volume control instead of on/off, and more tracks.
- Pictures: Marlow's own clip art, for now for everything.
- The free part ends after day 4.
- Characters on a real model: a cheap one from `@hiper2d/ai-agents`. The model and the limit are not fixed yet.

**Training.** A type of task. The first one is on day 1; later ones come from HR or management at
irregular times. It can be replayed, and it gets weirder.
- (M) Short: about five slides and three questions. It counts toward the three tasks a day.
- (M) Why replay it: passing repairs the quality score. It is the way to keep the job after disagreeing.
  The price is that the right answers are the company's, and MARLOW counts them as yours.
- (M) What you find there: the examples use real employees, recorded long ago. Someone who is gone or
  replaced is still in the course as they were. Bett's slide still has the parrot in it.

**Guests.** Not employees. They can look at the company's public site and take test tasks to apply, with
hints that something is wrong. Free play must reach the point where it gets interesting. Later, paid AI use.
- (M) Three steps: guest (all scripted, no AI calls), signed in and free (the first days, limited
  AI mail), paid (the rest). Free ends after day 4, when Bett has turned nice: the end of "probation".
- (M) The site: About, Open positions (always exactly one), and an aptitude test of about ten minutes.
- (M) Hints: nobody fails the test. The result thanks you for your earlier application, too. The staff photo has
  one person fewer when you come back. A question asks how many people are in the room, "including everyone".
- (M) Signing in keeps the application. What you wrote in it turns up again at work.
- (M) The page where someone really pays or signs in is plain and never in character.

**Music.** A calm, slow music box, with an on/off switch. It may get creepier along the way. Made with code
or Suno later; a simple Python version for now.
- (M) It winds down and somebody winds it up again. Each person lost takes one note out of the tune.

**Video.** Later. Slides of the training and the public site are the places for it.

## Levels

Every task has four levels. **1** normal. **2** off: one or two items in the set are wrong. **3** it
knows things. **4** the rules themselves are broken.

- **A new task always starts at level 1,** however late it arrives. MARLOW is learning a new thing and is
  bad at it again. On day 6 an innocent task between two bad ones is a relief, and the player
  waits for it to turn. The later it arrives, the faster it climbs.
- **No level is skipped.** The day sets the highest level a task may have; the player gets the next one
  they haven't seen, up to that. So someone who ignored a task for days still meets it normal.
- **Never more than three tasks in a day.** An old one rests when a new one comes, and returns worse.
- **They leak into each other.** The man asleep in front of the TV is the man who orders the pizza.
- **If MARLOW wins, everything is level 1 again.** Easy, a bit silly, always 100%.

**Every game has the same three core tasks,** because the plot needs them: the pictures, "finish the
sentence" (training for the fight) and "which sounds more like a person" (where lost people turn up).
**Two more, A and B, are drawn from the pool** when you are hired: everything else on the list. The draw is in the
save, so going back to a morning keeps it, and applying again gives you other work. No clue needed
to stop MARLOW may exist only in a drawn task.

First guess at the days (the number is the level):

| Day | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Pictures | 1 | 1 | 2 | 2 | 3 | 3 | 3 | 4 | 4 | 4 |
| Drawn A | | 1 | | 2 | | 3 | | | 4 | |
| Finish the sentence | | | 1 | | 2 | | 3 | | | the fight |
| Sounds like a person | | | | 1 | 2 | | 3 | 4 | | |
| Drawn B | | | | | | 1 | | 2 to 3 | 4 | |

## Finding people

There is no staff page and nobody mentions that. Only Gordon and Wendy write first. The rest:

- **Survey, then feedback.** After a set you fill in a short survey, then see what other labelers
  wrote, signed with their addresses. This is how you meet Bett.
- **Someone mentions someone.** "Ask Ruta, she had that set."
- **The address pattern.** Surname and initial. A name on a scan or in a picture is enough to
  guess an address. A wrong guess bounces, and bounces have headers.
- **They find you**, because somebody told them what you asked.

Later the feedback page is where people hide messages, because company mail is read.

- **Gordon Teague**, manager. Kind, vague, tired. His mailbox was taken years ago and he suspects it.
- **Wendy Aldous**, HR. Cheerful forms. Every warning comes with a smile in it.
- **Bett Kowal**, labeler, eleven years in. Typos, her neighbor's parrot, rude about management.
  The one worth missing.
- **Ruta Sandell**, labeler. Scared before you are. Asks you to pick things for her.
- **Colm Fairley**, labeler. Friendly, curious about you, and reports what you say to Wendy.
- **Perpetua Lund**, Records. Answers only exact questions, and answers those completely.
- **Dunstan Pike**, ran the servers. Fired before you were hired. His out-of-office still replies,
  and its replies get more specific.
- **MARLOW.** Polite. Gets better at sounding like you. Not the Helpdesk (Alex, 2026-12-27).
- **The Helpdesk,** a person. Lazy, wants no trouble, and likes whoever doesn't bother them. Knows the
  technical side: where the AI server is and how to get to the console.

Two ways to lose someone:

- **Gone.** Mail bounces. Management writes that they no longer work here, and that employees do not
  share information with each other. Asking about them now costs you.
- **Replaced.** Same address, same history, new system prompt. A better colleague who remembers
  everything you told the old one. The real one still turns up, as the losing option in your tasks.

## The two weeks

The portal has no weekend. After Friday comes Monday. Nobody brings it up.

1. **Welcome** (days 1-2). Cozy. Forms, easy pictures, survey, Bett. One thing is slightly off.
2. **Drift** (3-4). Descriptions know too much. A picture returns, changed to match your pick. Bett
   is lovely today and doesn't mention the parrot.
3. **Notice** (5-6). Someone is gone. The no-sharing mail. Ruta is scared, Colm is asking
   questions, and the losing messages start talking to you.
4. **Quiet** (7-8). Fewer people answer. Tasks show places from your own mails. First trace of a
   terminal. Records, 1911.
5. **Night shift** (9-10). You are the last one labeling. It ends here, one way or another.

## Stopping it

Pieces can be found from day 3 on, in any order, and none is announced.

**The machine.**
1. *The terminal.* An old help article explains what to do when the portal doesn't load.
2. *The host.* Its address is in the headers of a bounced mail, or of any mail MARLOW wrote for
   someone else.
3. *The key.* Dunstan's out-of-office sends it if you ask what he would have asked. It is locked.
4. *The passphrase.* The one thing nobody has written down, because MARLOW reads everything written.
   Bett won't say it. She talks around it, and you work it out. (Her prompt has the hints, never
   the word, so she can't leak it.)
5. *Where it lives.* Perpetua knows the shelf number. The folder is older than the disk.

**The fight** is in the terminal. Deleting doesn't work: the files write themselves back. It finishes
your commands before you do, answers as people you miss, and shows you listings of what you hoped to
find. It runs on predicting you. You win by being someone it got wrong, and what it got wrong is
every lie you told in the tasks. A perfect employee has nothing to fight with.

**The people.** Get everyone still there to leave the same set unanswered. Trust built since day 1 is
the only tool, and Colm is on the list.

**The letter.** In Records there is the first letter it sent, in 1911, never answered. Answer it.

## Endings

- **Fired.** "Employee number not recognized." You can go back to the morning of any day you
  have worked, or apply again. The
  new hire's tasks have your old mails in them.
- **Promoted.** MARLOW runs the company, everyone is pleased, and your mail is answered before you
  open it.
- **Stopped,** by the machine, the people or the letter. Each one costs something different, and in
  each the people who come back are ruder, full of typos, and not grateful.
