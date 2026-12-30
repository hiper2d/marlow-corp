// Choose the image: one line, four photos. The other way round from the pictures.
import { shuffled } from './draw.ts'
import { marked, type Kind, type Tools } from './kind.ts'

export const image = ({ story }: Tools): Kind<'image'> => ({
  inGame: (_, set) => set,
  isDone: (run, _, t) => Object.hasOwn(run.choices, t.id),
  show: (_, set, t, employee) => ({ type: 'image', id: t.id, intro: set.intro, line: t.line, images: shuffled(employee + t.id, Object.entries(t.images)).map(([id, { photo, alt }]) => ({ id, photo, alt })) }),
  act(run, a, find) {
    const now = a.type === 'choose' && find(a.pair)
    if (!now || !Object.hasOwn(now.task.images, a.option)) return null
    run.choices[a.pair] = a.option
    return marked(story, now.task.right.includes(a.option))
  },
  after(run, set) {
    const last = set.tasks.filter((t) => Object.hasOwn(run.choices, t.id)).at(-1)
    if (!last || last.right.includes(run.choices[last.id])) return {}
    return { changed: { line: last.line, ...last.images[last.right[0]] } }
  },
})
