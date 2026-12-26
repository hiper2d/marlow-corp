// A model writes a character's mail. The game has already decided what happens; this only finds the words.
// Every paid call in the game goes through write(): it counts the cost first and stops at the limits.
import type { Ask } from './engine.ts'
import type { Store } from './store.ts'
import { isWord } from './terminal.ts'

export type Message = { role: 'user' | 'assistant'; content: string }
/** What a model layer has to offer. models.ts has the real one, the tests a fake. */
export type Models = {
  /** The models a character may be written by. */
  band: string[]
  /** In dollars. */
  price: (model: string, tokensIn: number, tokensOut: number) => number
  /** `cost` in dollars, null if the provider didn't say. Throws `Unpaid` when nothing was sent or billed. */
  call: (model: string, name: string, system: string, messages: Message[], maxTokens: number) => Promise<{ text: string; cost: number | null }>
}
export class Unpaid extends Error {}

/** Dollars, for everybody together. No limit per player: without accounts, a new game is a new player. Alex, 2026-12-26. */
export const SPENDING = { perDay: 5 }
/** Thinking is billed as output, so this has to hold both. */
export const MAX_TOKENS = 4000
const DAY = 24 * 60 * 60, MILLION = 1_000_000

export type Writer = { band: string[]; write: (employee: string, ask: Ask) => Promise<string | null> }

export function createWriter(models: Models, store: Store, prompts: Record<string, string>, now: () => number = Date.now, perDay = SPENDING.perDay): Writer {
  /** Null means that this model couldn't. */
  async function write(employee: string, ask: Ask): Promise<string | null> {
    const system = instructions(prompts, ask), messages = conversation(ask)
    // The most this call can cost is taken from the limits before it is made, so calls at the same time can't pass them together.
    const letters = system.length + messages.reduce((n, m) => n + m.content.length, 0)
    const most = Math.ceil(models.price(ask.model, Math.ceil(letters / 3), MAX_TOKENS) * MILLION)
    if (!(most > 0)) return null // a model without a price can't be counted
    const day = new Date(now()).toISOString().slice(0, 10)
    const take = async (n: number) => await store.count(`spent:${day}`, 2 * DAY, n) <= perDay * MILLION
    try {
      if (!await take(most)) { await take(-most); return null }
      const { text, cost } = await models.call(ask.model, ask.name, system, messages, MAX_TOKENS)
      if (cost !== null) await take(Math.ceil(cost * MILLION) - most)
      return check(text, ask)
    } catch (e) {
      // When it isn't clear whether it was billed, it counts as billed. The player's mail doesn't belong into a log.
      console.error(`writer: ${ask.model}: ${e instanceof Error ? e.name : 'failed'}`)
      if (e instanceof Unpaid) await take(-most).catch(() => {})
      return null
    }
  }
  return { band: models.band, write }
}

export function instructions(prompts: Record<string, string>, ask: Ask): string {
  const notes = ask.say.length && `Notes on what the character might say. They were found by a few words in the player's mail, so they may miss the point. Use only what answers the player, in your own words, and leave out the rest:\n\n${ask.say.join('\n\n')}`
  const now = ask.moves.length
    ? [`This mail changes something in the story. Your answer has to make the following clear, in your own words, in the character's voice, and so that it fits what the player wrote:\n\n${ask.moves.join('\n\n')}`, notes].filter(Boolean).join('\n\n')
    : notes ? notes
      : ask.last ? 'The character has had enough for today. Answer in a sentence or two and say that this was the last mail for today.'
        : 'Nothing special happens in this mail. Answer what the player wrote.'
  return [
    prompts.rules, prompts[ask.voice],
    ...(ask.knows.length ? [`What the character knows today. It is there so that you can answer, not to be told. Bring something up only if the player asks or it fits:\n\n${ask.knows.map((k) => `- ${k}`).join('\n')}`] : []),
    `What this character has written or could write, as examples of the voice and of what they know:\n\n${ask.examples.join('\n---\n')}`,
    `It is the player's workday number ${ask.day}. ${ask.met ? 'They have written to each other before.' : "This is the player's first mail to this character."}`,
    now,
    "First read what the player really asks or says, and answer that. If they ask several things, every one of them gets something.",
    ...(ask.must.length ? [`The player will need these words, so they have to be in your mail exactly like this: ${ask.must.map((m) => `"${m}"`).join(', ')}`] : []),
  ].join('\n\n')
}

/** The mails so far, the player's turn last. Two in a row from one side become one: some providers insist on taking turns. */
export function conversation(ask: Ask): Message[] {
  const all: Message[] = []
  for (const { mine, text } of ask.mails) {
    const role = mine ? 'user' : 'assistant', before = all.at(-1)
    if (before?.role === role) before.content += `\n\n${text}`
    else if (before || mine) all.push({ role, content: text })
  }
  return all
}

const flat = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const OUT_OF_CHARACTER = /\b(language model|as an ai|system prompt|my instructions|chatgpt|openai|anthropic|claude|gemini|mistral|deepseek|the character|the player)\b/i

/** Tidies a model's mail. Null if it can't be sent. */
export function check(raw: string, ask: Ask): string | null {
  let text = raw.replace(/\r/g, '').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s*[\u2013\u2014]\s*/g, ', ').replace(/\u2026/g, '...')
    .replace(/\*+/g, '').replace(/^\s*subject:.*\n+/i, '').replace(/\n{3,}/g, '\n\n').trim()
  if (!text || text.length > 1200 || OUT_OF_CHARACTER.test(text)) return null
  // It may not hand out addresses the player hasn't seen, or links.
  if ((text.match(/[\w.-]+@[\w.-]+/g) ?? []).some((a) => !ask.addresses.includes(a.toLowerCase().replace(/\.$/, ''))) || /https?:|www\./i.test(text)) return null
  // Nobody ever writes the word down. A clever model could guess it from the hints.
  if (isWord(text)) return null
  if (!ask.must.every((e) => flat(text).includes(flat(e)))) return null
  if (!/^[A-Z][A-Za-z ]{0,20}$/.test(text.split('\n').at(-1)!)) text += `\n\n${ask.name}`
  return text
}
