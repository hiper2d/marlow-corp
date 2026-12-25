import { useCallback, useEffect, useState, type FormEvent } from 'react'
import type { Action, Mail, Slip, View } from '../../shared/types.ts'
import { getView, hasToken, hire, LoggedOut, logIn, logOut, send } from './api.ts'
import { Icon, type IconName } from './Icon.tsx'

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
const go = (to: string) => { location.hash = to }

export function App() {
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

  const act = useCallback((a: Action) => {
    setError('')
    return send(a).then(setView, fail)
  }, [fail])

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
  if (view.ending) return <Ended view={view} error={error} act={act} onLeave={() => { logOut(); setError(''); setView(null) }} />
  if (view.clockedOut) return <ClockedOut view={view} error={error} act={act} />
  return <Portal view={view} error={error} act={act} />
}

function TitleBar({ children }: { children: string }) {
  return <h1 className="title"><Icon name="computer" size={16} />{children}</h1>
}

function Login({ notice, onView }: { notice: string; onView: (v: View) => void }) {
  const [slip, setSlip] = useState<Slip | null>(null)
  const [form, setForm] = useState<Slip>({ employee: '', password: '' })
  const [error, setError] = useState(notice)
  const [busy, setBusy] = useState(false)
  const run = (work: Promise<void>) => {
    setBusy(true); setError('')
    work.catch((e: Error) => setError(e.message)).finally(() => setBusy(false))
  }
  const submit = (e: FormEvent) => { e.preventDefault(); run(logIn(form).then(onView)) }

  return (
    <main className="center">
      <div className="panel login">
        <TitleBar>Marlow Corp Employee Portal</TitleBar>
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
            {error && <p className="error" role="alert">{error}</p>}
            <button className="primary" disabled={busy}>Log in</button>
          </form>
          {slip ? (
            <div className="slip">
              <h2>Starting slip</h2>
              <p>Employee number: <b>{slip.employee}</b></p>
              <p>Password: <b>{slip.password}</b></p>
              <p>Keep this somewhere safe. Do not use a password of your own.</p>
            </div>
          ) : (
            <div className="first-day">
              <p>First day? You will need a starting slip.</p>
              <button disabled={busy} onClick={() => run(hire().then(setSlip))}>Print my starting slip</button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

type PageProps = { view: View; error: string; act: (a: Action) => Promise<void> }

function Portal({ view, error, act }: PageProps) {
  const [page, id] = useRoute()
  const unread = view.mail.filter((m) => !m.read).length
  const open = page === 'inbox' ? view.mail.find((m) => m.id === id) : undefined
  const current = ['labeling', 'clock-out'].includes(page) ? page : 'inbox'
  const items: { to: string; icon: IconName; label: string; badge?: number }[] = [
    { to: 'inbox', icon: 'mail', label: 'Inbox', badge: unread },
    { to: 'labeling', icon: 'picture', label: 'Labeling' },
    { to: 'clock-out', icon: 'door', label: 'Clock out' },
  ]
  return (
    <div className="portal">
      <header className="panel"><TitleBar>Marlow Corp Employee Portal</TitleBar></header>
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
        {current === 'labeling' ? <Labeling /> : current === 'clock-out' ? <ClockOut view={view} act={act} />
          : open ? <MailPage key={open.id} mail={open} act={act} /> : <Inbox mail={view.mail} />}
      </main>
      <footer className="panel">
        <span className="well">Employee {view.employee}</span>
        <span className="well">Day {view.day}</span>
      </footer>
    </div>
  )
}

function Inbox({ mail }: { mail: Mail[] }) {
  return (
    <>
      <h2>Inbox</h2>
      <ul className="well list">
        {mail.map((m) => (
          <li key={m.id}>
            <a href={`#inbox/${m.id}`} className={m.read ? '' : 'unread'}>
              <span>{m.from}</span><span>{m.subject}</span>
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
      <p><a className="button" href="#inbox">Back to inbox</a></p>
      <dl>
        <dt>From</dt><dd>{mail.from} &lt;{mail.address}&gt;</dd>
        <dt>Subject</dt><dd>{mail.subject}</dd>
      </dl>
      <div className="well body">{mail.body}</div>
    </>
  )
}

function Labeling() {
  return (
    <>
      <h2>Labeling</h2>
      <p className="well body">No set has been assigned to you yet.</p>
    </>
  )
}

function ClockOut({ view, act }: { view: View; act: PageProps['act'] }) {
  return (
    <>
      <h2>Clock out</h2>
      <p>{view.clockOutBlocked ?? 'Your work for today is done.'}</p>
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
        <TitleBar>Marlow Corp Employee Portal</TitleBar>
        <div className="pad">
          <p>You have clocked out of day {view.day}.</p>
          <p>Thank you for your work.</p>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="primary" onClick={() => { go('inbox'); act({ type: 'clockIn' }) }}>Clock in</button>
          <Mornings view={view} act={act} />
        </div>
      </div>
    </main>
  )
}

const ENDINGS = {
  fired: ['Employee number not recognized.'],
  promoted: ['Nothing is needed from you today.', 'Your mail has been answered.'],
  stopped: ['The portal is closed.'],
}

function Ended({ view, error, act, onLeave }: PageProps & { onLeave: () => void }) {
  return (
    <main className="center">
      <div className="panel login">
        <TitleBar>Marlow Corp Employee Portal</TitleBar>
        <div className="pad">
          {ENDINGS[view.ending!].map((line) => <p key={line}>{line}</p>)}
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
