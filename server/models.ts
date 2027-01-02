// The real models, through @hiper2d/ai-agents. Loaded only when the game may use them.
import { AgentFactory, calculateModelCost, ModelAuthenticationError, ModelOverloadError, ModelQuotaExceededError, ModelRateLimitError, ModelUnavailableError, setLlmLogger, SupportedAiModels } from '@hiper2d/ai-agents'
import { Unpaid } from './purse.ts'
import type { Models } from './writer.ts'

/** Alex, 2026-12-25: at most 0.3 cents for a normal answer. */
const BAND = { dollars: 0.003, tokensIn: 3000, tokensOut: 600 }
/** Shorter than a function on Vercel may run (tools/build.mjs). */
const TIMEOUT = 22_000

const price = (model: string, tokensIn: number, tokensOut: number) => {
  const cost = calculateModelCost(SupportedAiModels[model].modelApiName, tokensIn, tokensOut)
  return Number.isFinite(cost) ? cost : 0
}

/** Cheap enough, and there is a key for it. */
export function band(env: NodeJS.ProcessEnv): string[] {
  return Object.entries(SupportedAiModels).filter(([id, m]) => {
    const cost = price(id, BAND.tokensIn, BAND.tokensOut)
    return (m.modality ?? 'text') === 'text' && !!env[m.apiKeyName] && cost > 0 && cost <= BAND.dollars
  }).map(([id]) => id)
}

const quiet = () => {}
/** The library logs prompts and answers in two ways, and those are the player's mails. Neither may reach a log. */
export function agentFor(model: string, name: string, system: string, key: string, maxTokens: number, timeout = TIMEOUT) {
  setLlmLogger({ debug: quiet, info: quiet, warn: quiet, error: quiet, agentActivity: quiet })
  const agent = AgentFactory.createAgent(name, system, model, { [SupportedAiModels[model].apiKeyName]: key })
  // `logger` is protected and prints to the console, whatever setLlmLogger says (0.53.0).
  return Object.assign(agent, { logger: quiet, maxOutputTokens: maxTokens, requestTimeoutMs: timeout, reasoningEffort: 'low' as const, thinkingBudgetTokens: 1024 })
}

export function realModels(env: NodeJS.ProcessEnv): Models {
  return {
    band: band(env), price,
    async call(model, name, system, messages, maxTokens, timeout) {
      const agent = agentFor(model, name, system, env[SupportedAiModels[model].apiKeyName]!, maxTokens, timeout)
      try {
        const [text, , usage] = await agent.askText(messages)
        return { text, cost: usage?.costUSD ?? null }
      } catch (e) {
        if ([ModelAuthenticationError, ModelOverloadError, ModelQuotaExceededError, ModelRateLimitError, ModelUnavailableError].some((x) => e instanceof x)) throw new Unpaid((e as Error).name)
        throw e
      }
    },
  }
}
