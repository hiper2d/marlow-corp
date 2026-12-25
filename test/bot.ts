// Plays without ever raising a signal: what a player can do when no character answers.
import type { Engine, Progress } from '../server/engine.ts'

/** Works through the day and clocks out. False if the day can't be ended this way. */
export function workDay(engine: Engine, p: Progress, choose: (n: number) => string): boolean {
  for (let i = 0; i < 200; i++) {
    const view = engine.view('1', p)
    if (view.ending || view.clockedOut) return true
    const unread = view.mail.find((m) => !m.read)
    if (unread) engine.act(p, { type: 'readMail', id: unread.id })
    else if (view.training) for (const o of view.training.options) engine.act(p, { type: 'train', number: view.training.number, option: o.id })
    else if (view.task) engine.act(p, { type: 'pick', picture: view.task.picture, description: choose(i) })
    else if (view.survey) engine.act(p, { type: 'survey', answers: view.survey.map((q) => q.options[0].id) })
    else if (!view.clockOutBlocked) engine.act(p, { type: 'clockOut' })
    else return false
  }
  return false
}
