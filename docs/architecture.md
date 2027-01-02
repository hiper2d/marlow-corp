# How the code is built

No spoilers here. The files it names are full of them.

React and Vite in the browser, a small Hono server, TypeScript everywhere. Node 22.18 or newer runs the server's TypeScript as it is.

## The parts

| Where | What |
|---|---|
| `client/src/` | The portal. It draws what the server sends and keeps no game state. `App.tsx` holds the pages, one file per task |
| `client/src/Desktop.tsx`, `Outside.tsx`, `Login.tsx` | Everything before the game: the computer that starts, the desktop with its windows, the login. `Badge.tsx` is the photo next to a mail |
| `shared/types.ts` | What client and server say to each other: `View` and `Action` |
| `shared/floor.ts` | The rules of Lights out |
| `shared/apply.ts`, `client/src/Apply.tsx` | The aptitude test for guests. It runs in the browser alone, the server knows nothing about it |
| `shared/company.ts`, `client/src/Company.tsx` | The company's page for guests. In the browser alone, too |
| `server/app.ts` | The API: login, limits, checking what comes in |
| `server/engine.ts` | The state machine: days, mails, conditions. Runs any story, knows none |
| `server/view.ts` | What the player sees of a game, built field by field: mails with their badges, today's tasks, the rest of the page. Changes nothing |
| `server/tasks/` | The tasks. One file for each kind, `index.ts` puts them together, `kind.ts` says what each has to be able to do |
| `server/types.ts` | What a story is made of, and what a save holds |
| `server/moods.ts` | How people feel about the player, worked out from what the judge said |
| `server/attitudes.ts` | The debug page about that: every step, and the mail or the night behind it |
| `server/brief.ts` | What a model gets when it answers a mail: what the character knows, how they feel, what was just decided |
| `server/helper.ts` | The assistant: when it may speak, and what it says |
| `server/remarks.ts` | The assistant's own lines in the second version: when a model is asked, what it gets, and which lines are thrown away. The page asks for them at `api/me/remark` |
| `server/screen.ts`, `server/terminal.ts` | The white page of the first version, and the machine behind it |
| `shared/machine.ts` | The terminal mode in front of the portal, second version. The browser answers by itself |
| `server/post.ts` | Mails that a model still has to write: who is asked next, the judge's verdict, and the pauses when nobody can |
| `server/favors.ts` | What people do for a player they like. Only in the second version |
| `server/names.ts` | Finds colleagues' names in the player's mails. What comes of it is in `noticeName` in `engine.ts` |
| `server/next.ts`, `content/next/` | The second version of the game: the first story with other parts. A file with the same name takes the place of the old one |
| `server/story.ts` | The story as data: states, conditions, who answers when |
| `server/content.ts`, `content/` | The handwritten files and the code that loads them |
| `server/answers.ts` | Picks the handwritten answer to a mail |
| `server/writer.ts`, `ai.ts`, `models.ts` | The AI that writes the mails |
| `server/judge.ts`, `deciders.ts` | The AI that says what the player did in a mail. `deciders.ts` has the real ones, from ai-agents: OpenAI's decision API first, and Jev if that one fails or isn't sure (key `TYPESAFE_API_KEY`). In the second version the cheapest chat model is the last one asked (`secondOpinion` in `writer.ts`), unless 3.5 seconds are over |
| `server/purse.ts` | Every paid call goes through here. It counts the cost and stops at the limit |
| `server/numbers.ts` | Counts how many games get how far. Only names of days and tasks, never who. Off without its setting |
| `server/store.ts`, `redis.ts` | Saves: files on a computer, Upstash Redis online |
| `server/main.ts`, `vercel.ts` | Starting it locally, starting it on Vercel |
| `tools/` | Building, drawing pictures, making floors and music, `docs.ts` and `docs-next.ts` for the maps of the states |

## What happens when the player clicks

1. The client sends an `Action` to `POST /api/me/action`, with a token in a header.
2. `parseAction` keeps only known fields. Anything else is refused.
3. `store.update` loads the save, and `engine.act` changes it. An action that makes no sense does nothing, so a repeated request is harmless.
4. The engine checks whether the state leads on. Entering a state sends its mails and hands out its tasks.
5. `engine.view` (in `server/view.ts`) builds the answer field by field. Nothing reaches the browser unless it is named there.

**A mail, with AI switched on:** the action saves the mail, moves the story and notes what the character might say. The client then calls `POST /api/me/answer`. The server hands the mail out once, asks the models outside of the save, and stores the result. If the mail may be an answer to somebody's request, the judge comes first (`engine.judged`), so the writer already knows the new mood. The judge has three seconds, and without a verdict the mail is written all the same. After a failure the client asks again and gets another model, or a pause. If nobody comes back within 45 seconds, the mail is handed out again.

## A task

The engine knows sets and how far they are. What is done in them is in `server/tasks/`. Every kind can do the same few things:

- `inGame`: the set as it is in this game, drawn from the pile and with the player's own words in it.
- `isDone`: whether one task of it is finished.
- `show`: what the browser may see of it.
- `act`: saves the player's answer and says what it does, in points for the quality score and in how much MARLOW learns. The engine adds both up.
- `after`: what the portal says about the last answer, if this kind has anything to say.

A new kind needs its file, a line in `index.ts`, a type in `content.ts` and `shared/types.ts`, a check in `content/check.mjs`, a page in the client, and a move in `tools/walk.ts`. To cut one, take it out of `pool` in the story first. Games that have already drawn it still need its file.

## A save

`Progress` in `server/types.ts`: the current run, a copy of it for every morning, the drawn tasks, and which model writes for whom. When its shape changes, raise `SAVE_VERSION` in `server/store.ts` and add the step to `parseSave`. In the stored text a morning only says how many mails are the same as in the run (`writeSave`), so a long friendship doesn't fill the database.

## Running it

| Command | What it does |
|---|---|
| `npm run dev` | The game on http://localhost:5173. AI is on if this Mac has the file with keys, see `tools/local.mjs` |
| `npm run check` | Types, content, all tests, and whether the map is up to date. Vercel runs it before every build |
| `npm run docs` | Writes `docs/states.html` and `docs/states-next.html` |
| `node tools/peek.ts 3 shots/x.png` | A picture of the map for somebody who has played up to day 3. Later days are only counted |
| `node tools/peek.ts 3 shots/x.png people` | What people feel about the player up to day 3, and what moves it |
| `npm run play` | Plays all days in a real browser, on desktop and phone. `node test/play.mjs --part=1` to `6` plays a part |
| `node test/play.mjs --ai` | The same with a fake writer that fails every third time, and a fake judge (`test/ai-server.ts`). Takes `--part`, too |
| `node test/apply.mjs` | A guest takes the aptitude test twice, on desktop and phone |
| `node test/company.mjs` | A guest visits the company's page, and again on another day |
| `npm run play:built` | The same with the finished build |
| `npm run plays` | All browser plays of both versions side by side, then the sheet. About two minutes |
| `npm run sheet` | Every kind of screen, both versions, computer and phone, in a few big pictures (`shots/sheet-*.png`), made from the pictures of the plays. After a change to `style.css` or a shared component somebody who knows nothing looks at all of them |
| `npm run build` | Writes `.vercel/output` |
| `npm run test:live` | Lets real models answer. Needs keys and costs money |
| `npm run numbers -- 7` | How far the games of the last 7 days got. Needs the database's settings, only reads |

`npm run play` needs the headless Chrome that `browser.mjs` talks to. All plays open it through `test/looks.mjs`: every screenshot they take is also a check, and fails when a text can't be read on its background, a picture is missing, or the page is wider than the window.

## Two versions

A save with `edition: 2` belongs to the second version and always goes on in it. `app.ts` picks the engine for each save. A new game of the second version needs both `MARLOW_NEXT=on` on the server and `?next` in the address. Each version has its own map of the states. The counting knows only the first one.

Who is lost by which label is in the states in `server/next.ts` (`take`). Only Bett has a `fear` of her own in `content/next/moods.json`, with the rule in `server/moods.ts` (`fearAt`). What somebody replaced does when asked for help is in `content/next/impostor.json`. What the assistant says for others is in `content/next/whispers.json`. A picture can name the wrong line they give (`lie`).

Photos: `photo` in a picture task is a file in `client/public/p/`, `content/next/badges.json` names the files in `client/public/b/` and `badgetexts.json` says what one sees on them. `tools/photo.py` makes the small versions. In a picture task, `names` says which line names whom, `looks` gives another photo and other lines by how often somebody was named. The condition is `{ named, from }`, the effect that brings somebody back is `{ free }`. It moves them from `run.taken` to `run.back`.

| Command | What it does |
|---|---|
| `npm run dev:next` | As `dev`, with the second version switched on: every new game at http://localhost:5173 is one. A saved game stays in the version it began in. The taskbar says which |
| `npm run play:next` | Its first day and days 4 to 6 in a real browser, with the fake writer |
| `npm run play:dinner` | Days 1 to 6 in a real browser: one player says Bett's name four times and gets her back, the other one twice and doesn't |
| `npm run play:named` | A name in a mail in a browser: the notice, and what the next one costs |
| `npm run play:remark` | The assistant's own line in a browser: nobody is asked while it has to be quiet, and it comes once when it's called back |
| `npm run play:night` | The night round of day 7 in a browser: the desktop leaves the last light on, the phone switches it off |
| `npm run play:pages` | Lost property, the mail form and the attitudes page in a browser |
| `npm run play:keys` | The first day of the second version with the keyboard alone: after every answer the focus has to be on the heading of what comes next (`goOn` in `App.tsx`) |
| `node test/strangers.ts 4 2` | For test plays of the second version: starts it with the fake writer and prints two logins on the morning of day 4. One player per host name (`127.0.0.1`, `localhost`), because the browser shares the login |
| `npm run test:live:next` | Real models and the real judge, 119 mails. At the end it counts how many verdicts of the game were right. Needs keys and costs money. `-- --dry` costs nothing |
| `npm run test:live:assistant` | The assistant's own lines from real models, twelve moments with three voices each. In two of them it should say nothing. About a cent (estimate). `-- --dry` costs nothing |

## The map of the states

`tools/docs.ts` reads the story and draws it. `tools/walk.ts` plays 39 whole games through the real engine and decides something else each time. The check fails when a state, a mail or an ending was never reached, when a state has no description, or when it leads nowhere. `tools/docs-next.ts` does the same for the second version, with about 150 games of its own; it goes its own way because the first story and its map will be dropped one day.

After a change in the story: give a new state a `title` and an `about` in `server/story.ts`, name new signals in `tools/meanings.ts`, run `npm run docs`.

## Settings

| Name | For |
|---|---|
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | The database. Without them saves are files in `data/`, and on Vercel the portal stays closed |
| `MARLOW_AI=on` and a provider's key | Real models |
| `MARLOW_NUMBERS=on` | Counting how far games get. The Policies page then says so by itself |
| `MARLOW_NEXT=on` | The second version can be begun with `?next` in the address. Together with `MARLOW_DEBUG` every new game is one |
| `MARLOW_DEBUG=on` | A page (`#attitudes`, linked in the taskbar) with how people feel about the player and which mail or night moved them. It doesn't say what they want. `npm run dev` and `npm run dev:next` set it. The website never shows it: `server/vercel.ts` doesn't read it |
| `CLIENT_ORIGIN` | Other sites that may use the API |
| `PORT`, `DATA_DIR` | Local server |

`GET /api/health` says whether there is a database and a model.
