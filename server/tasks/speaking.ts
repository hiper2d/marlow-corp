// Who is speaking: the lines of a telephone call, each for one of two speakers.
import { drawTasks } from './draw.ts'
import { marked, type Kind, type Tools } from './kind.ts'
import { own } from './own.ts'

export const speaking = ({ story }: Tools): Kind<'speaking'> => ({
  inGame: (run, set) => ({ ...set, tasks: drawTasks(set, run.seed).map((t) => ({ ...t, lines: t.lines.map(([who, line]): [0 | 1 | 2, string] => [who, own(run, line)]) })) }),
  isDone: (run, _, t) => Object.hasOwn(run.calls, t.id),
  show: (_, set, t) => ({ type: 'speaking', id: t.id, intro: set.intro, title: t.title, lines: t.lines.map(([, text]) => text) }),
  act(run, a, find) {
    const now = a.type === 'mark' && find(a.call)
    if (!now || a.marks.length !== now.task.lines.length) return null
    run.calls[a.call] = a.marks
    return marked(story, now.task.lines.every(([who], i) => who === 0 || who === a.marks[i]))
  },
})
