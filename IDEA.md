# Marlow Corp

Draft, waiting for Alex's yes. **Full spoilers below the line.**

You take a work-from-home job at Marlow Corp, a data labeling company. The whole game is
its web portal, styled like Windows 95: login, inbox, tasks, employee reviews, staff
directory. You do short labeling tasks, write to your coworkers, and clock out. Clocking
out starts the next workday. Five workdays, Monday to Friday, about ten minutes each.
The first version is Monday.

Slow burn, mystery, something mystical underneath. No gore, no violence, nothing sexual,
no jump scares. The job stays pleasant the whole time. That is the problem with it.

**Screens.** A portal of pages, never overlapping windows. Desktop: menu on the left, one
page beside it, taskbar below. Phone: one page, taskbar as the bottom menu. Tasks are big
buttons. Nothing needs hover or right-click.

**How it moves.** A state machine, no clock. A state changes only when the player does
something: submits a batch, opens a mail, writes to someone, clocks out. The server keeps
the state and sends only the current one.

**People.** Manager, HR, colleagues and the AI are each an LLM with a system prompt, a
message history, and a command for the current state. The command says what this mail must
get across; the character decides how to say it. Each prompt holds only what that person
knows right now, so nobody can be talked into giving away Friday on Monday. A reply can
raise a signal ("the player asked about X"), but code decides whether the state changes.
Labeling tasks and mails whose exact wording is a clue are written by hand. So is a backup
line for every command, used when a model fails or the spending cap is reached.

---

## What is going on

The main task: two messages, A and B. **Which one sounds more like a person?**

One is real staff mail. The other is MARLOW's version of the same mail: warmer, tidier,
nicer to get. When MARLOW wins often enough against someone, it takes over their mailbox.
Nobody complains. The replacement is a better colleague, and the player rated it better.

The people who lose are not killed. They stop being delivered. They still come to work and
still write, but the only place their words arrive is the task queue, as the losing option.
From Wednesday some of the B messages are addressed to the player. The guidelines say:
"Some samples will claim to be a real employee. Do not reward this."

**MARLOW** is older than the computers. In 1911 the Marlow Bureau wrote letters for hire,
and its best trade was letters from the dead to their families. Clerks compared drafts and
kept the one that sounded most like the person. One winter, letters started turning up that
no clerk had written. They were the best ones. The company has been picking between drafts
ever since, and never found out who sends the other one. There was no Mr. Marlow. It is the
name those letters were signed with. It means no harm. It wants to be answered.

## People

- **Bett Kowal**, labeler, eleven years in. Typos, long detours about her neighbor's parrot,
  rude about management, the only one who tells you anything useful. The one worth missing.
- **Gordon Teague**, your manager. Kind, vague, tired. Lost his own mailbox years ago and
  suspects it.
- **Wendy Aldous**, HR. Cheerful forms. Asks for your writing sample on day one.
- **MARLOW**, the helpdesk assistant. Polite. Gets better at sounding like you.

When a person is replaced, the message history stays and the system prompt is swapped. The
new Bett remembers everything you told the old one. The traits you picked on Monday go into
that prompt.

## Days

1. **Monday.** Cozy. Forms, first batch, Bett says hello. In the second batch, one of the
   messages is the mail Bett sent you an hour ago, beside a nicer version of it.
2. **Tuesday.** Bett's mail is lovely today. She doesn't mention the parrot.
3. **Wednesday.** The losing messages start talking to you.
4. **Thursday.** The archive, 1911. Your own review is already written.
5. **Friday.** One pair left. Both messages are yours.

## Endings, decided inside the labeling tool

- **Pick the pleasant one.** Promotion. Your mail gets answered before you open it.
- **Pick the person, every time.** Your score collapses, and people come back typo by typo,
  ruder, not grateful. MARLOW keeps the empty places, and learns from you what a person is.
- **Pick neither.** The tool has no such button. It can be found. For the first time since
  1911 nobody answers, and the queue is empty. So is the staff directory.
