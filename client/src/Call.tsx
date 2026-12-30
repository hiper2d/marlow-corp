import { useState } from 'react'
import type { CallTask, Work } from '../../shared/types.ts'
import { Progress, useTop, type PageProps } from './App.tsx'

/** A telephone call, written down. Every line gets a speaker, then the whole call is sent. */
export function Call({ work, task, act }: { work: Work; task: CallTask; act: PageProps['act'] }) {
  const [marks, setMarks] = useState<(1 | 2 | null)[]>(() => task.lines.map((_, i) => i === 0 ? 1 : i === 1 ? 2 : null))
  const [busy, setBusy] = useState(false)
  const left = marks.filter((m) => m === null).length
  const send = () => { setBusy(true); act({ type: 'mark', call: task.id, marks: marks.map((m) => m ?? 1) }).finally(() => setBusy(false)) }
  return (
    <div className="call" ref={useTop<HTMLDivElement>()}>
      <div className="head"><h2>{task.title}</h2><Progress work={work} /></div>
      {work.done === 0 && <p>{task.intro}</p>}
      <p>Speakers detected: <b>2</b></p>
      <ol className="well">
        {task.lines.map((text, i) => (
          <li key={i}>
            <span>{text}</span>
            <span className="who" role="group" aria-label={`Who says: ${text}`}>
              {([1, 2] as const).map((n) => (
                <button key={n} disabled={i < 2 || busy} aria-pressed={marks[i] === n} aria-label={`Speaker ${n}`} className={marks[i] === n ? 'down' : ''}
                  onClick={() => setMarks(marks.map((m, j) => j === i ? n : m))}>{n}</button>
              ))}
            </span>
          </li>
        ))}
      </ol>
      <p className="row"><button className="primary" disabled={left > 0 || busy} onClick={send}>Send</button><span className="left">{left > 0 ? `${left} ${left === 1 ? 'line' : 'lines'} left` : ''}</span></p>
    </div>
  )
}
