import { useState } from 'react'
import type { SwitchTask, Work } from '../../shared/types.ts'
import { Progress, useTop, type PageProps } from './App.tsx'

const src = (photo: string) => `${import.meta.env.BASE_URL}p/${photo}.jpg`

/** The room of the last round, the way the player left it. */
export const Room = ({ work }: { work: Work }) => work.room && (
  <figure className="corrected changed" role="status">
    <img src={src(work.room.photo)} alt={work.room.dark ? 'The same place in the dark.' : work.room.alt} className={work.room.dimmed ? 'dimmed' : ''} />
    <figcaption>{work.room.text}</figcaption>
  </figure>
)

/** One light, two buttons. */
export function Night({ work, task, act }: { work: Work; task: SwitchTask; act: PageProps['act'] }) {
  const [picked, setPicked] = useState<string | null>(null), [ready, setReady] = useState(false)
  const pick = (id: string) => { setPicked(id); act({ type: 'choose', pair: task.id, option: id }).then(() => setPicked(null)) }
  return (
    <div className="night" ref={useTop<HTMLDivElement>()}>
      <div className="head"><h2>Light {work.done + 1} of {work.total}</h2><Progress work={work} /></div>
      {work.done === 0 && <p>{task.intro}</p>}
      <Room work={work} />
      <div className="round">
      <div>
      <img className="picture well" src={src(task.photo)} alt={task.alt} onLoad={() => setReady(true)} onError={() => setReady(true)} />
      <p className="tag">{task.line}</p>
      <div className="row">
        {[['off', 'Switch it off'], ['on', 'Leave it on']].map(([id, text]) => <button key={id} data-id={id} disabled={picked !== null || !ready} onClick={() => pick(id)}>{text}</button>)}
      </div>
      </div>
      <fieldset className="floors">
        <legend>Lights</legend>
        <ul>
          {task.floors.map((f) => <li key={f.name} className={f.here ? 'here' : ''} aria-current={f.here || undefined}><i className={f.lit ? 'lit' : ''} />{f.name}<span>{f.lit ? 'On' : 'Off'}</span></li>)}
        </ul>
      </fieldset>
      </div>
    </div>
  )
}
