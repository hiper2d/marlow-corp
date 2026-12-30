// Night round: a light is on somewhere, and the player switches it off or leaves it on.
import { marked, type Kind, type Tools } from './kind.ts'

const OFF = 'off', ON = 'on'

export const night = ({ story }: Tools): Kind<'switch'> => ({
  inGame: (_, set) => set,
  isDone: (run, _, t) => Object.hasOwn(run.choices, t.id),
  show: (_, set, t) => ({ type: 'switch', id: t.id, intro: set.intro, photo: t.photo, alt: t.alt, line: t.line }),
  act(run, a, find) {
    const now = a.type === 'choose' && find(a.pair)
    if (!now || ![OFF, ON].includes(a.option)) return null
    run.choices[a.pair] = a.option
    // Every light is supposed to go out. A person costs more than a lamp.
    const right = a.option === OFF
    return !right && now.task.cost ? { points: -now.task.cost, learned: 0 } : marked(story, right)
  },
  after(run, set) {
    const last = set.tasks.filter((t) => Object.hasOwn(run.choices, t.id)).at(-1)
    if (!last) return {}
    const off = run.choices[last.id] === OFF
    return { room: { text: off ? last.off : last.on, dark: off, photo: off ? last.dark ?? last.photo : last.photo, alt: last.alt, dimmed: off && !last.dark } }
  },
})
