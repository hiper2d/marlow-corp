import { useEffect, useRef, useState, type FormEvent } from 'react'
import { DOMAIN, type Comment, type Question } from '../../shared/types.ts'
import type { PageProps } from './App.tsx'

export function Survey({ questions, work, act }: { questions: Question[]; work: number; act: PageProps['act'] }) {
  const [chosen, setChosen] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const ready = questions.every((q) => chosen[q.id])
  const submit = (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    act({ type: 'survey', work, answers: questions.map((q) => chosen[q.id]) }).then((ok) => { if (!ok) setBusy(false) })
  }
  return (
    <form className="survey" onSubmit={submit}>
      <h2>Set finished</h2>
      <p>Before you go on, please answer {questions.length} short questions.</p>
      {questions.map((q) => (
        <fieldset key={q.id}>
          <legend>{q.text}</legend>
          {q.options.map((o) => (
            <label key={o.id} className="option">
              <input type="radio" name={q.id} checked={chosen[q.id] === o.id} onChange={() => setChosen({ ...chosen, [q.id]: o.id })} />
              {o.text}
            </label>
          ))}
        </fieldset>
      ))}
      <div className="send"><button className="primary" disabled={!ready || busy}>Send answers</button></div>
    </form>
  )
}

export function Feedback({ comments, more }: { comments: Comment[]; more: boolean }) {
  // The questions were long, and the button was at their end.
  const top = useRef<HTMLHeadingElement>(null)
  useEffect(() => { top.current?.closest('.page')?.scrollTo(0, 0) }, [])
  return (
    <>
      <h2 ref={top}>Thank you. Your set is finished.</h2>
      <p>This is what others wrote about it.</p>
      {comments.map((c, i) => (
        <article key={i} className="well comment">
          {c.text}
          <footer>
            {c.address ? <><span>{c.from}, {c.address}</span><a className="button" href={`#write/${c.address.replace(DOMAIN, '')}`}>Write</a></> : <span>No address given</span>}
          </footer>
        </article>
      ))}
      <p className="row">{more && <a className="button" href="#labeling">Today's work</a>}<a className="button" href="#inbox">Go to inbox</a></p>
    </>
  )
}
