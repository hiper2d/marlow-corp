import { useCallback, useEffect, useRef, useState } from 'react'
import type { Action, Mail, PictureTask, View, Work } from '../../shared/types.ts'
import { getAnswer, getRemark, getView, hasToken, LoggedOut, logOut, send } from './api.ts'
import { Icon, type IconName } from './Icon.tsx'
import { Attitudes, LastStep } from './Attitudes.tsx'
import { BadgeCard } from './Badge.tsx'
import { Helper } from './Helper.tsx'
import { Lights } from './Lights.tsx'
import { Night, Room } from './Night.tsx'
import { Lost, Why } from './Lost.tsx'
import { Report, Train } from './Train.tsx'
import { Login } from './Login.tsx'
import { Music } from './Music.tsx'
import { Call } from './Call.tsx'
import { isOutside, Outside } from './Outside.tsx'
import { Changed, Choose } from './Choose.tsx'
import { Person, Result } from './Person.tsx'
import { Screen } from './Screen.tsx'
import { Sentence } from './Sentence.tsx'
import { Feedback, Survey } from './Survey.tsx'
import { Trainings, TrainingPage } from './Training.tsx'
import { Sent, SentPage, Write } from './Write.tsx'

/** The page lives in the address (#inbox, #inbox/m1), so the phone's back button works. */
export function useRoute(): string[] {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const on = () => { setHash(location.hash); window.scrollTo(0, 0); document.querySelector('.page')?.scrollTo(0, 0) }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return hash.replace('#', '').split('/')
}
export const go = (to: string) => { location.hash = to }

export function App() {
  const [page] = useRoute()
  // Leaving the portal keeps the day as it is. The login window stays the same one while the address changes under it.
  return isOutside(page) || (page === 'login' && !hasToken()) ? <Outside page={page} /> : <Inside />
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

  // Only the assistant is taken from the answer: the player has gone on in the meantime, and nothing else may jump back. If it fails, it just says nothing.
  const think = useCallback(() => { getRemark().then((v) => setView((now) => now && now.day === v.day ? { ...now, helper: v.helper } : now), () => {}) }, [])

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
  return <Portal view={view} error={error} act={act} think={think} />
}

/** The one button that isn't part of the story. */
function TitleBar({ news }: { news?: News | null }) {
  return (
    <div className="title">
      {news ? <a className="news" href={news.href}><Icon name="mail" size={16} />New mail from {news.from}</a>
        : <h1><Icon name="computer" size={16} />Marlow Corp Employee Portal</h1>}
      <a className="exit" href="#menu">Exit</a>
    </div>
  )
}

export type PageProps = { view: View; error: string; act: (a: Action) => Promise<boolean> }

type News = { from: string; /** Straight to the mail, or to the inbox if there are several. */ href: string }
/** Who has just written, until the player looks into the inbox. The mails of a new morning are no news. */
function useNews(view: View, inInbox: boolean): News | null {
  const last = useRef({ day: view.day, count: view.mail.length }), [news, setNews] = useState<News | null>(null)
  useEffect(() => {
    const { day, count } = last.current
    last.current = { day: view.day, count: view.mail.length }
    if (inInbox || view.day !== day) setNews(null)
    else if (view.mail.length > count) { const { from, id } = view.mail.at(-1)!; setNews((old) => ({ from, href: old || view.mail.length > count + 1 ? '#inbox' : `#inbox/${id}` })) }
  }, [view, inInbox])
  return news
}

function Portal({ view, error, act, think }: PageProps & { think: () => void }) {
  const [page, id] = useRoute()
  const main = useRef<HTMLElement>(null)
  useEffect(() => { goOn(main.current?.querySelector('h2') ?? main.current) }, [page, id, view])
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
      <main className="panel page" ref={main}>
        {error && <p className="error" role="alert">{error}</p>}
        {current === 'labeling' ? <Labeling view={view} act={act} number={id} /> : current === 'training' ? (view.training && !id ? <TrainingPage training={view.training} act={act} /> : <Trainings key={id} view={view} number={id} />)
          : current === 'clock-out' ? <ClockOut view={view} act={act} news={news} />
          : page === 'attitudes' && view.attitudes ? <Attitudes people={view.attitudes} />
          : page === 'write' ? <Write key={id} view={view} act={act} to={id} answer={view.mail.find((m) => m.id === id)} />
            : sent ? <SentPage mail={sent} /> : page === 'sent' ? <Sent mail={view.sent} named={view.named} />
              : open ? <MailPage key={open.id} mail={open} act={act} /> : <Inbox mail={view.mail} late={view.late ? view.sent.filter((s) => s.state === 'Not opened yet').map((s) => s.to) : []} />}
      </main>
      <Helper helper={view.helper} day={view.day} act={act} think={think} />
      <footer className="panel">
        <span className="well">Employee {view.employee}</span>
        <Quality key={view.day} now={view.quality} />
        <span className="well">Day {view.day}</span>
        {view.edition && <span className="well">Version {view.edition}</span>}
        {view.attitudes && <LastStep people={view.attitudes} />}
        <Music mood={view.clockOutBlocked === null ? 'evening' : view.work.every((w) => w.done === 0) ? 'morning' : 'day'} />
      </footer>
    </div>
  )
}

/** The grey row above a list. On a phone the list has one column and no row. */
export const Columns = ({ names }: { names: [string, string] }) => <div className="columns" aria-hidden="true">{names.map((n) => <span key={n}>{n}</span>)}</div>

function Inbox({ mail, late }: { mail: Mail[]; late: string[] }) {
  return (
    <>
      <h2>Inbox</h2>
      <p className="row"><a className="button" href="#write">Write a mail</a><a className="button" href="#sent">Sent mail</a></p>
      {late.length > 0 && <p role="status">The mail is slow today. Not opened yet: {late.length === 1 ? 'your mail' : 'your mails'} to {[...new Set(late)].join(', ')}. You don't need to send {late.length === 1 ? 'it' : 'them'} again.</p>}
      <Columns names={['From', 'Subject']} />
      <ul className="well list">
        {[...mail].reverse().map((m, i, all) => (
          <li key={m.id}>
            {m.day && m.day !== all[i - 1]?.day && <h3>Day {m.day}</h3>}
            <a href={`#inbox/${m.id}`} className={m.read ? '' : 'unread'} aria-label={m.read ? undefined : `Not read yet: ${m.subject}, from ${m.from}`}>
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
      {mail.badge && <BadgeCard badge={mail.badge} name={mail.from} />}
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
  if (work.task?.type === 'image') return <Choose key={work.task.id} work={work} task={work.task} act={act} />
  if (work.task?.type === 'switch') return <Night key={work.task.id} work={work} task={work.task} act={act} />
  if (work.task?.type === 'person') return <Person key={work.task.id} work={work} task={work.task} act={act} />
  if (work.opened || work.task?.type === 'sentence') return <Sentence key={work.number} work={work} act={act} />
  // The last floor stays on the screen.
  if (work.lastFloor || work.task) return <Lights key={work.number} work={work} day={view.day} act={act} />
  return <><Changed work={work} /><Room work={work} /><Why text={work.why} /><Report text={work.report} /><Result work={work} /><WorkList work={view.work} /></>
}

function WorkList({ work }: { work: Work[] }) {
  return (
    <>
      <h2>Today's work</h2>
      {work.length === 0 && <p className="well body">There is nothing to label today.</p>}
      {work.length > 0 && <Columns names={['Task', 'Status']} />}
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

/** What had the focus isn't there anymore, so the keyboard goes on from here. */
export function goOn(from?: HTMLElement | null) {
  if (!from || document.activeElement !== document.body) return
  from.tabIndex = -1
  from.focus({ preventScroll: true })
}

/** The next piece of work starts at the top, also on a phone where the last button was far down. The button that was pressed is gone by then, so the keyboard goes on from the heading, and a screen reader says it. */
export function useTop<T extends HTMLElement>() {
  const top = useRef<T>(null)
  useEffect(() => {
    top.current?.closest('.page')?.scrollTo(0, 0)
    goOn(top.current?.matches('h2') ? top.current : top.current?.querySelector('h2'))
  }, [])
  return top
}

function PictureQuestion({ work, task, act }: { work: Work; task: PictureTask; act: PageProps['act'] }) {
  const [picked, setPicked] = useState<string | null>(null)
  const top = useTop<HTMLHeadingElement>()
  // Nobody should have to answer about a grey field.
  const [ready, setReady] = useState(false)
  const pick = (id: string) => {
    setPicked(id)
    // On success the next picture replaces this one. If the portal didn't answer, let them try again.
    act({ type: 'pick', picture: task.picture, description: id }).then(() => setPicked(null))
  }
  return (
    <div className="question">
      <h2 ref={top} aria-describedby="corrected">Picture {work.done + 1} of {work.total}</h2>
      <Progress work={work} />
      <Corrected label={work.corrected} />
      <Guessed work={work} />
      <Picture id={task.picture} photo={task.photo} alt={task.alt} onReady={() => setReady(true)} />
      <div className={`choices ${ready ? '' : 'loading'}`}>
        <p>{task.again ? 'What did you say?' : 'Which description fits?'}</p>
        {task.options.map((o) => (
          <button key={o.id} data-id={o.id} disabled={picked !== null || !ready} className={picked === o.id ? 'picked' : ''} onClick={() => pick(o.id)}>{o.text}</button>
        ))}
      </div>
    </div>
  )
}

function Corrected({ label }: { label: Work['corrected'] }) {
  return label && <p className="corrected" id="corrected" role="status">{label.left ? 'Your last label was not what we expected. The Helpdesk has looked at it and left it as it is: ' : label.stuck ? 'Your last label could not be corrected. It still says: ' : 'Your last label has been corrected. It now says: '}<b>{label.text}</b>{label.left && ' It costs you nothing.'}{label.full && ' Only one at a time, please.'}{label.sigh && (label.sigh === 1 ? ' The Helpdesk had to get up for this.' : ' The Helpdesk had to get up again.')}{label.moved && ` ${label.moved}`}</p>
}

/** Nothing fits anymore, so what counts is whether it knew the player. */
function Guessed({ work }: { work: Work }) {
  const g = work.guessed
  return g && <p className="corrected" role="status">{g.same ? 'We had written down the same line. ' : <>We had written down: <b>{g.text}</b> We have left it like that. </>}{g.why}{work.done === work.total && (g.known ? ` We knew you ${g.known} ${g.known === 1 ? 'time' : 'times'} out of ${work.total}.` : ' We did not know you at all today.')}</p>
}

/** What the last answer did to the score, until the next one. */
function Quality({ now }: { now: number }) {
  const last = useRef(now), [step, setStep] = useState(0)
  useEffect(() => { if (now !== last.current) { setStep(now - last.current); last.current = now } }, [now])
  return <span className="well quality" role="status">Quality {now}%{step !== 0 && <b key={now} className={step < 0 ? 'lost' : 'won'} onAnimationEnd={() => setStep(0)}>{step < 0 ? `-${-step}` : `+${step}`}</b>}</span>
}

/** If a picture can't be loaded, the frame says what is in it. */
function Picture({ id, photo, alt, onReady }: { id: string; photo?: string; alt: string; onReady?: () => void }) {
  const [missing, setMissing] = useState(false)
  if (missing) return <div className="picture well"><p>{alt}</p></div>
  return <img className="picture well" src={`${import.meta.env.BASE_URL}p/${photo ? `${photo}.jpg` : `${id}.svg`}`} alt={alt} onLoad={onReady} onError={() => { setMissing(true); onReady?.() }} />
}

function ClockOut({ view, act, news }: { view: View; act: PageProps['act']; news: News | null }) {
  const unread = view.mail.filter((m) => !m.read).length
  /** What is still to do today, with the way there. */
  const left: [string, string][] = [
    ...(view.training ? [['#training', `Training: ${view.training.title}`] as [string, string]] : []),
    ...view.work.filter((w) => !w.finished).map((w): [string, string] => [`#labeling/${w.number}`, w.done === w.total ? `${w.title}: a few questions left` : w.title]),
    ...(unread ? [['#inbox', unread === 1 ? 'One unread mail' : `${unread} unread mails`] as [string, string]] : []),
  ]
  return (
    <>
      <h2>Clock out</h2>
      <p>{view.clockOutBlocked ?? 'Your work for today is done.'}</p>
      {view.clockOutBlocked && left.length > 0 && <ul className="left">{left.map(([to, text]) => <li key={text}><a href={to}>{text}</a></li>)}</ul>}
      {news && !view.clockOutBlocked && <p>A mail from {news.from} has just come in. You can <a href={news.href}>read it</a> or clock out.</p>}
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
          {view.closing && <figure className="closing"><Picture id="" photo={view.closing.photo} alt={view.closing.alt} /><figcaption>{view.closing.text}</figcaption></figure>}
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
