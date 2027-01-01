import { useEffect, useState } from 'react'
import type { View } from '../../shared/types.ts'
import type { PageProps } from './App.tsx'

const AWAY = 'marlow-helper'

/** The assistant in the corner. Its lines come from the server; it never covers the menu. Told to be quiet, it is quiet for the rest of the workday, except when a line is important. */
export function Helper({ helper, day, act, think }: { helper: View['helper']; day: number; act: PageProps['act']; /** Lets it find something of its own to say. */ think: () => void }) {
  const [quietOn, setQuietOn] = useState(localStorage.getItem(AWAY)), [busy, setBusy] = useState(false)
  const keep = (value: string) => { localStorage.setItem(AWAY, value); setQuietOn(value) }
  const quiet = quietOn === String(day), line = quiet && !helper.line?.important ? null : helper.line, away = quiet && !line
  // Nobody is asked for a line that won't be shown.
  const thinking = !!helper.thinking && !quiet
  useEffect(() => { if (thinking) think() }, [thinking, think])
  // Whoever clicks on it wants help, so it says its last line once more. Only a button silences it.
  const [asked, setAsked] = useState<string | null>(null), again = !line && !away && asked === helper.again
  // Whoever has silenced it should know how to get it back.
  const [told, setTold] = useState(false)
  useEffect(() => { if (told) { const t = setTimeout(() => setTold(false), 5000); return () => clearTimeout(t) } }, [told])
  const heard = () => { if (line) { setBusy(true); act({ type: 'heard', line: line.id }).finally(() => setBusy(false)) } }
  // An important line would stay where it is, so it has to be over as well.
  const hush = () => { keep(String(day)); setAsked(null); setTold(true); if (line?.important) heard() }
  const poke = () => { if (line) return heard(); if (quiet) { keep('here'); setTold(false) } setAsked(again ? null : helper.again) }
  return (
    <div className={`helper ${away ? 'away' : ''}`}>
      <div role="status">
        {(line || again) && (
          <div className={`bubble ${again ? 'again' : ''}`}>
            <p>{line?.text ?? helper.again}</p>
            <div className="row"><button disabled={busy} onClick={line ? heard : () => setAsked(null)}>OK</button><button disabled={busy} onClick={hush}>Be quiet</button></div>
          </div>
        )}
        {told && away && <p className="told">Quiet until tomorrow, unless it matters. Click again to undo.</p>}
      </div>
      <button className="face" aria-label={away ? 'Assistant: come back' : 'Assistant'} onClick={poke}><Shape shape={helper.shape} /></button>
    </div>
  )
}

const FRIDGE = <><path d="M12 12h24v32H12z" fill="#e8eef0" /><path d="M12 25h24M32 17v5M32 29v8" /></>
const parrot = (x: number, y: number, s: number) => (
  <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M14 40 L10 47 L20 41 Z" fill="#c03020" /><path d="M12 24 Q10 6 24 6 Q37 7 35 22 Q34 41 22 42 Q12 40 12 24 Z" fill="#30a040" />
    <path d="M33 14 Q43 15 38 24 Q36 20 32 20 Z" fill="#f0b020" /><path d="M15 24 Q25 22 25 36 Q16 36 15 24 Z" fill="#207030" /><circle cx="28" cy="15" r="2" fill="#000" />
  </g>
)
/** It looks the way the player described one picture. Before that, like nothing. */
function Shape({ shape }: { shape: View['helper']['shape'] }) {
  return (
    <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true" stroke="#000" strokeWidth="1.8" strokeLinejoin="round" fill="none">
      {shape === 'a' ? <>{FRIDGE}<path d="M8 12h32M15 12V4h18v8" fill="#208030" /><circle cx="19" cy="18" r="1.6" fill="#000" /><circle cx="27" cy="18" r="1.6" fill="#000" /></>
        : shape === 'b' ? parrot(0, 0, 1)
          : shape === 'c' ? <><path d="M7 5h34v40H7z" fill="#f4f8f8" /><path d="M7 25h34" />{parrot(12, 4, .43)}{parrot(13, 25, .43)}</>
            : shape === 'd' ? <><path d="M15 6h18l7 18H8z" fill="#d8c890" /><path d="M24 24v16M14 42h20" strokeWidth="3" /><circle cx="20" cy="16" r="1.6" fill="#000" /><circle cx="28" cy="16" r="1.6" fill="#000" /></>
              : <><path d="M12 8h24v32H12z" strokeDasharray="3 4" stroke="#606060" /><circle cx="20" cy="21" r="1.6" fill="#000" stroke="none" /><circle cx="28" cy="21" r="1.6" fill="#000" stroke="none" /></>}
    </svg>
  )
}
