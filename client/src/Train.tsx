import { useState } from 'react'
import type { TrainTask, Work } from '../../shared/types.ts'
import { Progress, type PageProps } from './App.tsx'

/** An old signal panel. The player says which track the next train takes. */
export function Train({ work, task, act }: { work: Work; task: TrainTask; act: PageProps['act'] }) {
  const [picked, setPicked] = useState<string | null>(null)
  const route = (track: string) => { setPicked(track); act({ type: 'route', train: task.id, track }).then(() => setPicked(null)) }
  const at = task.tracks.findIndex((t) => t.id === picked)
  return (
    <div className="train">
      <div className="head"><h2>Train {work.done + 1} of {work.total}</h2><Progress work={work} /></div>
      {work.done === 0 && <p>{task.intro}</p>}
      <Report text={work.report} />
      <svg className="well signals" viewBox="0 0 400 130" role="img" aria-label="A signal panel. One track comes in on the left and splits into two. A lamp is lit on each of them.">
        <path d="M0 65H130L180 30H400M130 65L180 100H400" fill="none" stroke="#6f7f6a" strokeWidth="10" />
        {at >= 0 && <path d={at ? 'M0 65H130L180 100H400' : 'M0 65H130L180 30H400'} fill="none" stroke="#f0d060" strokeWidth="10" />}
        <rect x="14" y="51" width="62" height="28" fill="#20302a" stroke="#000" strokeWidth="2" /><rect x="58" y="57" width="11" height="10" fill="#f0d060" />
        {[30, 100].map((y, i) => <g key={y}><circle cx="300" cy={y} r="15" fill="#ffe680" stroke="#000" strokeWidth="2" /><text x="226" y={y + 6} textAnchor="middle" fontSize="17" stroke="#c8d0c0" strokeWidth="5" paintOrder="stroke">{i + 1}</text></g>)}
      </svg>
      <div className="boxes">
        {task.tracks.map((t, i) => <button key={t.id} data-id={t.id} disabled={picked !== null} className={picked === t.id ? 'picked' : ''} onClick={() => route(t.id)}><b>Track {i + 1}.</b> {t.text}</button>)}
      </div>
      <p>Spare lamps: {task.lamps}</p>
    </div>
  )
}

export const Report = ({ text }: { text: string | null }) => text && <p className="corrected" role="status">{text}</p>
