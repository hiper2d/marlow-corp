// All kinds of tasks behind one door. The engine knows sets and how far they are, and nothing about what is done in them.
import type { Action, Work } from '../../shared/types.ts'
import type { TaskSet, TaskType } from '../content.ts'
import type { createMoods } from '../moods.ts'
import type { Run } from '../types.ts'
import type { Kind, Outcome, TaskOf, Tools } from './kind.ts'
import { image } from './image.ts'
import { lights } from './lights.ts'
import { lost } from './lost.ts'
import { person } from './person.ts'
import { createPictures } from './pictures.ts'
import { sentence } from './sentence.ts'
import { speaking } from './speaking.ts'
import { night } from './switch.ts'
import { train } from './train.ts'

type Any = Kind<TaskType>
/** The next thing to do in one of today's sets. */
export type Current = { [T in TaskType]: { type: T; set: string; task: TaskOf<T> } }[TaskType]
/** What an action calls the task it is about. */
const idOf = (t: Current) => t.type === 'picture' ? t.task.picture : t.task.id

export function createTasks(tools: Tools, moods: ReturnType<typeof createMoods>) {
  const { story } = tools, pictures = createPictures(tools, moods)
  const kinds: { [T in TaskType]: Kind<T> } = { picture: pictures.kind, lights: lights(tools), sentence: sentence(tools), person: person(tools), lost: lost(tools), speaking: speaking(tools), train: train(tools, moods), image: image(tools, pictures), switch: night(tools) }
  // A set always meets the kind of its own type. TypeScript can't see that, so it is said once, here.
  const kindOf = (type: TaskType) => kinds[type] as unknown as Any

  const setOf = (run: Run, id: string): TaskSet => kindOf(story.sets[id].type).inGame(run, story.sets[id])
  const doneIn = (run: Run, set: TaskSet): number => (set.tasks as TaskOf<TaskType>[]).filter((t) => kindOf(set.type).isDone(run, set, t)).length
  const labeled = (run: Run, id: string) => { const set = setOf(run, id); return doneIn(run, set) >= set.tasks.length }

  function currentTasks(run: Run): Current[] {
    if (run.training) return []
    return run.sets.flatMap((id) => {
      const set = setOf(run, id), task = (set.tasks as TaskOf<TaskType>[]).find((t) => !kindOf(set.type).isDone(run, set, t))
      return task ? [{ type: set.type, set: id, task } as Current] : []
    })
  }
  /** Null: this was no answer to an open task. */
  function answer(run: Run, a: Action): Outcome | null {
    const open = currentTasks(run)
    for (const type of Object.keys(kinds) as TaskType[]) {
      const done = kindOf(type).act(run, a, (id) => { const now = open.find((t) => t.type === type && idOf(t) === id); return now && { set: setOf(run, now.set), task: now.task } })
      if (done) return done
    }
    return null
  }
  /** What the portal shows of a set, without the survey. */
  function show(run: Run, id: string, employee: string, now = currentTasks(run).find((t) => t.set === id)): Pick<Work, 'title' | 'done' | 'total' | 'task' | 'corrected' | 'marks' | 'guessed' | 'result' | 'report' | 'why' | 'lastFloor' | 'opened' | 'surprises' | 'changed' | 'room'> {
    const set = setOf(run, id), kind = kindOf(set.type)
    return {
      title: TITLES[set.type], done: doneIn(run, set), total: set.tasks.length,
      task: now ? kind.show(run, set, now.task, employee) : null,
      corrected: null, marks: null, guessed: null, result: null, report: null, why: null, lastFloor: null, opened: null, surprises: 0, changed: null, room: null,
      ...kind.after?.(run, set),
    }
  }
  return { setOf, doneIn, labeled, currentTasks, answer, show, pictures }
}

export const TITLES: Record<TaskType, string> = { picture: 'Pictures', lights: 'Lights out', sentence: 'Finish the sentence', person: 'Sounds like a person', lost: 'Lost property', speaking: 'Who is speaking?', train: 'Signals', image: 'Choose the image', switch: 'Night round' }
