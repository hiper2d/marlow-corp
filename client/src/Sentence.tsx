import { useState, type FormEvent } from 'react'
import { ENDING_LIMIT, type Work } from '../../shared/types.ts'
import { Progress, type PageProps } from './App.tsx'

/** The guess is made before the player types, and comes from the server only afterwards. */
export function Sentence({ work, act }: { work: Work; act: PageProps['act'] }) {
  const { opened } = work, task = work.task?.type === 'sentence' ? work.task : null
  // An envelope that was just opened stays until the player moves on.
  const [left, setLeft] = useState(opened?.id)
  const [ending, setEnding] = useState('')
  const [busy, setBusy] = useState(false)
  const show = opened && (opened.id !== left || !task) ? opened : null
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!task || !ending.trim()) return
    setBusy(true)
    act({ type: 'finish', sentence: task.id, ending }).then((ok) => { if (ok) setEnding('') }).finally(() => setBusy(false))
  }
  return (
    <div className="sentence">
      <div className="head"><h2>Finish the sentence</h2><Progress work={work} /></div>
      {show ? (
        <>
          <p className="well line">{show.start} <b>{show.ending}</b></p>
          <div className="letter open"><small>It had written:</small><p>{show.start} <b>{show.guess}</b></p></div>
          <p role="status"><b>{show.same ? 'It guessed right. No points this time.' : 'It guessed wrong. You score.'}</b></p>
          <p>{show.said}</p>
          {task ? <button className="primary" autoFocus onClick={() => setLeft(show.id)}>Next sentence</button>
            : <><p>That was the last one. You surprised it {work.surprises} {work.surprises === 1 ? 'time' : 'times'} out of {work.total}. It would like to thank you for every one of them.</p>
              <p className="row"><a className="button" href="#labeling">Today's work</a><a className="button" href="#inbox">Go to inbox</a></p></>}
        </>
      ) : task && (
        <form key={task.id} onSubmit={submit}>
          <p>{work.done === 0 ? task.intro : 'Surprise it. You score when its guess is wrong.'}</p>
          <label className="well line">{task.start}
            <input autoFocus value={ending} maxLength={ENDING_LIMIT} autoComplete="off" placeholder="..." onChange={(e) => setEnding(e.target.value)} />
          </label>
          <div className="letter"><small>Its guess, sealed</small></div>
          <button className="primary" disabled={busy || !ending.trim()}>Open the envelope</button>
        </form>
      )}
    </div>
  )
}
