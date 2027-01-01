// Night round: a light is on somewhere, and the player switches it off or leaves it on.
import { marked, type Kind, type Tools } from './kind.ts'

const OFF = 'off', ON = 'on'

export const night = ({ story }: Tools): Kind<'switch'> => ({
  inGame: (_, set) => set,
  isDone: (run, _, t) => Object.hasOwn(run.choices, t.id),
  show: (run, set, t) => ({
    type: 'switch', id: t.id, intro: set.intro, photo: t.photo, alt: t.alt, line: t.line,
    // The first sentence on the sign is the floor. Whatever has been answered here is dark, because only the last light can stay on.
    floors: set.tasks.map((x) => ({ name: x.line.split('.')[0], lit: !Object.hasOwn(run.choices, x.id), here: x.id === t.id })).reverse(),
  }),
  act(run, a, find) {
    const now = a.type === 'choose' && find(a.pair)
    if (!now || ![OFF, ON].includes(a.option)) return null
    run.choices[a.pair] = a.option
    // Every light is supposed to go out. An empty room left on costs nothing, somebody else sees to it. A person does.
    return a.option === OFF ? marked(story, true) : { points: -(now.task.cost ?? 0), learned: 0 }
  },
  after(run, set) {
    const last = set.tasks.filter((t) => Object.hasOwn(run.choices, t.id)).at(-1)
    if (!last) return {}
    // An empty room goes dark whatever the player says: somebody else sees to it. Only the light that costs something can stay on.
    const off = run.choices[last.id] === OFF, dark = off || !last.cost
    // The squares above the set: yellow was switched off by somebody else, black is a light that stayed on.
    const marks = set.tasks.filter((t) => Object.hasOwn(run.choices, t.id)).map((t) => run.choices[t.id] === OFF ? 'kept' as const : t.cost ? 'stuck' as const : 'changed' as const)
    return { marks, room: { text: off ? last.off : last.on, dark, photo: !dark ? last.photo : last.dark ?? (off ? last.photo : last.gone ?? last.photo), alt: last.alt, dimmed: dark && !last.dark } }
  },
})
