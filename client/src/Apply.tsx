// The aptitude test. In character, unlike the other pages out here, so its first page says that it is a part of the game.
// Everything stays on this device.
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { own, photoOf, QUESTIONS, result, ROOM_LIMIT, tidyRoom, type Answers, type Applied } from '../../shared/apply.ts'

export const DONE = 'marlow-applied'
const NOW = 'marlow-applying'
export const read = <T,>(store: Storage, key: string): T | null => { try { return JSON.parse(store.getItem(key)!) as T | null } catch { return null } }

/** `before` stays as it was when the test began: finishing it doesn't change the letter. */
/** A double click is one answer, not two. In milliseconds. */
const TOO_SOON = 350
type Now = { answers: Answers; before: Applied | null }

export function Apply() {
  const [before, setBefore] = useState(() => { const now = read<Now>(sessionStorage, NOW); return now ? now.before : read<Applied>(localStorage, DONE) })
  const [answers, setAnswers] = useState<Answers | null>(() => read<Now>(sessionStorage, NOW)?.answers ?? null)
  const [room, setRoom] = useState('')
  const top = useRef<HTMLHeadingElement>(null), at = answers ? QUESTIONS.findIndex((q) => !Object.hasOwn(answers, q.id)) : -1
  const shown = useRef(0)
  useEffect(() => { top.current?.focus(); scrollTo(0, 0); shown.current = performance.now() }, [at, !answers])

  const keep = (all: Answers) => { sessionStorage.setItem(NOW, JSON.stringify({ answers: all, before } satisfies Now)); setAnswers(all) }
  const answer = (id: string, said: string) => {
    if (performance.now() - shown.current < TOO_SOON) return
    const all = { ...answers, [id]: said }
    if (QUESTIONS.every((q) => Object.hasOwn(all, q.id))) localStorage.setItem(DONE, JSON.stringify({ times: (before?.times ?? 0) + 1, last: all } satisfies Applied))
    keep(all)
  }
  /** The letter can be read again until one goes on from here. */
  const leave = () => sessionStorage.removeItem(NOW)

  if (!answers) return (
    <>
      <h1 ref={top} tabIndex={-1}>Open positions: 1</h1>
      <p><b>Labeler, from home.</b> You look at pictures and say what is in them. No experience is needed. The position has just become free.</p>
      <p>Please take our aptitude test first. It has ten questions and takes about three minutes.</p>
      <p className="small">This test is part of the game. What you answer stays on this device and is never sent anywhere. Please don't write anything private.</p>
      {before && <p className="small">This device still has your answers from last time. <button onClick={() => { localStorage.removeItem(DONE); setBefore(null) }}>Delete them</button></p>}
      <div className="choices"><button className="primary" onClick={() => keep({})}>Start the test</button><a className="button" href="#menu">Back to the menu</a></div>
    </>
  )
  if (at < 0) return (
    <>
      <h1 ref={top} tabIndex={-1}>Your application</h1>
      {result(answers, before).map((p) => <p key={p}>{p}</p>)}
      <p>Human Resources<br />Marlow Corp</p>
      <div className="choices"><a className="button primary" href="#login/new" onClick={leave}>Start work</a><a className="button" href="#menu" onClick={leave}>Back to the menu</a></div>
    </>
  )

  const q = QUESTIONS[at], last = QUESTIONS[at - 1], said = last?.then?.[answers[last.id]]
  const write = (e: FormEvent) => { e.preventDefault(); const s = tidyRoom(room); if (s) answer(q.id, s) }
  return (
    <>
      <p className="small">Question {at + 1} of {QUESTIONS.length}</p>
      {said && <p role="status" className="said">{said}</p>}
      <h1 ref={top} tabIndex={-1} className="asked">{(before && q.again) || q.text}</h1>
      {q.photo && <img className="picture" src={`/p/${photoOf(before).picture}.svg`} alt={`${photoOf(before).people === '6' ? 'Six' : 'Five'} office workers in front of a beige wall.`} />}
      {q.write ? (
        <form onSubmit={write}>
          <label>Your sentence<input value={room} maxLength={ROOM_LIMIT} autoComplete="off" onChange={(e) => setRoom(e.target.value)} /></label>
          <button className="primary" disabled={!room.trim()}>Next</button>
        </form>
      ) : <div className="choices">{Object.entries(q.options!).map(([id, text]) => <button key={id} onClick={() => answer(q.id, id)}>{own(text, answers)}</button>)}</div>}
    </>
  )
}
