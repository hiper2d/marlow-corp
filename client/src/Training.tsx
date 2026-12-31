import { useEffect, useState } from 'react'
import type { Training, View } from '../../shared/types.ts'
import { Columns, goOn, type PageProps } from './App.tsx'

/** How far the player has read, so that a look at the mail or a reload doesn't start the slides again. Gone with the tab. */
const READ = 'marlow-slide'
const readSoFar = (t: Training) => { const [title, slide] = JSON.parse(sessionStorage.getItem(READ) ?? '[]') as [string?, number?]; return title === t.title ? Math.min(slide!, t.slides.length) : 0 }

/** Slides, then questions. Which question is next comes from the server; the slides can be read again. */
export function TrainingPage({ training: t, act }: { training: Training; act: PageProps['act'] }) {
  const [slide, setSlide] = useState(t.number > 1 || t.hint ? t.slides.length : readSoFar(t))
  useEffect(() => { sessionStorage.setItem(READ, JSON.stringify([t.title, slide])) }, [t.title, slide])
  const [busy, setBusy] = useState(false)
  /** Wrong answers to this question, so a second wrong one is seen too. */
  const [tried, setTried] = useState<string[]>([])
  const now = t.slides[slide], reading = !!now
  useEffect(() => { goOn(document.querySelector<HTMLElement>('.training h2')) }, [reading])
  if (now) {
    return (
      <div className="training">
        <h2>Training: {t.title}</h2>
        <div className="well slide"><h3>{now.title}</h3><p>{now.text}</p></div>
        <div className="row">
          <button disabled={slide === 0} onClick={() => setSlide(slide - 1)}>Back</button>
          <button className="primary" onClick={() => setSlide(slide + 1)}>Next</button>
          <span>{slide + 1} of {t.slides.length}</span>
        </div>
      </div>
    )
  }
  const answer = (option: string) => { setBusy(true); setTried([...tried, `${t.number}${option}`]); sessionStorage.removeItem(READ); act({ type: 'train', number: t.number, option }).finally(() => setBusy(false)) }
  return (
    <div className="training">
      <h2>Question {t.number} of {t.total}</h2>
      <div className="choices">
        <p>{t.question}</p>
        {t.options.map((o) => <button key={o.id} disabled={busy || (!!t.hint && tried.includes(`${t.number}${o.id}`))} onClick={() => answer(o.id)}>{o.text}</button>)}
      </div>
      <p className="hint" role="status">{t.hint}</p>
      <button onClick={() => setSlide(0)}>Read the slides again</button>
    </div>
  )
}

/** What is finished, and its slides to read again. No questions: those are only asked once. */
export function Trainings({ view, number }: { view: View; number?: string }) {
  const [slide, setSlide] = useState(0)
  const course = view.courses[Number(number) - 1], now = course?.slides[slide]
  if (now) {
    return (
      <div className="training">
        <h2>Training: {course.title}</h2>
        <div className="well slide"><h3>{now.title}</h3><p>{now.text}</p></div>
        <div className="row">
          <button disabled={slide === 0} onClick={() => setSlide(slide - 1)}>Back</button>
          <button disabled={slide === course.slides.length - 1} onClick={() => setSlide(slide + 1)}>Next</button>
          <span>{slide + 1} of {course.slides.length}</span>
          <a className="button" href="#training">Close</a>
        </div>
      </div>
    )
  }
  return (
    <>
      <h2>Training</h2>
      <p>{view.training ? 'One training is waiting for you.' : 'You have finished every training there is today.'}</p>
      {view.training && <p><a className="button primary" href="#training">Go to training</a></p>}
      {view.courses.length > 0 && <Columns names={['Training', 'Status']} />}
      <ul className="well list work">
        {view.courses.map((c, i) => <li key={i}><a href={`#training/${i + 1}`}><span>{c.title}</span><span>Finished. Read it again</span></a></li>)}
        {view.courses.length === 0 && <li className="none">Nothing finished yet.</li>}
      </ul>
      {!view.training && <a className="button" href="#labeling">Go to labeling</a>}
    </>
  )
}
