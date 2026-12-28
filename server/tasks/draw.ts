// What is different in every game, and always the same in one game.

/** As many tasks as the set has, some of them from its pile. Seed 0 is the set as it is written. */
export function drawTasks<T extends { id: string; pinned?: true }>({ tasks, more = [] }: { tasks: T[]; more?: T[] }, seed: number): T[] {
  if (!seed || !more.length) return tasks
  const free = shuffled(String(seed), [...tasks.filter((t) => !t.pinned), ...more].map((t): [string, T] => [t.id, t]))
  return tasks.map((t) => t.pinned ? t : free.shift()![1])
}

/** The order of the answers. */
export function shuffled<T>(seed: string, options: [string, T][]): [string, T][] {
  const place = ([id]: [string, T]) => { let h = 2166136261; for (const c of `${id}${seed}${id}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h ^ h >>> 15) >>> 0 }
  return [...options].sort((a, b) => place(a) - place(b))
}
/** Answers with their letters, for the browser. */
export const options = (seed: string, all: Record<string, string>) => shuffled(seed, Object.entries(all)).map(([id, text]) => ({ id, text }))
