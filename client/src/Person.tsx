import { useState } from 'react'
import type { PersonTask, Work } from '../../shared/types.ts'
import { Progress, type PageProps } from './App.tsx'

/** Two messages, one was written by a person. The score is the only answer the player gets. */
export function Person({ work, task, act }: { work: Work; task: PersonTask; act: PageProps['act'] }) {
  const [picked, setPicked] = useState<string | null>(null)
  const pick = (id: string) => { setPicked(id); act({ type: 'choose', pair: task.id, option: id }).then(() => setPicked(null)) }
  return (
    <div className="pair">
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
