// The debug page: how everybody feels about the player, and which mail or night moved it. Only shown with MARLOW_DEBUG, see app.ts.
import type { Attitude } from '../shared/types.ts'
import type { createMoods } from './moods.ts'
import type { Run, Story, Wish } from './types.ts'

const OUTCOMES: Record<Exclude<Wish['outcome'], 'none'>, string> = { given: 'done', nothing: 'there was nothing to do', why: 'wants to hear a reason first', spent: 'no more favors today', cold: 'doesn\'t like the player enough' }

export function createAttitudes(story: Story, { moodAt, rank }: ReturnType<typeof createMoods>, replacedOn: (run: Run, person: string) => number | undefined) {
  /** Only people whose address the player has. The others would be a surprise spoiled. */
  return (run: Run): Attitude[] => Object.entries(story.moods ?? {}).filter(([person]) => run.addresses.includes(story.people[person].address)).map(([person, mood]) => {
    const { name, address } = story.people[person], since = replacedOn(run, person), steps: Attitude['steps'] = []
    const at = moodAt(run, person, since === undefined ? run.day : Math.min(run.day, since - 1), (s) => steps.push(s))
    // A mail that moved nothing is as interesting as one that did.
    for (const s of run.sent) if (s.to === address && !steps.some((x) => x.sent === s.id)) {
      const before = steps.filter((x) => x.day <= s.day).at(-1)?.to ?? rank(person, mood.start)
      const why = run.waiting.some((w) => w.mail.re === s.id) ? 'Not read yet' : since !== undefined && s.day >= since ? 'Read by somebody else' : 'No verdict: nobody could say what this mail does, or the AI is off'
      steps.push({ day: s.day, why, by: 0, from: before, to: before, sent: s.id })
    }
    const order = (id?: string) => id ? run.sent.findIndex((s) => s.id === id) : -1
    return {
      name, mood: since === undefined ? at : null, top: mood.states.length - 1, start: rank(person, mood.start),
      ...(mood.talk && { wants: mood.talk.wants }), moves: Object.values(mood.talk?.answers ?? {}).flatMap((a) => a.step ? [{ by: a.step, when: a.means }] : []),
      steps: steps.sort((a, b) => a.day - b.day || order(a.sent) - order(b.sent)).map((s) => {
        const wish = run.wishes?.find((w) => w.sent === s.sent && w.person === person)
        return { ...s, ...(s.sent && { mail: run.sent.find((x) => x.id === s.sent)?.body }), ...(wish && wish.outcome !== 'none' && { wish: `${wish.wish}: ${OUTCOMES[wish.outcome]}` }) }
      }),
    }
  })
}
