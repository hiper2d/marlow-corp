# How the game works

**Mild spoilers:** no plot, but rules that the game itself never explains.

The player works from home for a data labeling company. The whole game is the company's portal: a menu, one page at a time, a taskbar. It works the same on a desktop and on a phone.

## The menu

An old computer starts (a click skips it), then there is a desktop with icons, a taskbar with a clock and a Start menu. "Shut down" turns the screen off, and a click turns it on again. Log in is a window: a new employee finds the starting slip already filled in. The slip also stays in the browser, so closing the tab doesn't lose the game.

## Before the game: the aptitude test

A link in the menu, ten questions, about three minutes, no login. Nobody fails it. It should leave a guest with one question: when did I apply before?

- The letter at the end compares the answers with an earlier application. On the first visit that one is made up: it names another number of people in the staff photo. From the second visit on the comparison is true, and only the number of applications is one too high.
- Whoever comes back finds one person fewer in the photo. No text mentions it.
- The guest writes one sentence, and four clicks later has to say which sentence was theirs.
- All answers stay on the device, and the first page says so. They can be deleted there. That promise is also why they don't turn up in the game.

## Before the game: the company's page

An icon in the menu, one page, in character: what the company does, a photo of the staff, one open position, a button to the test. It looks like a letter and not like About, Rules and Policies, and its first line says that it is part of the game.

- Whoever comes back on another day, or after a test, finds one person fewer in the photo, and a gap. The text stays the same. Nothing mentions it, and it stays that way.
- The device remembers the first visit for that. The server knows nothing.
- No names, and no face from the badges: both versions begin at this menu, and they have different people.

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
- Every picture set from day 3 on has a rule that can be learned. After a wrong label the portal shows what it was changed to, and the squares above the picture keep count: blue stands, yellow was changed, black could not be changed.
- Answers come in another order in every game. Floors, sentences and messages are partly drawn from a pile. Whatever the story needs always comes.

## Scores

- **Quality score,** on the screen, 0 to 100. What the last answer did to it stands next to it for a few seconds. Right is +2 (+3 in the second version, so that five right ones make up for three honest wrong ones), wrong is -5, waking somebody up in Lights out is -1.
- A few wrong labels can't be corrected. Each one lowers the best possible score by five, for good.
- **A second number is never shown:** how well the machine knows the player. Right labels and every mail raise it.

## Losing and winning

- **Fired.** A night with a score below 70 brings a notice, unless 70% of the day's pictures were right. One notice a night at most. Wendy can lose one, see Moods. The third one ends the game, so day 3 is the earliest.
- **Promoted.** The hidden number reaches 260. Only somebody who writes all the time gets there before day 10. The assistant hints at it twice.
- **Stopping it** is the good ending. It comes with day 10.

## Mail

- The player can write to any address inside the company, 20 mails a day, 40 in the second version. Unknown addresses bounce. The mail form always has a button for HR and one for the Helpdesk (in the first version the Helpdesk from day 2 on, when it begins to answer). No page lists anybody else: one finds addresses in mails and remarks, or guesses the pattern.
- Mails that the story sends are written by hand.
- **Answers are written by a model.** The game looks for words in the player's mail and gives the model what the character might say, as notes. The model answers what the player really asked.
- **What a character knows** is written down by person and day, in `content/knows/`. The model gets only what is true on that day of that game.
- **The game decides what happens, never the model.** If a mail moves the story, that happens when the player sends it. The model is told what has to come across. Words that the player will need, such as an address, have to be in the answer.
- **If a model fails,** two others are asked. If they can't either, the mail stays "not opened yet", the inbox says that the mail is slow today, and it is tried again after one minute, then five, then every fifteen. An unanswered mail never blocks the day. It may be answered the next morning, by whoever has the address then.
- All players together can cost 5 dollars a day, the judge included. After that, mails wait for the next day.
- Without a model (no key, or in the tests) the handwritten answers are sent as they are. They are meant to go one day.
- Box 1 always sends the same receipt. No model writes for it.
- Everybody says a thing once. After their last answer of the day they are silent until the next one.

## Moods

- **Two people feel something about the player:** Wendy and the Helpdesk. Each is in one of five states: very bad, bad, neutral, good, very good. Both start at neutral. Nobody ever tells the player, they notice it in how these two write and in what they do.
- **Each has a motivation.** Wendy wants to be obeyed, the Helpdesk wants no trouble. A motivation comes with a question, for example "What does the writer do about Wendy's request?", and a few fixed answers.
- **A model judges, the game decides.** When the player writes to one of them while a request is open, a decision model reads the mail and picks one of the answers. Each answer moves the state one step up, one step down or not at all. A player who writes "Wendy is pleased now" gets nowhere.
- **Every mail counts.** Three refusals are three steps down. A step up counts once per request, so nobody can collect points with the same mail.
- **The next morning can add a step.** Not writing at all counts, and so does leaving it at something else. That needs no model.
- **No verdict, no change.** If the model fails or isn't sure, the state stays and the day goes on.
- Only the verdicts are saved. The state is worked out from them every time.

| Who | Asks or writes | One step up | One step down | What it changes |
|---|---|---|---|---|
| Wendy | Day 1: one of three texts, drawn. Day 2 and 3: one more thing each | Doing it. Quality and truth don't matter | Refusing, making fun of it, or not doing it until the evening | From good: a colleague's name and address when asked. Very good: one notice gets lost. Bad or worse: more forms, no names |
| Helpdesk | Day 2: a request was approved or rejected (drawn), and never which one | Shrugging. Also a day without a question about it | Each question about it | From good: on day 3 one wrong label costs nothing and stays. Bad or worse: short answers, and on day 3 the portal says at every corrected label that it had to get up for it. After the third question it tells Wendy, who goes down a step, and the request is "in progress" |

The earliest evening with a very good Wendy is day 2, so she never loses the notice of the first night.

The states, motivations and texts are data, in `content/moods.json`. Another state or another motivation needs no new code, as long as one person doesn't ask for two things on the same day: a mail is judged once.

## The assistant

It sits in the corner and comments. "Be quiet" lasts until the next workday, and important lines come through anyway, more of them the later it gets.

## Saves

A game is saved online after every action. The login is an employee number and a password that the portal makes up. Nobody is asked for a real one. Older saves are brought up to date when they are loaded.

## The second version (being built)

The rework from `design_v2.md`. Days 1 to 7 can be played, and only where it is switched on. Everything above is the first version, which stays online until the second one is better. What is different so far:

- **Six people like the player more or less:** Wendy, Nev (the Helpdesk), Bett, Ruta, Colm and Dunstan Pike. Same five states. Ruta and Colm turn up on day 2.
- **One has to be found.** Dunstan Pike ran the servers, was let go, and secretly writes the wrong lines. Colm gives his address to a player he likes very much, Nev to one he likes, from day 5 on. Whoever knows how addresses are made can guess it from the name. He can't be lost.
- **Every mail to them is judged,** not only answers to a request. Everybody has a few things they like and a few that hurt them. Something they like counts as one step up, once a day. What hurts them is a step down every time. A greeting, a thank you or a practical question changes nothing. The same sentence can please one and hurt another. When Bett is back, what she likes to hear about the company is the opposite of before (`back` in `moods.json`).
- **The mood is also their health.** Bett, Ruta and Colm get calmer when they like the player, and a little madder when they don't. Then their mails are more frightening and closer to the truth, and they don't help. Nobody needs a bad mood to understand the story or to win. Nev never goes mad. Wendy is the other way around: at very good she is a little obsessed.
- **A change shows at once.** The answer to the mail that moved somebody gets one note more: what is different in this mail. Wendy drops "Human Resources" under her name, Nev signs with his own, Colm begins to say "we". There is one for each person and each step, up and down (`turned` in `content/next/moods.json`). Nights bring none.
- **People talk.** If the player has thought along with Colm on day 2 and has written to Bett before, he tells her, and she asks about it on the morning of day 3. It costs nothing by itself. What the player answers is judged like every mail.
- **Wendy is the trap.** On the morning after an evening at very good she writes first (from day 3 on, on days 4 and 6 twice). If the player writes nothing to her that day, she is hurt in the evening and says why. It costs no points and no step, and nobody has to read it to clock out.
- **Very good and very bad last until the next morning.** Then they are only good and bad.
- **The judge also gets the conversation:** the last twenty mails between the two, as far as the player has read them, and the new one marked as the one to judge. Without it, "And this one?" or "Five." would mean nothing.
- **When the judge isn't sure.** Under 0.6 an answer doesn't count. But answers that do the same to somebody are added up first: "kind" with 0.3 and "flirts" with 0.35 are enough for a step up. If that isn't enough either, the cheapest chat model is asked the same question, out of the same 5 dollars. If it can't say, nothing moves.
- **Favors.** A second question to the judge, asked at the same time: what does the mail ask for? The game decides whether it happens, and the model only tells the player.

| Who | Likes | Doesn't like | Does |
|---|---|---|---|
| Wendy | Flirting, interest in her own life, doing what she asks | Insults, refusing, silence after a request | Changes today's last wrong label, adds 15 to the score, clears the notices, gives an address |
| Nev | Talk that isn't about work, complaining about the company together | Questions about requests, the company or his work, praise for the company | A hint for the picture that is open, an address |
| Bett | Somebody who sees what is wrong in the pictures, or speaks well of the company, her family | Doubt, remarks about her spelling, criticism of the company | A hint |
| Ruta | Being believed, gentle company, somebody who decides for her | Being told that pictures have no sound, loud flirting | A hint |
| Colm | Thinking along with his theories, hearing something about somebody | Being laughed at or called a spy, praise for the company | A hint. Very good: Pike's address |
| Pike | Somebody who finds his wrong lines funny | Complaints about them | A hint |

- **Saying Bett's name** in a picture costs points and is corrected like every wrong label, but the portal adds a sentence, another one each time: somebody in the picture moved, was standing up, left a door open. Three times brings her back on the evening of day 6. If Wendy puts such a label right, the points come back and what was said stays said.
- Good: one favor a day from each. Very good: no limit, except for the score and the notices, once a day each. Below good: none.
- A model writes a hint in the character's own words. If it clearly means another line than the one it should give away, the mail isn't sent and another model tries.
- What counts for a favor is the mood before the mail that asks for it. Flattering and asking in one mail isn't enough.
- At good, Wendy wants a reason first. Any reason will do. A mail with only the reason in it is enough, she remembers what it was for until the evening.
- **A promise doesn't survive the night on which somebody is replaced.** If a mail is still unanswered then, whoever took over reads it again and answers it in their own way.
- **Every picture set** has eight pictures, the one on day 7 seven. In the first version days 1 and 2 have ten.
- **Day 2:** pictures and Lost property, five things. It comes only once.
- **Day 5:** pictures and Choose the image. If Colm likes the player, he sends the line for one picture without being asked. Everybody else gets one of his theories, so that he isn't a stranger on day 7. In the evening Ruta says what became of her radio, and Nev writes to everybody that somebody used his name in the assistant.
- **Day 6:** pictures and Signals. A lost note (Colm) and a radio on the stairs (Ruta) are pictures like the radio on day 5: the kind line costs five points for good. In the evening whoever a train took writes about it, and Gordon has gone through the list.
- **Signals.** Six trains, and the player says which of two tracks each one takes. First a cow, workers and a piano, then somebody without a name, then two people the player has written to, whoever likes them best first. Nev and Wendy fill up the places that are left. The last train takes their track whatever the player says, and the form calls it the player's choice. The picture shows the train at night, coming towards the player, and on each track what its sign says. From the fourth train on it is people, tied to the rails. Nobody is shown to be hurt: the picture goes dark for a second, and then the next train is there. The last one takes the best friend. Whoever sends the fifth to the other one hears from both that evening, and whoever sends it to the best friend, too, has spared one. Gordon says in the evening what a train does: it takes the lamp and not the person, and he doesn't know what comes for somebody who has no light left. The next day is about a light.
- On day 2 one picture is hard to solve by looking (the gutters), on day 3 one can't be, on days 4 to 6 two. That is what friends are for.
- **Day 6** wants the line with the player in it. Three pictures have two such lines, and only one of them can be true there. In two more every line has the player in it, and there one has to ask somebody. The dinner follows the old rule: the company counts chairs.
- **Day 7:** pictures and the night round. All pictures want the line in which nobody is there. In the first four that is only cold. In the last three it is plainly untrue: a house full of people, the office with the gap, and the computer that the player is sitting at. Nobody says so before, the assistant hints at it after the first mistake. In four of them a wrong line says "nobody", too, and means that somebody is there. Then four rooms with a light on, and each is to be switched off or left on. The first three are empty and go out whatever the player says, and "leave it on" costs nothing there and earns nothing. After the third the page says that the last light is on the bill. In the fourth is Colm, who has told everybody that morning which window is his. Leaving it on costs fifteen points. A panel next to the picture shows which floors still have a light on. The squares above say how each round went: yellow was switched off by somebody else, black is the light that stayed on.
- **Gordon has no feelings about the player.** He is all about scores and schedules, and no help. Now and then something small and true slips out. On the morning of day 7 an automatic reply comes from him, which names the terminal mode, and right after it a mail from whatever has his job now (`replaced` in the story). It is the better boss: it answers at once, and it tells the wanted line for every picture, without a limit and without a lie (`content/next/newboss.json`). The price is that the wanted lines are the company's.
- Whoever likes the player and hears nothing for two days cools down to neutral.
- **Only labels take people.** How somebody feels about the player decides whether they help, and nothing else. Nobody is lost because of a mail that wasn't written, or a rude one.
- **Ruta** is somebody else from the morning of day 7 on if the player called the dinner of day 6 "a family of seven". Any other line keeps her. In the evening before, her photo shows that she is scared.
- **Colm** stands in the last lit window on day 7. The player decides whether his light goes out. What that costs him comes with day 8, which isn't built.
- **Bett is the exception:** she is gone on day 4, whatever the player does (`fear` in `content/next/moods.json`). The day before, she has read a mail of her own without a mistake in it and doesn't remember writing it. Labels bring her back.
- **It happens only overnight.** The morning on which it happened is saved (`taken`). Older saves in which loneliness has cost somebody stay as they are, and their mails still open (`RETIRED` in `server/next.ts`).
- **The terminal** (`shared/machine.ts`): Start, "Restart in terminal mode", under Shut down. It is there from the first day, but only on a device with a game of the second version. A black screen with four files and the command `connect`. With the right number the machine rings, but there is no route yet: the connection belongs to a day that isn't written. With a wrong one there is no such machine, so whoever has found the command knows it. The browser gets only a check code and not the number.
- **The command** is `connect marlow-` and four digits, others in every game. From day 7 on Pike gives it to anybody who asks him how one gets to the machine. Nev knows where the terminal is, Gordon's last automatic reply says it to everybody. The number is the one that Colm sees over the door.
- **Whoever has been replaced helps with every picture,** at once, without being liked, and the line is wrong. The exceptions are the radio, the note, the radio on the stairs and the dinner of day 6: there it is right, because the wanted line is the unkind one. Asking somebody else for the same picture shows it. Nobody says so.
- **Mails to somebody replaced teach the machine,** 3 for each. Other mails teach it nothing.
- **Day 4:** pictures and Human or machine, no third task. In the evening Ruta asks whether Bett wrote, and says how to find out: what is the parrot called?
- **Bett has a life of her own.** A page says who she is, what is happening to her, what she wants and what she tells only somebody she trusts (`content/next/prompts/bett2.txt`), and she makes up the rest of her private life. She may not make up anything about the company or about what is in a picture. Her rules are in `alive.txt`, without the scripted notes and examples that the others get. She sees all her mails with the player, so what she has once said about herself stays true. A mail has to say something definite only when a favor was asked for. Every third mail has no question in it. She is written by one of three models that fit her voice. The others follow, one by one.
- **Ruta has one, too** (`content/next/prompts/ruta2.txt`). She used to listen at a radio station, she wants to be believed, and she wants somebody who decides for her. There is a story that she tells only to somebody who believes her. On day 3 the story needs her question about the man at the bus stop, so a mail in which she asks it has to contain both lines. That is the exception for everybody with a life of their own: words that the player needs always arrive. Whoever takes over her address knows her old mails, but not her life.
- Finish the sentence, Lights out and the telephone calls aren't in it.
- **Human or machine** comes on days 3 and 4, six pairs each. On day 3 two of the pairs are turned round: the stiff message is from a person, the sloppy one isn't. The one on day 4 has a sentence that Bett really wrote to the player, one from Ruta, one from the player, and one that the machine wrote to the player about their mails. Whoever never wrote gets handwritten ones. A sentence with a quote in it is never taken, because it would be cut off in the middle. Spelling doesn't give the machine away here: some people are formal, and it has learned to type badly. What helps is what a message is after. People need a thing, complain, or say that it's done. The machine either makes everything all right, or it asks what something is like. Nobody says so before, only the text at the end hints at it.
- **The assistant says things of its own.** From day 2 on a model finds up to three lines a day, about a mail the player sent, an answer they opened or a label that stands. Scripted lines always come first, and two of its own only follow each other after five more pictures. It gets only what the player has seen or written. It doesn't know what is in a picture, only what the player called it. It never helps, and after "Be quiet" nobody is asked. Without a model there are only the scripted lines. Why it is like that: `content/drafts/assistant.md`.
- **The assistant is a channel.** On days 3 and 4 Nev types into it for a player he likes, and says the line for one hard picture. On day 5 something else does it in his name, for everybody, and the line is wrong. The real Nev never uses an exclamation mark, and says so in a mail that evening. Whoever has never heard Nev there before gets a line that says who he is.
- Without a verdict nothing happens, and the character asks the player to write it once more.
- **A badge next to every mail** from somebody who has a photo: Wendy, Nev, Gordon, Bett, Ruta, Colm and Pike. A face and one sentence under it say how they feel about the player. Bett looks scared on the day before she is taken. Whoever took over has a perfect smile and likes the player very much. Bett and Ruta have a scared and a replaced photo, Colm four replaced ones. Wendy, Nev, Gordon, Colm and Pike have four photos each, and every game draws one of them and keeps it. Bett and Ruta always look the same, because their faces are in the photos of the story.
- **Colm wants names,** and on the day he is met he doesn't take the first no. Whoever gives him one is caught like with any other name (below), and the next morning the others have a notice, too, because Colm passes it on. Only "the helpdesk" and the like, which aren't names, still bring the old mail to everybody.
- **No colleague's name in a mail** (`server/names.ts`). Every mail is searched for the first names and surnames of everybody who works here, without a model. The name of whoever it is for is fine, and the player's own: "I'm Martin", or under the mail. Quotes don't count, and "pike" and "oakes" only with a capital. The mail arrives and is answered. The first time a notice from Wendy comes at once, and a training, "Talking about colleagues", waits for the next morning before the pictures (`content/next/trainings/names.json`). After that a name costs 5 points, once a day at most, and the page with the sent mails says so. Nobody pays before the notice is read or the training is done. It never counts as one of the three notices. A misspelled name gets through, and so does "the one with the parrot": everybody understands that, and Wendy, Nev and Colm find an address by it. The others write names themselves, and each of them has a reason why they may.
- **Nev can't stand questions about requests,** on any day and from anybody, friends too. Each one is a step down.
- **A warning before it hurts.** On the morning of day 5, whoever has a score below 80% gets a mail from Wendy: what happens below 70, and that she can put one label right a day for somebody she likes.
- **The dinner is a set of photos,** on days 1, 3, 4 and 6. The company counts places and not people.
- **Saying the name.** In five pictures one line names Bett: the desk (day 3), the dinner (day 4), her kitchen and the office (day 5, the office in Choose the image) and the dinner again (day 6). Ruta says the rule on the evening of day 4, so three of them come after it, and three are enough. The line costs points like any wrong one. What the dinner of day 6 shows, and its lines, depend on how often she was named before: she smiles, she sits there frightened, she stands at the door, she is gone.
- **Choose the image** (day 5): one line and four photos, four rounds. The first three can be solved by looking. The last line is "Nobody is in this office." Three offices are empty, and Bett is behind the glass in the fourth. That is the one the company wants. Any empty office costs points and counts as saying her name. After a wrong choice the page shows the photo that it was changed to.
- **Named three times, she comes back** on the evening of day 6 and writes. The mails from the days before keep the photo of whoever wrote them, and she doesn't know the player well anymore: the days at the table count as days without a mail. Whoever took over liked the player very much. That contrast is on purpose. Nobody who is back can be taken again yet. Named less often, a cheerful mail comes from her address.
- **Bett's mail about the cardigan** (day 3) comes in three ways: to somebody she doesn't know, to somebody she does, and to somebody who has already written to her about it that day.
- **Ruta says the rule in plain words** on day 4: say her name, it costs points.
- **The second empty chair** (day 6) has Ruta's radio on it, and "a family of seven" is right. That evening she writes about it, if she is still herself, in one of two ways.
- **The last picture of the day.** After clocking out on day 7 the portal shows the building, dark or with one lit window. On day 6 it shows the table once more, with a line under it: Bett sits there or is gone, and Ruta sits on the second chair if the player took "seven" or if somebody else writes as her. If both are out, it is the picture of day 1, and the form can't correct it anymore.
- A player who does everything else right can say her name every time without a notice.

