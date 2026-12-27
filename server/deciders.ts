// The real decision models. Loaded only when the game may use them. Jev belongs here as the second one, as soon as we know how to call it.
import { calculateModelCost } from '@hiper2d/ai-agents'
import type { Decider } from './judge.ts'
import { Unpaid } from './purse.ts'

/** All of them together have to be done long before the writer's own limit (models.ts) and that of a function on Vercel. */
const TIMEOUT = 3_000
/** The only model that the endpoint takes. The price of a decision isn't in ai-agents, so it is counted like any other text for this model. */
const MODEL = 'gpt-6-luna'
/** The answer is a few words and numbers. More than that is only reserved, not spent. */
const TOKENS_OUT = 500
const price = (tokensIn: number, tokensOut: number) => calculateModelCost(MODEL, tokensIn, tokensOut)

type Reply = {
  answers?: { type: string; choice?: unknown; confidence?: number }[]
  usage?: { input_tokens: number; output_tokens: number }
}

/** OpenAI's decision API. With `fetch`, because the openai package that comes with ai-agents doesn't have it yet. */
export function openaiDecider(key: string, url = 'https://api.openai.com/v1/decisions'): Decider {
  return {
    name: 'openai',
    most: (letters) => price(Math.ceil(letters / 3) + 200, TOKENS_OUT),
    async decide(q) {
      const res = await fetch(url, {
        method: 'POST', signal: AbortSignal.timeout(TIMEOUT),
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model: MODEL,
          input: [{ role: 'user', content: q.mail }],
          questions: [{ type: 'choice', name: 'answer', instructions: q.text, choices: Object.entries(q.answers).map(([value, description]) => ({ value, description })) }],
        }),
      })
      if (!res.ok) { await res.body?.cancel(); throw new Unpaid(String(res.status)) }
      const { answers, usage } = await res.json() as Reply, a = answers?.[0]
      return {
        answer: a?.type === 'choice' && typeof a.choice === 'string' ? a.choice : null, confidence: a?.confidence ?? 0,
        cost: usage ? price(usage.input_tokens, usage.output_tokens) : null,
      }
    },
  }
}

export const realDeciders = (env: NodeJS.ProcessEnv): Decider[] => env.OPENAI_API_KEY ? [openaiDecider(env.OPENAI_API_KEY)] : []
