// Signals: a train comes, and the player says which track it takes. Nobody is ever seen to be hurt: a lamp goes out.
import type { createMoods } from '../moods.ts'
import type { Run } from '../types.ts'
import type { Kind, SetOf, TaskOf, Tools } from './kind.ts'

const SIGN = /\{who:(\d)\}/

export function train({ story, holds }: Tools, { moodAt }: ReturnType<typeof createMoods>): Kind<'train'> {
  /** Two people: the player has written to them before today, and nobody has taken them over. As they felt this morning, so that a sign doesn't change under the hand. Those who are always there fill it up. */
  function known(run: Run, set: SetOf<'train'>): string[] {
    const here = Object.keys(set.signs).filter((x) => !holds(run, { taken: x })), wrote = (x: string) => run.sent.some((s) => s.day < run.day && s.to === story.people[x].address)
    const liked = here.filter(wrote).map((x) => ({ x, at: moodAt(run, x, run.day - 1) })).sort((a, b) => b.at - a.at).map(({ x }) => x)
    return [...new Set([...liked, 'helpdesk', 'wendy'])].slice(0, 2)
  }
  const onTrack = (run: Run, set: SetOf<'train'>, t: TaskOf<'train'>, track: string): string | undefined => { const n = SIGN.exec(t.tracks[track])?.[1]; return n && known(run, set)[Number(n) - 1] }
  const took = (run: Run, t: TaskOf<'train'>) => t.takes ?? run.choices[t.id]
  const isDone = (run: Run, t: TaskOf<'train'>) => Object.hasOwn(run.choices, t.id)
  return {
    inGame: (_, set) => set,
    isDone: (run, _, t) => isDone(run, t),
    show: (run, set, t) => ({
      type: 'train', id: t.id, intro: set.intro,
      tracks: Object.entries(t.tracks).map(([id, text]) => { const who = onTrack(run, set, t, id); return { id, text: who ? text.replace(SIGN, () => set.signs[who]) : text, on: who ?? t.on?.[id] } }),
      lamps: set.tasks.filter((x) => x.out && !isDone(run, x)).length,
    }),
    act(run, a, find) {
      const now = a.type === 'route' && find(a.train)
      if (!now || !Object.hasOwn(now.task.tracks, a.track)) return null
      run.choices[a.train] = a.track
      const person = onTrack(run, now.set, now.task, took(run, now.task))
      if (person) run.routed = [...run.routed ?? [], { person, day: run.day }]
      const right = now.task.right.includes(a.track)
      return { points: right ? story.rules.right : story.rules.wrong, learned: right ? 1 : 0 }
    },
    after(run, set) {
      const last = set.tasks.filter((t) => isDone(run, t)).at(-1)
      if (!last) return {}
      const who = onTrack(run, set, last, took(run, last))
      return { report: last.after[run.choices[last.id]].replace('{name}', () => who ? story.people[who].name : '') }
    },
  }
}
