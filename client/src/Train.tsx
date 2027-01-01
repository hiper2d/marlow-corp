import { useState } from 'react'
import type { TrainTask, Work } from '../../shared/types.ts'
import { Progress, useTop, type PageProps } from './App.tsx'
import { Rails } from './Rails.tsx'

/** Signals. The player says which track the next train takes. */
export function Train({ work, task, act }: { work: Work; task: TrainTask; act: PageProps['act'] }) {
  const [picked, setPicked] = useState<string | null>(null)
  const route = (track: string) => { setPicked(track); act({ type: 'route', train: task.id, track }).then(() => setPicked(null)) }
  const at = task.tracks.findIndex((t) => t.id === picked)
  return (
    <div className="train" ref={useTop<HTMLDivElement>()}>
      <div className="head"><h2>Train {work.done + 1} of {work.total}</h2><Progress work={work} /></div>
      {work.done === 0 && <p>{task.intro}</p>}
      <Report text={work.report} />
      {/* A train has just gone by: it is dark for a moment, and then the next one is there. */}
      <div key={task.id} className={work.done > 0 ? 'passed' : undefined}><Rails on={task.tracks.map((t) => t.on)} picked={at} /></div>
      <div className="boxes">
        {task.tracks.map((t, i) => <button key={t.id} data-id={t.id} disabled={picked !== null} className={picked === t.id ? 'picked' : ''} onClick={() => route(t.id)}><b>Track {i + 1}.</b> {t.text}</button>)}
      </div>
      <p>The lamps only show the way. Nothing here stops a train.</p>
    </div>
  )
}

export const Report = ({ text }: { text: string | null }) => text && <p className="corrected" role="status">{text}</p>
