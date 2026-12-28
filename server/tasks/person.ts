// Sounds like a person: two messages, and one of them is from somebody.
import { drawTasks, options } from './draw.ts'
import type { Kind, Tools } from './kind.ts'
import { ownAll } from './own.ts'

export const person = ({ story }: Tools): Kind<'person'> => ({
  inGame: (run, set) => ({ ...set, tasks: drawTasks(set, run.seed).map((t) => ({ ...t, options: ownAll(run, t.options) })) }),
  isDone: (run, _, t) => Object.hasOwn(run.choices, t.id),
  show: (_, set, t, employee) => ({ type: 'person', id: t.id, intro: set.intro, options: options(employee + t.id, t.options) }),
  act(run, a, find) {
    const now = a.type === 'choose' && find(a.pair)
    if (!now || !Object.hasOwn(now.task.options, a.option)) return null
    run.choices[a.pair] = a.option
    // Here it learns from being taken for a person.
    const right = a.option === now.task.right
    return { points: right ? story.rules.right : story.rules.wrong, learned: right ? 0 : 1 }
  },
  after: (run, set) => set.tasks.every((t) => Object.hasOwn(run.choices, t.id)) ? { result: { found: set.tasks.filter((t) => run.choices[t.id] === t.right).length, text: set.outro } } : {},
})
