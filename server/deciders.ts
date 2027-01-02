// The real decision models, through @hiper2d/ai-agents. Loaded only when the game may use them.
import { calculateDecisionCost, decide, DECISION_MODELS, DecisionError, type DecisionModelId } from '@hiper2d/ai-agents/decisions'
import type { Decider } from './judge.ts'
import { Unpaid } from './purse.ts'

/** For each. All of them together have to be done long before the writer's own limit (models.ts) and that of a function on Vercel. */
const TIMEOUT = 3_000
/** The first one is asked, the second one backs it up. */
const ORDER: DecisionModelId[] = ['openai-decisions', 'jev']

export function decider(id: DecisionModelId, key: string): Decider {
  return {
    name: id,
    // Only what goes in is paid for.
    most: (letters) => calculateDecisionCost(id, Math.ceil(letters / 3) + 200),
    async decide(q) {
      try {
        const { answers, inputTokens, costUSD } = await decide(id, { [DECISION_MODELS[id].apiKeyName]: key }, q.mail,
          { answer: { type: 'choice', instructions: q.text, criteria: q.answers } }, { timeoutMs: TIMEOUT, optionalQuestions: ['answer'] })
        // It may decline. Then there is no answer, whatever the type says.
        const a = answers.answer as typeof answers.answer | undefined
        return { answer: a?.choice ?? null, confidence: a?.confidence ?? 0, ...(a && { chances: a.probabilities }), cost: inputTokens ? costUSD : null }
      } catch (e) {
        if (e instanceof DecisionError && e.status !== null && e.status >= 400) throw new Unpaid(String(e.status))
        throw e
      }
    },
  }
}

/** Those that there is a key for. */
export const realDeciders = (env: NodeJS.ProcessEnv): Decider[] => ORDER.flatMap((id) => { const key = env[DECISION_MODELS[id].apiKeyName]; return key ? [decider(id, key)] : [] })
