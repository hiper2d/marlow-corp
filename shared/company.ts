// The company's page for guests: who is still in the staff photo. Everything stays on this device.

/** The first visit: on which day, and how many aptitude tests this device had done by then. `gone`: the second photo has been shown, and from then on it is always that one. */
export type Visit = { day: string; tests: number; gone?: true }

/** Whoever comes back on another day, or after a test, sees one person less. Going back and forth on the same day changes nothing. */
export function visit(before: Visit | null, day: string, tests: number): Visit {
  if (!before) return { day, tests }
  return before.gone || before.day !== day || tests > before.tests ? { ...before, gone: true } : before
}
