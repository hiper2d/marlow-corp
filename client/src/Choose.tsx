import { useState } from 'react'
import type { ImageTask, Work } from '../../shared/types.ts'
import { Progress, useTop, type PageProps } from './App.tsx'

const src = (photo: string) => `${import.meta.env.BASE_URL}p/${photo}.jpg`

/** What the last answer was changed to. */
export const Changed = ({ work }: { work: Work }) => work.changed && (
  <figure className="corrected changed" role="status">
    <img src={src(work.changed.photo)} alt={work.changed.alt} />
    <figcaption>Your last choice has been corrected. This is the one: <b>{work.changed.line}</b>{work.changed.moved && ` ${work.changed.moved}`}</figcaption>
  </figure>
)

/** One line, four photos. */
export function Choose({ work, task, act }: { work: Work; task: ImageTask; act: PageProps['act'] }) {
  const [picked, setPicked] = useState<string | null>(null)
  const pick = (id: string) => { setPicked(id); act({ type: 'choose', pair: task.id, option: id }).then(() => setPicked(null)) }
  return (
    <div className="choose" ref={useTop<HTMLDivElement>()}>
      <div className="head"><h2>Line {work.done + 1} of {work.total}</h2><Progress work={work} /></div>
      {work.done === 0 && <p>{task.intro}</p>}
      <Changed work={work} />
      <p className="tag">{task.line}</p>
      <div className="images">
        {task.images.map((o) => (
          <button key={o.id} data-id={o.id} aria-label={o.alt} disabled={picked !== null} className={picked === o.id ? 'picked' : ''} onClick={() => pick(o.id)}><img src={src(o.photo)} alt="" width={640} height={480} /></button>
        ))}
      </div>
    </div>
  )
}
