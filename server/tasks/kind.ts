// What every kind of task has to be able to do. One file for each kind, and index.ts puts them together.
import type { Action, Work } from '../../shared/types.ts'
import type { TaskSet, TaskType } from '../content.ts'
import type { Condition, Run, Story } from '../types.ts'

export type SetOf<T extends TaskType> = Extract<TaskSet, { type: T }>
export type TaskOf<T extends TaskType> = SetOf<T>['tasks'][number]
/** What the player's answer does: `points` for the quality score, `learned` for how well MARLOW knows them. Nothing else about the run is changed by whoever returns it. */
export type Outcome = { points: number; learned: number }

export type Kind<T extends TaskType> = {
  /** The set as it is in this game: drawn from the pile, with the player's own words in it. */
  inGame: (run: Run, set: SetOf<T>) => SetOf<T>
  isDone: (run: Run, set: SetOf<T>, task: TaskOf<T>) => boolean
  /** What the browser gets to see of a task. `employee` decides the order of the answers. */
  show: (run: Run, set: SetOf<T>, task: TaskOf<T>, employee: string) => Work['task']
  /** Saves the answer in the run. Null: it makes no sense here, and nothing has changed. `find` gives the task that is open now, if it has this id. */
  act: (run: Run, a: Action, find: (id: string) => { set: SetOf<T>; task: TaskOf<T> } | undefined) => Outcome | null
  /** What the portal says about the last answer, or about the finished set. */
  after?: (run: Run, set: SetOf<T>) => Partial<Work>
}

/** What the tasks need from the engine. */
export type Tools = {
  story: Story
  holds: (run: Run, c: Condition) => boolean
}

/** Whatever has one right answer: it learns from the right ones. */
export const marked = (story: Story, right: boolean): Outcome => ({ points: right ? story.rules.right : story.rules.wrong, learned: right ? 1 : 0 })
