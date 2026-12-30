import { useState } from 'react'
import type { PersonTask, Work } from '../../shared/types.ts'
import { Progress, useTop, type PageProps } from './App.tsx'

/** Stays on the list of the day's work once all pairs are done. */
export const Result = ({ work }: { work: Work }) => work.result && <p className="corrected" role="status">You recognized {work.result.found} of {work.total} people. {work.result.text}</p>

/** Two messages, one was written by a person. The score is the only answer the player gets. */
export function Person({ work, task, act }: { work: Work; task: PersonTask; act: PageProps['act'] }) {
  const [picked, setPicked] = useState<string | null>(null)
  const pick = (id: string) => { setPicked(id); act({ type: 'choose', pair: task.id, option: id }).then(() => setPicked(null)) }
  return (
    <div className="pair" ref={useTop<HTMLDivElement>()}>
      <div className="head"><h2>Pair {work.done + 1} of {work.total}</h2><Progress work={work} /></div>
      {work.done === 0 && <p>{task.intro}</p>}
      <p>Which one sounds more like a person?</p>
      <div className="messages">
        {task.options.map((o) => (
          <button key={o.id} data-id={o.id} disabled={picked !== null} className={picked === o.id ? 'picked' : ''} onClick={() => pick(o.id)}>{o.text}</button>
        ))}
      </div>
    </div>
  )
}
