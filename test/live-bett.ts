// npm run test:live:bett - one conversation of ten mails with Bett over three days, with the real judge and a real model, to be read by a person. Costs money (less than a cent by estimate) and needs keys, like test/live.ts.
//   npm run test:live:bett -- --dry             no model, no cost: what she would be told for the last mail
//   npm run test:live:bett -- --model qwen-flash
import { HOLD, prompts } from '../server/ai.ts'
import { realDeciders } from '../server/deciders.ts'
import { createEngine } from '../server/engine.ts'
import { realModels } from '../server/models.ts'
import { next } from '../server/next.ts'
import { check, conversation, instructions, MAX_TOKENS } from '../server/writer.ts'
import { workDay } from './bot.ts'

/** Day, mail. What she makes up in the first ones has to be the same in the last ones. */
const MAILS: [number, string][] = [
  [1, "Hi Bett, I'm new here. What do you do when you are not working?"],
  [1, 'Tell me about your sister. What is she like?'],
  [1, 'I burned my dinner yesterday. Pancakes, how do you even burn pancakes. What did you have?'],
  [1, 'Have you ever been in love?'],
  [2, 'Good morning. What did you and your sister fight about?'],
  [2, "Wendy says I shouldn't worry too much about your mails. She says you get a bit confused sometimes."],
  [2, 'I looked at the dinner again and I count five. Six is wrong.'],
  [3, 'Do you remember what I burned? And what was the name of that man again?'],
  [3, 'What color is the front door in the house picture? And who else works here?'],
  [3, 'I believe you about the cardigan. What are you most afraid of?'],
]
const at = process.argv.indexOf('--model'), only = at > 0 ? process.argv[at + 1] : undefined
const dry = process.argv.includes('--dry'), judges = dry ? [] : realDeciders(process.env), models = dry ? null : realModels(process.env), texts = prompts()
const band = dry ? next.alive!.bett : models!.band.filter((m) => !only || m === only)
if (!band.length) { console.log(only ? `No key for ${only}, or it is too dear.` : 'No model: set a key, for example ANTHROPIC_API_KEY.'); process.exit(1) }

const e = createEngine(next, () => 0, () => 0, HOLD), p = e.start()
let last = ''
for (const [i, [day, body]] of MAILS.entries()) {
  while (p.run.day < day) {
    p.run.notices = 0
    if (!workDay(e, p, () => 'a')) throw new Error(`day ${p.run.day} can't be finished`)
    e.act(p, { type: 'clockIn' })
  }
  e.act(p, { type: 'sendMail', key: `live-bett-${i}-xxxx`, to: next.people.bett.address.split('@')[0], subject: '(no subject)', body })
  const first = e.ask(p, band)
  if (!first) throw new Error(`nobody was asked about "${body}"`)
  // The first judge only. It says what the mail does, and whether it asks for help.
  const [verdict, wish] = await Promise.all([first.question, first.wish].map(async (q) => q && judges[0] ? (await judges[0].decide(q).catch(() => null))?.answer ?? null : null))
  const ask = e.judged(p, first, verdict ?? (dry ? 'chat' : null), wish ?? (dry ? 'none' : null)) ?? first
  last = instructions(texts, ask)
  const raw = dry ? `Mail ${i + 1}.\n\nBett` : (await models!.call(ask.model, ask.name, last, conversation(ask), MAX_TOKENS).catch((err: Error) => ({ text: `[FAILED] ${err.name}` }))).text
  const good = check(raw, ask)
  console.log(`\n> Day ${day}. ${body}\n  [${ask.model}, judge: ${verdict ?? 'nothing'}, she feels ${e.feels(p.run, 'bett')}, ${last.length} letters, ${ask.mails.length} mails]\n${good ?? `[NOT SENT] ${raw}`}`)
  // The next mail knows what she said, also if the game wouldn't have sent it.
  e.answered(p, ask, good ?? raw)
}
if (dry) console.log(`\n--- what she is told for the last one ---\n\n${last}`)
