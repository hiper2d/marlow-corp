// Is there a model? Off unless MARLOW_AI is "on" and there is a key for at least one model of the band.
import { readFileSync, readdirSync } from 'node:fs'
import type { Store } from './store.ts'
import { createWriter, type Writer } from './writer.ts'

/** After this long, whoever is asking a model for an answer is given up on, and the mail is handed out again. Longer than a function on Vercel may run. */
export const HOLD = 45_000

/** The voices of both versions of the game. Those of the second one have names of their own. */
export const prompts = (): Record<string, string> => Object.fromEntries(['../content/prompts/', '../content/next/prompts/'].map((dir) => new URL(dir, import.meta.url)).flatMap((root) =>
  readdirSync(root).filter((f) => f.endsWith('.txt')).map((f) => [f.replace('.txt', ''), readFileSync(new URL(f, root), 'utf8').trim()])))

export async function writerFor(env: NodeJS.ProcessEnv, store: Store): Promise<Writer | undefined> {
  if (env.MARLOW_AI !== 'on') return undefined
  const [{ realModels }, { realDeciders }] = await Promise.all([import('./models.ts'), import('./deciders.ts')]), models = realModels(env)
  return models.band.length ? createWriter(models, store, prompts(), undefined, undefined, realDeciders(env)) : undefined
}
