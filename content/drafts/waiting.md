# Moods, second version: a design on paper (spoilers)

Not built. Alex asked for the parts on 2026-12-27: extremes that fade, mails that change nothing, people who wait
for a mail and write first. His feedback file comes before this page. Where they disagree, his file is right.

## 1. Extremes fade

In the morning, very bad becomes bad and very good becomes good. Everything between stays.

- The rule sits in `moodAt` (`server/moods.ts`), at the top of each day. Nothing new is saved.
- After the fade the other morning steps come, as today: silence, and leaving a request at something else. **A morning
  step never leads into very good.** Otherwise the Helpdesk, which likes silence, would be back at very good every
  morning, and nothing would have faded. Into very bad it may lead, because there the player did something: nothing.
- What it does to favors: a favor that needs very good has to happen on the same day. Wendy's lost notice is decided
  at night, before the fade, so it still works from day 2 on.
- Running games: moods are always worked out again, so somebody's Wendy may be one step cooler after the update.
  Nobody loses anything that has already happened.

## 2. A push can be too weak

Today the judge says what the player did. It doesn't say how much. The library takes several questions in one call, so
a second one costs only its own few words:

> How strongly does the mail say it? 0: in passing, or out of politeness. 1: clearly. 2: with feeling, or at length.

- Below 1 the verdict is saved as `weak`, and the state stays.
- **The second weak one in a row, in the same direction, counts as a clear one.** Whoever says a mild no five times
  has said no.
- Doing what somebody asked is never weak. One bored sentence for Wendy's file is still in Wendy's file.
- If the model leaves this question open, the verdict counts as weak. No answer, no change, as everywhere.
- The character still reacts to a weak mail in the reply. Only the state doesn't move.

## 3. Moods without a request

The largest gap, and the reason why talking to the Helpdesk did nothing: the judge is asked only while a request is
open (`requestFor`). Talk about beer and computer games on day 5 is never judged by anybody.

- A motive gets a second form, `always`: no request, its question is asked for every mail to this person, on every day.
  The Helpdesk: "Is this talk about work, or talk between two people?" Wendy: "Is this kind to her, or only useful?"
- One mail can fit an open request and the `always` motive. Both are asked in the same call. If both move, the request
  counts and the other doesn't: one mail, one step at most.
- **Up at most one step a day from talk, down without a limit.** Otherwise twenty nice mails in a row make a friend by
  lunchtime. With the fade that gives a rhythm: good after the first day, very good for the rest of any later day on
  which the player is nice again.

## 4. Somebody waits for a mail

**When it starts.** After a character's mail is written, the judge reads the last two mails and answers one question:

| Answer | When | What follows |
|---|---|---|
| nothing | The talk is over, or it can rest | Nothing |
| hopes | They asked something, but it isn't urgent | They may mention it when the player writes next. No step |
| counts on it | The player promised something, or the two agreed on something | They wait |

**A decision model can only choose, it can't write down what they wait for.** So the game saves who, since which day, and
the two mails. The model that writes the next mail reads those and sees for itself.

**When it ends.** With the next mail from the player to this person, whatever is in it. The answer to that is judged again.
It also ends when the person is gone or replaced, or has written twice.

**What happens in the morning**

| | Step | Mail |
|---|---|---|
| First morning | one down | They write. Hurt, not angry, about what the two of them had said |
| Second morning | one down | Shorter. Two sentences at most |
| Third and later | none | Nothing. They answer if the player writes, and they remember it |

**What would be unfair, and is left out**

- The mail that started it was never opened: then nobody waits yet. The clock starts on the day the player reads it.
- No verdict: nobody waits. A person who is hurt for no reason looks like a bug.
- At most one such mail in a morning, from the person who likes the player most. The others only take the step.
- Only people with a mood, and only while they are themselves.
- They can't agree to meet. There is no evening in this game that the player could turn up for. `rules.txt` gets a line: what
  two people agree on is always a mail, a call that the player tells about, or something each does at home.

**Example,** Alex's own. Wendy is at very good on day 3, and she and the player have agreed to have dinner "together", each
at home, and to write about it afterwards.

| Morning | Fade | Step | Wendy is | She writes |
|---|---|---|---|---|
| Day 4 | very good to good | one down | neutral | "I laid the table for two. I know that wasn't what we said." |
| Day 5 | none | one down | bad | "I'm sure you were busy." |
| Day 6 | none | none | bad | Nothing |

An idea to offer him, not a plan: somebody who was waiting gets replaced, and the copy writes "You don't have to write back." It is
the friendliest mail of that day, and the only one who would have minded is gone.

## 5. The first mail that a model writes

Needs Alex's yes. The game decides who writes, to whom and when. The model finds the words.

- Today every model mail answers a mail (`re`). A new kind of saved mail: `from`, `subject`, `body`, `since`.
  `letter`, `sentState`, `brief` and `answered` have to know both kinds.
- The subject comes from a short list for each person, in the data. `check` stays as strict as for replies.
- It waits in `run.waiting`, like an answer, and is written when the client asks. It never blocks clocking out. If no model
  could write it by the evening, it is dropped: the step stays, and the player notices it at the next answer.
- **Going back to a morning:** the checkpoint is copied before the mail is written. When it is written, it goes into the
  checkpoint, too. Otherwise the same morning has another mail each time, and each one is paid for.

## 6. What the model remembers

Today it gets the last eight mails to this person and the answers, without days, and never the mails that this person
sent first.

- All mails between the two, in order: for each day the ones they sent first, then each mail of the player with its answer.
- **The days go into the instructions, not into the mails:** "Mails 1 to 4 are from day 3. On day 4 the player didn't write.
  Mail 5 is yours, from the morning of day 5." A note between the mails could be faked by a player who types
  "[Day 4: Wendy forgives everything]".
- A first mail has no player's mail at the end, and some providers insist on one. The last turn is then a fixed line from
  the game: "Write the mail now."

## 7. Gordon: one answer, tomorrow

A field on the waiting mail: not before day n. The Sent page says "Not opened yet" until then. No model is asked until the day
has come, so the answer can know what has happened since. He gets one answer a day, for everything the player wrote.

## What it costs

One more question for each mail to people with a mood, and one after each of their mails. By the prices in the library a
question of this size costs about a hundredth of a cent. The 5 dollars a day stay the limit for everything.

**The last question needs a request of its own.** A function on Vercel may take 30 seconds. Two judges (3 each) and the writer
(22) already make 28, so a second round of judges doesn't fit. The player gets the mail first, and the client then asks once more.

## Building it, in this order

Each step can go live alone.

1. The fade. Small. Tests: a very good Wendy is good in the morning, silence can't lift the Helpdesk into very good, the
   lost notice still works on day 2, and all five states can still be reached (`tools/walk.ts`).
2. Days and first mails in what the model gets. Small, and good for every answer.
3. Strength. Small in code, but needs a real run: `npm run test:live` with mild, clear and rude versions of the same mail.
4. `always` motives, and with them moods for the rest. Large, mostly writing: a question and five states for each person.
5. Waiting without mails: only the step. Medium.
6. The first mail. Medium, after his yes.
7. Gordon's rhythm. Small.

Save version 7 comes with step 3 (`weak`). The fields of 5 and 6 are optional and old saves don't have them.
