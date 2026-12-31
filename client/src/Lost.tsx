import { useState } from 'react'
import type { LostTask, Work } from '../../shared/types.ts'
import { Progress, useTop, type PageProps } from './App.tsx'

/** Something was found, and the book says who has asked for what. */
export function Lost({ work, task, act }: { work: Work; task: LostTask; act: PageProps['act'] }) {
  const [picked, setPicked] = useState<string | null>(null)
  const sort = (box: string) => { setPicked(box); act({ type: 'sort', item: task.id, box }).then(() => setPicked(null)) }
  return (
    <div className="lost" ref={useTop<HTMLDivElement>()}>
      <div className="head"><h2>Item {work.done + 1} of {work.total}</h2><Progress work={work} /></div>
      {work.done === 0 && <p>{task.intro}</p>}
      <Why text={work.why} />
      <p className="tag">{task.item}</p>
      <div className="boxes">
        {task.boxes.map((b) => <button key={b.id} data-id={b.id} disabled={picked !== null} className={picked === b.id ? 'picked' : ''} onClick={() => sort(b.id)}>{b.text}</button>)}
      </div>
      <h3>The book</h3>
      <ul className="well book">{task.book.map((line) => <li key={line}>{line}</li>)}</ul>
    </div>
  )
}

export const Why = ({ text }: { text: string | null }) => text && <p className="corrected" role="status">That one should have gone somewhere else. <b>{text}</b></p>
