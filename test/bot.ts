// Plays without ever raising a signal: what a player can do when no character answers.
import type { Engine, Progress } from '../server/engine.ts'
import { next } from '../server/next.ts'

const EXTRA = new Set(['yournumber', 'threecats', 'bettheard', ...Object.keys(next.mails).filter((m) => /^wendy(first|more|hurt)\d$/.test(m))].map((m) => next.mails[m].subject))

/** Works through the day and clocks out. False if the day can't be ended this way. */
export function workDay(engine: Engine, p: Progress, choose: (n: number) => string): boolean {
  for (let i = 0; i < 400; i++) {
    const view = engine.view('1', p)
    if (view.ending || view.clockedOut) return true
    const open = view.work.find((w) => !w.finished), task = open?.task
    const unread = view.mail.find((m) => !m.read)
    // Mails that only some players get don't count: with them, `i` and every answer after it would be another one.
    if (unread) { engine.act(p, { type: 'readMail', id: unread.id }); if (EXTRA.has(unread.subject)) i-- }
    else if (view.training) for (const o of view.training.options) engine.act(p, { type: 'train', number: view.training.number, option: o.id })
    else if (task?.type === 'picture') engine.act(p, { type: 'pick', picture: task.picture, description: choose(i) })
    else if (task?.type === 'lost') engine.act(p, { type: 'sort', item: task.id, box: task.boxes[i % task.boxes.length].id })
    else if (task?.type === 'train') engine.act(p, { type: 'route', train: task.id, track: task.tracks[i % 2].id })
    else if (task?.type === 'speaking') engine.act(p, { type: 'mark', call: task.id, marks: task.lines.map((_, i) => i % 2 ? 2 : 1) })
    else if (task?.type === 'switch') engine.act(p, { type: 'choose', pair: task.id, option: choose(i) === 'a' ? 'off' : 'on' })
    else if (task?.type === 'image') engine.act(p, { type: 'choose', pair: task.id, option: choose(i) })
    else if (task?.type === 'person') engine.act(p, { type: 'choose', pair: task.id, option: choose(i) })
    else if (task?.type === 'sentence') engine.act(p, { type: 'finish', sentence: task.id, ending: `x${i}` })
    // From the last room to the first, so a floor in a test can be safe for it or not.
    else if (task) engine.act(p, { type: 'switch', floor: task.floor.id, room: task.floor.rooms.lastIndexOf('lit') })
    else if (open?.survey) engine.act(p, { type: 'survey', work: open.number, answers: open.survey.map((q) => q.options[0].id) })
    else if (!view.clockOutBlocked) engine.act(p, { type: 'clockOut' })
    else return false
  }
  return false
}
