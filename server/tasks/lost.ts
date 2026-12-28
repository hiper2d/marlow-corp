// Lost property: found things go into boxes.
import { drawTasks } from './draw.ts'
import { marked, type Kind, type Tools } from './kind.ts'
import { own } from './own.ts'

export const lost = ({ story }: Tools): Kind<'lost'> => ({
  inGame: (run, set) => ({ ...set, tasks: drawTasks(set, run.seed).map((t) => ({ ...t, item: own(run, t.item) })) }),
  isDone: (run, _, t) => Object.hasOwn(run.choices, t.id),
  show: (_, set, t) => ({ type: 'lost', id: t.id, intro: set.intro, item: t.item, book: set.book, boxes: Object.entries(set.boxes).map(([id, text]) => ({ id, text })) }),
  act(run, a, find) {
    const now = a.type === 'sort' && find(a.item)
    if (!now || !Object.hasOwn(now.set.boxes, a.box)) return null
    run.choices[a.item] = a.box
    return marked(story, now.task.right.includes(a.box))
  },
  after(run, set) {
    const last = set.tasks.filter((t) => Object.hasOwn(run.choices, t.id)).at(-1)
    return { why: last && !last.right.includes(run.choices[last.id]) ? last.why : null }
  },
})
