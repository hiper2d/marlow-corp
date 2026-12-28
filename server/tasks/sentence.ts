// Finish the sentence: the player types the end, and it had guessed one.
import type { Opened } from '../../shared/types.ts'
import { drawTasks } from './draw.ts'
import type { Kind, Tools } from './kind.ts'
import { own, sameEnding } from './own.ts'

export const sentence = ({ story }: Tools): Kind<'sentence'> => ({
  inGame: (run, set) => ({ ...set, tasks: drawTasks(set, run.seed).map((t) => ({ ...t, guess: own(run, t.guess, t.id) })) }),
  isDone: (run, _, t) => Object.hasOwn(run.endings, t.id),
  show: (_, set, t) => ({ type: 'sentence', id: t.id, intro: set.intro, start: t.start }),
  act(run, a, find) {
    const now = a.type === 'finish' && find(a.sentence)
    if (!now) return null
    run.endings[a.sentence] = a.ending
    // Every ending teaches it, a surprising one most of all.
    return { points: sameEnding(a.ending, now.task.guess) ? 0 : story.rules.right, learned: 1 }
  },
  after(run, set) {
    const ended: Opened[] = set.tasks.filter((t) => Object.hasOwn(run.endings, t.id)).map((t) => {
      const ending = run.endings[t.id], same = sameEnding(ending, t.guess)
      return { id: t.id, start: t.start, ending, guess: t.guess, same, said: same ? t.same : t.differs }
    })
    return { opened: ended.at(-1) ?? null, surprises: ended.filter((e) => !e.same).length }
  },
})
