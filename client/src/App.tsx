import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import type { Action, Mail, PictureTask, Slip, View, Work } from '../../shared/types.ts'
import { getAnswer, getView, hasToken, hire, LoggedOut, logIn, logOut, send } from './api.ts'
import { Icon, type IconName } from './Icon.tsx'
import { Helper } from './Helper.tsx'
import { Lights } from './Lights.tsx'
import { Lost, Why } from './Lost.tsx'
import { Report, Train } from './Train.tsx'
import { Music } from './Music.tsx'
import { Call } from './Call.tsx'
import { isOutside, Outside } from './Outside.tsx'
import { Person, Result } from './Person.tsx'
import { Screen } from './Screen.tsx'
import { Sentence } from './Sentence.tsx'
import { Feedback, Survey } from './Survey.tsx'
import { Trainings, TrainingPage } from './Training.tsx'
import { Sent, SentPage, Write } from './Write.tsx'

/** The page lives in the address (#inbox, #inbox/m1), so the phone's back button works. */
function useRoute(): string[] {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const on = () => { setHash(location.hash); window.scrollTo(0, 0) }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return hash.replace('#', '').split('/')
}
export const go = (to: string) => { location.hash = to }

export function App() {
  const [page] = useRoute()
  // Leaving the portal keeps the day as it is.
  return isOutside(page) ? <Outside key={page} page={page} /> : <Inside />
}

function Inside() {
  const [view, setView] = useState<View | null>(null)
  const [loading, setLoading] = useState(hasToken())
  const [error, setError] = useState('')

  const fail = useCallback((e: unknown) => {
    if (e instanceof LoggedOut) { logOut(); setView(null) }
    setError(e instanceof Error ? e.message : 'Something went wrong.')
  }, [])

  const load = useCallback(() => {
    setLoading(true); setError('')
    getView().then(setView, fail).finally(() => setLoading(false))
  }, [fail])
  useEffect(() => { if (hasToken()) load() }, [load])

  /** True if the portal took it. */
  const act = useCallback((a: Action) => {
    setError('')
    return send(a).then((v) => { setView(v); return true }, (e) => { fail(e); return false })
  }, [fail])

  // An answer can come in while the player is doing nothing.
  const due = view && !view.clockedOut && !view.ending ? view.nextMail : null
  useEffect(() => {
    if (due === null) return
    const timer = setTimeout(() => { act({ type: 'look' }) }, due * 1000 + 300)
    return () => clearTimeout(timer)
  }, [view, due, act])

  // One mail after the other. If something goes wrong here, the mail is asked for again when `due` is over.
  const writing = !!view?.writing, asking = useRef(false)
  useEffect(() => {
    if (!writing || asking.current) return
    asking.current = true
    // Free before the new view is there: if the first model failed, the next one is asked right away.
    getAnswer().then((v) => { asking.current = false; setView(v) }, () => { asking.current = false })
  }, [view, writing])

  if (loading) return <main className="center"><p className="panel pad">Connecting to the portal...</p></main>
  if (!view && hasToken()) {
    return (
      <main className="center">
        <div className="panel pad">
          <p role="alert">{error}</p>
          <button onClick={load}>Try again</button>
        </div>
      </main>
    )
  }
  if (!view) return <Login notice={error} onView={(v) => { setError(''); go('inbox'); setView(v) }} />
  if (view.ending) return <Ended view={view} error={error} act={act} onLeave={() => { logOut(); setError(''); setView(null); go('login') }} />
  if (view.clockedOut) return <ClockedOut view={view} error={error} act={act} />
  if (view.screen) return <Screen screen={view.screen} act={act} />
  return <Portal view={view} error={error} act={act} />
}

/** The one button that isn't part of the story. */
function TitleBar({ news }: { news?: string | null }) {
  return (
    <div className="title">
      {news ? <a className="news" href="#inbox"><Icon name="mail" size={16} />New mail from {news}</a>
        : <h1><Icon name="computer" size={16} />Marlow Corp Employee Portal</h1>}
      <a className="exit" href="#menu">Exit</a>
    </div>
  )
}

/** The slip is printed once, and a reload must not lose it. It stays until the player has logged in, or closes the tab. */
const SLIP = 'marlow-slip'
function printed(): Slip | null {
  try { return JSON.parse(sessionStorage.getItem(SLIP) ?? 'null') } catch { return null }
}

function Login({ notice, onView }: { notice: string; onView: (v: View) => void }) {
  const [slip, setSlip] = useState<Slip | null>(printed)
  const [form, setForm] = useState<Slip>({ employee: '', password: '' })
  const [error, setError] = useState(notice)
  const [busy, setBusy] = useState(false)
  // Said where the player has just pressed something.
  const [printing, setPrinting] = useState(false)
  const run = (work: Promise<void>) => {
    setBusy(true); setError('')
    work.catch((e: Error) => setError(e.message)).finally(() => setBusy(false))
  }
  const print = () => { setPrinting(true); run(hire().then((s) => { sessionStorage.setItem(SLIP, JSON.stringify(s)); setSlip(s) })) }
  // Whoever starts a new game from the menu has said already that it is their first day. An unused slip is still good.
  const [, wish] = useRoute(), asked = useRef(false)
  useEffect(() => {
    if (wish !== 'new' || asked.current) return
    asked.current = true; history.replaceState(null, '', '#login')
    if (!slip) print()
  })
  const submit = (e: FormEvent) => { e.preventDefault(); setPrinting(false); run(logIn(form).then((v) => { sessionStorage.removeItem(SLIP); onView(v) })) }

  return (
    <main className="center">
      <div className="panel login">
        <TitleBar />
        <div className="pad">
          <p>Please log in to begin your workday.</p>
          <form onSubmit={submit}>
            <label>Employee number
              <input inputMode="numeric" autoComplete="off" value={form.employee}
                onChange={(e) => setForm({ ...form, employee: e.target.value })} />
            </label>
            <label>Password
              <input autoComplete="off" autoCapitalize="none" spellCheck={false} value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </label>
            {error && !printing && <p className="error" role="alert">{error}</p>}
            <button className="primary" disabled={busy}>Log in</button>
          </form>
          {slip ? (
            <div className="slip">
              <h2>Starting slip</h2>
              <p>Employee number: <b>{slip.employee}</b></p>
              <p>Password: <b>{slip.password}</b></p>
              <p>Keep this somewhere safe. Do not use a password of your own.</p>
              <button onClick={() => setForm(slip)}>Fill in the form for me</button>
            </div>
          ) : (
            <div className="first-day">
              <p>First day? You will need a starting slip.</p>
              <button disabled={busy} onClick={print}>Print my starting slip</button>
              {error && printing && <p className="error" role="alert">{error}</p>}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

export type PageProps = { view: View; error: string; act: (a: Action) => Promise<boolean> }

/** Who has just written, until the player looks into the inbox. The mails of a new morning are no news. */
function useNews(view: View, inInbox: boolean): string | null {
  const last = useRef({ day: view.day, count: view.mail.length }), [news, setNews] = useState<string | null>(null)
  useEffect(() => {
    const { day, count } = last.current
    last.current = { day: view.day, count: view.mail.length }
    if (inInbox || view.day !== day) setNews(null)
    else if (view.mail.length > count) setNews(view.mail.at(-1)!.from)
  }, [view, inInbox])
  return news
}

function Portal({ view, error, act }: PageProps) {
  const [page, id] = useRoute()
  const news = useNews(view, !['labeling', 'training', 'clock-out', 'write', 'sent'].includes(page))
  const unread = view.mail.filter((m) => !m.read).length
  const open = page === 'inbox' ? view.mail.find((m) => m.id === id) : undefined
  const sent = page === 'sent' ? view.sent.find((m) => m.id === id) : undefined
  const current = ['labeling', 'training', 'clock-out'].includes(page) ? page : 'inbox'
  const items: { to: string; icon: IconName; label: string; badge?: number }[] = [
    { to: 'inbox', icon: 'mail', label: 'Inbox', badge: unread },
    { to: 'labeling', icon: 'picture', label: 'Labeling' },
    { to: 'training', icon: 'book', label: 'Training', badge: view.training ? 1 : 0 },
    { to: 'clock-out', icon: 'door', label: 'Clock out' },
  ]
  return (
    <div className="portal">
      <header className="panel" role="status">
        <TitleBar news={news} />
      </header>
      <nav className="panel" aria-label="Portal">
        {items.map((i) => (
          <a key={i.to} href={`#${i.to}`} aria-current={current === i.to ? 'page' : undefined}>
            <Icon name={i.icon} />
            <span>{i.label}{i.badge ? ` (${i.badge})` : ''}</span>
          </a>
        ))}
      </nav>
      <main className="panel page">
        {error && <p className="error" role="alert">{error}</p>}
        {current === 'labeling' ? <Labeling view={view} act={act} number={id} /> : current === 'training' ? (view.training && !id ? <TrainingPage training={view.training} act={act} /> : <Trainings key={id} view={view} number={id} />)
          : current === 'clock-out' ? <ClockOut view={view} act={act} news={news} />
          : page === 'write' ? <Write key={id} view={view} act={act} to={id} answer={view.mail.find((m) => m.id === id)} />
            : sent ? <SentPage mail={sent} /> : page === 'sent' ? <Sent mail={view.sent} />
              : open ? <MailPage key={open.id} mail={open} act={act} /> : <Inbox mail={view.mail} late={view.late ? view.sent.filter((s) => s.state === 'Not opened yet').map((s) => s.to) : []} />}
      </main>
      <Helper helper={view.helper} day={view.day} act={act} />
      <footer className="panel">
        <span className="well">Employee {view.employee}</span>
        <span className="well">Quality {view.quality}%</span>
        <span className="well">Day {view.day}</span>
        <Music mood={view.clockOutBlocked === null ? 'evening' : view.work.every((w) => w.done === 0) ? 'morning' : 'day'} />
      </footer>
    </div>
  )
}

function Inbox({ mail, late }: { mail: Mail[]; late: string[] }) {
  return (
    <>
      <h2>Inbox</h2>
      <p className="row"><a className="button" href="#write">Write a mail</a><a className="button" href="#sent">Sent mail</a></p>
      {late.length > 0 && <p role="status">The mail is slow today. Not opened yet: {late.length === 1 ? 'your mail' : 'your mails'} to {[...new Set(late)].join(', ')}. You don't need to send {late.length === 1 ? 'it' : 'them'} again.</p>}
      <ul className="well list">
        {[...mail].reverse().map((m, i, all) => (
          <li key={m.id}>
            {m.day && m.day !== all[i - 1]?.day && <h3>Day {m.day}</h3>}
            <a href={`#inbox/${m.id}`} className={m.read ? '' : 'unread'}>
              <span>{m.from}</span><span>{m.subject}{m.answers && <small>You wrote: {m.answers}</small>}</span>
            </a>
          </li>
        ))}
      </ul>
    </>
  )
}

function MailPage({ mail, act }: { mail: Mail; act: PageProps['act'] }) {
  useEffect(() => { if (!mail.read) act({ type: 'readMail', id: mail.id }) }, [mail.id, mail.read, act])
  return (
    <>
      <p className="row"><a className="button" href="#inbox">Back to inbox</a>{mail.address.includes('@') && <a className="button" href={`#write/${mail.id}`}>Reply</a>}</p>
      <dl>
        <dt>From</dt><dd>{mail.from} &lt;{mail.address}&gt;</dd>
        <dt>Subject</dt><dd>{mail.subject}</dd>
      </dl>
      <div className="well body">{mail.body}</div>
      {mail.answers && <><p className="wrote">You wrote:</p><div className="body quote">{mail.answers}</div></>}
      {mail.headers && <details><summary>Delivery details</summary><pre className="well">{mail.headers}</pre></details>}
    </>
  )
}

function Labeling({ view, act, number }: Pick<PageProps, 'view' | 'act'> & { number?: string }) {
  if (view.training) {
    return (
      <>
        <h2>Labeling</h2>
        <p>You have a training to finish before you can label: <b>{view.training.title}</b>.</p>
        <a className="button primary" href="#training">Go to training</a>
      </>
    )
  }
  const more = view.work.length > 1
  const work = more ? view.work.find((w) => String(w.number) === number) : view.work[0]
  if (!work) return <WorkList work={view.work} />
  if (work.survey) return <><Corrected label={work.corrected} /><Guessed work={work} /><Survey questions={work.survey} work={work.number} act={act} /></>
  if (work.feedback) return <Feedback comments={work.feedback} more={more} />
  if (work.task?.type === 'picture') return <PictureQuestion key={work.task.picture} work={work} task={work.task} act={act} />
  if (work.task?.type === 'lost') return <Lost key={work.task.id} work={work} task={work.task} act={act} />
  if (work.task?.type === 'train') return <Train key={work.task.id} work={work} task={work.task} act={act} />
  if (work.task?.type === 'speaking') return <Call key={work.task.id} work={work} task={work.task} act={act} />
  if (work.task?.type === 'person') return <Person key={work.task.id} work={work} task={work.task} act={act} />
  if (work.opened || work.task?.type === 'sentence') return <Sentence key={work.number} work={work} act={act} />
  // The last floor stays on the screen.
  if (work.lastFloor || work.task) return <Lights key={work.number} work={work} day={view.day} act={act} />
  return <><Why text={work.why} /><Report text={work.report} /><Result work={work} /><WorkList work={view.work} /></>
}

function WorkList({ work }: { work: Work[] }) {
  return (
    <>
      <h2>Today's work</h2>
      {work.length === 0 && <p className="well body">There is nothing to label today.</p>}
      <ul className="well list work">
        {work.map((w) => (
          <li key={w.number}><a href={`#labeling/${w.number}`} className={w.finished ? '' : 'unread'}>
            <span>{w.title}</span><span>{w.finished ? 'Finished' : w.done === w.total ? 'A few questions left' : `${w.done} of ${w.total} done`}</span>
          </a></li>
        ))}
      </ul>
    </>
  )
}

export function Progress({ work }: { work: Work }) {
  const marks = work.marks, changed = marks?.filter((m) => m !== 'kept').length
  return (
    <div className="progress" role="progressbar" aria-label="Set progress" aria-valuemin={0} aria-valuemax={work.total} aria-valuenow={work.done} aria-valuetext={marks ? `${work.done} of ${work.total}, ${work.done - changed!} as expected` : undefined}>
      {Array.from({ length: work.total }, (_, i) => <span key={i} className={i < work.done ? `on ${marks?.[i] ?? ''}` : ''} />)}
    </div>
  )
}

function PictureQuestion({ work, task, act }: { work: Work; task: PictureTask; act: PageProps['act'] }) {
  const [picked, setPicked] = useState<string | null>(null)
  const top = useRef<HTMLHeadingElement>(null)
  // The next picture starts at the top, also on a phone where the last button was far down.
  useEffect(() => { top.current?.closest('.page')?.scrollTo(0, 0) }, [])
  const pick = (id: string) => {
    setPicked(id)
    // On success the next picture replaces this one. If the portal didn't answer, let them try again.
    act({ type: 'pick', picture: task.picture, description: id }).then(() => setPicked(null))
  }
  return (
    <div className="question">
      <h2 ref={top}>Picture {work.done + 1} of {work.total}</h2>
      <Progress work={work} />
      <Corrected label={work.corrected} />
      <Guessed work={work} />
      <Picture id={task.picture} alt={task.alt} />
      <div className="choices">
        <p>{task.again ? 'What did you say?' : 'Which description fits?'}</p>
        {task.options.map((o) => (
          <button key={o.id} data-id={o.id} disabled={picked !== null} className={picked === o.id ? 'picked' : ''} onClick={() => pick(o.id)}>{o.text}</button>
        ))}
      </div>
    </div>
  )
}

function Corrected({ label }: { label: Work['corrected'] }) {
  return label && <p className="corrected" role="status">{label.left ? 'Your last label was not what we expected. The Helpdesk has looked at it and left it as it is: ' : label.stuck ? 'Your last label could not be corrected. It still says: ' : 'Your last label has been corrected. It now says: '}<b>{label.text}</b>{label.left && ' It costs you nothing.'}{label.full && ' Only one at a time, please.'}{label.sigh && (label.sigh === 1 ? ' The Helpdesk had to get up for this.' : ' The Helpdesk had to get up again.')}</p>
}

/** Nothing fits anymore, so what counts is whether it knew the player. */
function Guessed({ work }: { work: Work }) {
  const g = work.guessed
  return g && <p className="corrected" role="status">{g.same ? 'We had written down the same line. ' : <>We had written down: <b>{g.text}</b> We have left it like that. </>}{g.why}{work.done === work.total && (g.known ? ` We knew you ${g.known} ${g.known === 1 ? 'time' : 'times'} out of ${work.total}.` : ' We did not know you at all today.')}</p>
}

/** If a picture can't be loaded, the frame says what is in it. */
function Picture({ id, alt }: { id: string; alt: string }) {
  const [missing, setMissing] = useState(false)
  if (missing) return <div className="picture well"><p>{alt}</p></div>
  return <img className="picture well" src={`${import.meta.env.BASE_URL}p/${id}.svg`} alt={alt} onError={() => setMissing(true)} />
}

function ClockOut({ view, act, news }: { view: View; act: PageProps['act']; news: string | null }) {
  return (
    <>
      <h2>Clock out</h2>
      <p>{view.clockOutBlocked ?? 'Your work for today is done.'}</p>
      {view.clockOutBlocked && view.mail.some((m) => !m.read) && <p><a href="#inbox">Go to the inbox</a></p>}
      {news && !view.clockOutBlocked && <p>A mail from {news} has just come in. You can <a href="#inbox">read it</a> or clock out.</p>}
      <button className="primary" disabled={!!view.clockOutBlocked} onClick={() => act({ type: 'clockOut' })}>
        Clock out
      </button>
    </>
  )
}

function ClockedOut({ view, error, act }: PageProps) {
  return (
    <main className="center">
      <div className="panel login">
        <TitleBar />
        <div className="pad">
          <p>You have clocked out of day {view.day}.</p>
          <p>{view.goodbye}</p>
          {error && <p className="error" role="alert">{error}</p>}
          {view.nextDay
            ? <button className="primary" onClick={() => { go('inbox'); act({ type: 'clockIn' }) }}>Clock in</button>
            : <p>Your next workday has not been scheduled yet. You will need your starting slip when it is. Your employee number is {view.employee}.</p>}
          <Mornings view={view} act={act} />
        </div>
      </div>
    </main>
  )
}

const ENDINGS = {
  fired: ['Employee number not recognized.'],
  promoted: ['Congratulations! You have been promoted. Nothing is needed from you anymore.', 'If you would like something to do, here are some pictures. You will be very good at them.'],
  stopped: ['The portal is closed.'],
}

/** One line for every picture, and it is always right. The last picture stays, however often it is labeled. */
function Easy({ view }: { view: View }) {
  const [done, setDone] = useState(0), now = view.easy[Math.min(done, view.easy.length - 1)]
  return (
    <div className="easy">
      <Picture key={now.picture} id={now.picture} alt={now.alt} />
      <div className="choices"><button onClick={() => setDone(done + 1)}>{now.text}</button></div>
      <p role="status">{done > 0 && <>Correct. You have labeled {done} {done === 1 ? 'picture' : 'pictures'} today. </>}Quality 100%. We have answered {view.sent.length + 3 + done * 2} mails for you.</p>
    </div>
  )
}

function Ended({ view, error, act, onLeave }: PageProps & { onLeave: () => void }) {
  return (
    <main className="center">
      <div className="panel login">
        <TitleBar />
        <div className="pad">
          {ENDINGS[view.ending!].map((line) => <p key={line}>{line}</p>)}
          {view.easy.length > 0 && <Easy view={view} />}
          {error && <p className="error" role="alert">{error}</p>}
          <button className="primary" onClick={onLeave}>Apply again</button>
          <Mornings view={view} act={act} />
        </div>
      </div>
    </main>
  )
}

/** Every morning is a checkpoint. Going back loses the days after it, so it asks once. */
function Mornings({ view, act }: Pick<PageProps, 'view' | 'act'>) {
  const [day, setDay] = useState<number | null>(null)
  if (day !== null) {
    return (
      <div className="mornings">
        <p>Go back to the morning of day {day}? Everything you did after it will be lost.</p>
        <div className="row">
          <button onClick={() => { go('inbox'); act({ type: 'goBack', day }) }}>Go back</button>
          <button onClick={() => setDay(null)}>Cancel</button>
        </div>
      </div>
    )
  }
  return (
    <div className="mornings">
      <h2>Go back to the morning of</h2>
      <div className="row">
        {view.mornings.map((d) => <button key={d} onClick={() => setDay(d)}>Day {d}</button>)}
      </div>
    </div>
  )
}
