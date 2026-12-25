import { useState } from 'react'
import type { Training } from '../../shared/types.ts'
import type { PageProps } from './App.tsx'

/** Slides, then questions. Which question is next comes from the server; the slides can be read again. */
export function TrainingPage({ training: t, act }: { training: Training; act: PageProps['act'] }) {
  const [slide, setSlide] = useState(t.number > 1 || t.hint ? t.slides.length : 0)
  const [busy, setBusy] = useState(false)
  /** Wrong answers to this question, so a second wrong one is seen too. */
  const [tried, setTried] = useState<string[]>([])
  const now = t.slides[slide]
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
  const answer = (option: string) => { setBusy(true); setTried([...tried, `${t.number}${option}`]); act({ type: 'train', number: t.number, option }).finally(() => setBusy(false)) }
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
