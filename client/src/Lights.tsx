import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import type { Floor, Work } from '../../shared/types.ts'
import { Progress, type PageProps } from './App.tsx'

/** Rooms the player wants to leave on. Only a note for themselves, so it stays in this tab. */
function useMarks(key: string) {
  const [marks, setMarks] = useState<{ key: string; rooms: number[] }>({ key: '', rooms: [] })
  useEffect(() => {
    let rooms: number[] = []
    try { rooms = JSON.parse(sessionStorage.getItem(key) ?? '[]') } catch { /* start without */ }
    setMarks({ key, rooms })
  }, [key])
  const toggle = (room: number) => setMarks((m) => {
    const rooms = m.rooms.includes(room) ? m.rooms.filter((r) => r !== room) : [...m.rooms, room]
    sessionStorage.setItem(key, JSON.stringify(rooms))
    return { key, rooms }
  })
  return [marks.key === key ? marks.rooms : [], toggle] as const
}

const LOOSE = 900, STEP = 260 // milliseconds: hanging by a corner, then one row down at a time

/** While a number falls, the rooms that go dark because of it stay lit, and the count waits. */
function useFall(floor: Floor, pressed: number | null) {
  const last = useRef(floor), [late, setLate] = useState<number[] | null>(null)
  useLayoutEffect(() => {
    const was = last.current
    last.current = floor
    if (floor.fell === null || was.id !== floor.id || was.fell !== null || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setLate(floor.rooms.flatMap((r, i) => typeof r === 'number' && was.rooms[i] === 'lit' && i !== pressed ? [i] : []))
  }, [floor, pressed])
  const rows = floor.fell === null ? 0 : floor.rooms.length / floor.width - Math.floor(floor.fell / floor.width)
  useEffect(() => {
    if (!late) return
    const timer = setTimeout(() => setLate(null), LOOSE + rows * STEP + 500)
    return () => clearTimeout(timer)
  }, [late, rows])
  return { late, rows }
}

export function Lights({ work, day, act }: { work: Work; day: number; act: PageProps['act'] }) {
  const { lastFloor } = work, task = work.task?.type === 'lights' ? work.task : null
  // A floor that was just finished stays on the screen until the player moves on.
  const [left, setLeft] = useState(lastFloor?.id)
  const showLast = lastFloor && (lastFloor.id !== left || !task)
  const floor = showLast ? lastFloor : task!.floor
  const [marking, setMarking] = useState(false)
  const [marks, toggle] = useMarks(`marlow-marks:${day}:${floor.id}`)
  const [busy, setBusy] = useState<number | null>(null)
  const [pressed, setPressed] = useState<number | null>(null)
  const { late, rows } = useFall(floor, pressed)
  /** How many people were seen before the last press. More now means that one was startled. */
  const [before, setBefore] = useState<number | null>(null)
  const found = floor.rooms.filter((r) => r === 'busy').length
  const startled = before !== null && found > before

  const press = (room: number) => {
    if (marking) return toggle(room)
    if (marks.includes(room)) return
    setBusy(room); setPressed(room); setBefore(found)
    act({ type: 'switch', floor: floor.id, room }).finally(() => setBusy(null))
  }
  const ask = () => { setBefore(null); setMarking(false); act({ type: 'hint', floor: floor.id }) }
  const say = showLast && floor.note ? floor.note : showLast ? `${floor.name} is dark. ${floor.people} people are still working.`
    : startled ? `${floor.said ? `"${floor.said}"` : 'Somebody was working there.'} The light is back on.`
      : late ? '' : floor.hint !== null ? 'This one is empty. I looked.' : floor.fell !== null ? 'The number was correct.'
      : floor.note && !marking ? floor.note
      : floor.porter !== null && !marking ? 'The other porter is doing his round. The numbers count him, too.'
      : floor.moved ? 'The numbers are correct.' : marking ? 'Tap a room to mark it. A marked room stays on.' : 'Tap a room to switch its light off.'
  return (
    <div className="lights">
      <div className="head"><h2>{floor.name}</h2><Progress work={work} /></div>
      {task && !showLast && work.done === 0 && <p className="intro">{task.intro}</p>}
      <p>People on this floor: <b>{floor.people + (late ? 1 : 0)}</b>{floor.porter !== null && ', and the other porter'}.{!showLast && <> Marked or seen: <b>{marks.filter((r) => floor.rooms[r] === 'lit').length + found}</b></>}</p>
      <div className="floor well" style={{ gridTemplateColumns: `repeat(${floor.width}, 1fr)`, maxWidth: floor.width * 58 }}>
        {floor.rooms.map((now, i) => {
          const r = late?.includes(i) ? 'lit' : now
          const marked = r === 'lit' && marks.includes(i)
          const porter = i === floor.porter && !late, letter = r === 0 && !porter ? floor.letters.find((l) => l.room === i)?.letter : undefined
          const what = porter ? 'dark, the other porter is here' : letter ? `dark, the letter ${letter}` : r === 'lit' ? (marked ? 'light on, marked' : 'light on') + (i === floor.hint ? ', the assistant says it is empty' : '') : r === 'busy' ? 'somebody is working' : `dark, ${r} around it`
          return (
            <button key={i} className={`room ${r === 'lit' ? 'lit' : r === 'busy' ? 'lit seen' : 'dark'} ${i === floor.hint ? 'hinted' : ''}`} aria-label={`Room ${i + 1}, ${what}`}
              disabled={!!showLast || r !== 'lit' || busy !== null || !!late} onClick={() => press(i)}>
              {r === 'busy' || marked || (showLast && r === 'lit') ? <Person faint={r !== 'busy' && !showLast} /> : porter ? <Person porter /> : letter ? <span className="spelled">{letter}</span> : typeof r === 'number' && r > 0 ? r : ''}
            </button>
          )
        })}
        {late && floor.fell !== null && (
          <span className="falling" aria-hidden="true" style={{
            width: `${100 / floor.width}%`, left: `${floor.fell % floor.width * 100 / floor.width}%`, height: `${100 / (floor.rooms.length / floor.width)}%`,
            '--from': `${Math.floor(floor.fell / floor.width) * 100 / (floor.rooms.length / floor.width)}%`,
            animation: `loose ${LOOSE}ms both, fall ${rows * STEP}ms steps(${rows}) ${LOOSE}ms both, gone 200ms ${LOOSE + rows * STEP + 200}ms both`,
          } as CSSProperties}>1</span>
        )}
      </div>
      {floor.lying !== null && (
        <div className="ground" aria-hidden="true" style={{ maxWidth: floor.width * 58 }}>
          <span style={{ left: `${(floor.lying + .5) * 100 / floor.width}%` }}>1</span>
        </div>
      )}
      <p className="hint" role="status">{say}</p>
      {!showLast ? (
        <div className="row tools">
          <button aria-pressed={!marking} className={marking ? '' : 'down'} onClick={() => setMarking(false)}>Switch off</button>
          <button aria-pressed={marking} className={marking ? 'down' : ''} onClick={() => setMarking(true)}>Mark: somebody is here</button>
          <button onClick={ask}>Show me an empty room</button>
        </div>
      ) : task ? <button className="primary" onClick={() => { setLeft(floor.id); setMarking(false); setBefore(null) }}>Next floor</button>
        : <><p>Your round is finished. Good night to everybody.</p><p className="row"><a className="button" href="#labeling">Today's work</a><a className="button" href="#inbox">Go to inbox</a></p></>}
    </div>
  )
}

function Person({ faint, porter }: { faint?: boolean; porter?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" width="24" height="24" aria-hidden="true" fill={porter ? '#ffffff' : faint ? '#b0a030' : '#000080'} shapeRendering="crispEdges">
      <path d="M6 2h4v1h1v4h-1v1H6V7H5V3h1zM4 9h8v1h1v5H3v-5h1z" />
    </svg>
  )
}
