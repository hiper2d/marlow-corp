// The company's login window. It stands in the middle of the desktop, and it is also what one sees after being logged out.
import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { Slip, View } from '../../shared/types.ts'
import { employee, hire, logIn, logOut, serverDoes } from './api.ts'
import { go, useRoute } from './App.tsx'
import { Desktop, Window } from './Desktop.tsx'

/** The slip is printed once. It stays on this device until the player has logged in with it, or a closed tab would lose the new game and the old one. */
const SLIP = 'marlow-slip'
function printed(): Slip | null {
  try { return JSON.parse(localStorage.getItem(SLIP) ?? 'null') } catch { return null }
}

const TITLE = 'Marlow Corp Login'

/** `notice`: why somebody was logged out. */
export function Login({ notice = '', onView }: { notice?: string; onView: (v: View) => void }) {
  const [page] = useRoute(), [number, setNumber] = useState(employee)
  // Without a game on this device there is nothing to ask.
  const fresh = !number && page === 'new'
  useEffect(() => { if (fresh) go('login/new') }, [fresh])
  // Never on the website, see `always` in server/app.ts.
  const [second, setSecond] = useState(false)
  useEffect(() => { serverDoes().then((d) => setSecond(d.next), () => {}) }, [])
  return (
    <Desktop title={TITLE}>
      <Window title={TITLE} close={false} className="login">
        {number && page === 'new' ? <Sure number={number} onYes={() => { logOut(); setNumber(null) }} />
          : number ? <Welcome number={number} second={second} /> : <Form notice={notice} onView={onView} />}
      </Window>
    </Desktop>
  )
}

function Welcome({ number, second }: { number: string; second: boolean }) {
  return (
    <>
      <p>Welcome back. This computer belongs to employee <b>{number}</b>.</p>
      {second && <p>Test computer: a saved game stays in the version it began in. <a href="#new">Start a new game</a> to play the second version.</p>}
      <a className="button primary" href="#inbox">Continue as employee {number}</a>
    </>
  )
}

function Sure({ number, onYes }: { number: string; onYes: () => void }) {
  return (
    <div className="ask">
      <p>This device is playing as employee {number}. If you start a new game, it forgets that number. You can come back to it only with the number and the password from your starting slip.</p>
      <div className="row"><a className="button primary" href="#menu">Cancel</a><button onClick={onYes}>Start a new game</button></div>
    </div>
  )
}

function Form({ notice, onView }: { notice: string; onView: (v: View) => void }) {
  const [slip, setSlip] = useState<Slip | null>(printed)
  const [form, setForm] = useState<Slip>(slip ?? { employee: '', password: '' })
  const [error, setError] = useState(notice)
  const [busy, setBusy] = useState(false)
  // Said where the player has just pressed something.
  const [printing, setPrinting] = useState(false)
  const run = (work: Promise<void>) => {
    setBusy(true); setError('')
    work.catch((e: Error) => setError(e.message)).finally(() => setBusy(false))
  }
  // Two slips at once would be two employees.
  const waiting = useRef(false)
  const print = () => {
    if (waiting.current) return
    waiting.current = true; setPrinting(true)
    run(hire().then((s) => { localStorage.setItem(SLIP, JSON.stringify(s)); setSlip(s); setForm(s) }).finally(() => { waiting.current = false }))
  }
  // Whoever starts a new game from the desktop has said already that it is their first day. An unused slip is still good.
  const [, wish] = useRoute(), asked = wish === 'new'
  useEffect(() => {
    if (!asked) return
    history.replaceState(null, '', '#login'); dispatchEvent(new Event('hashchange'))
    if (!slip) print()
  })
  const submit = (e: FormEvent) => { e.preventDefault(); setPrinting(false); run(logIn(form).then((v) => { localStorage.removeItem(SLIP); onView(v) })) }

  return (
    <>
      <p>Please log in to begin your workday.</p>
      <form onSubmit={submit}>
        <label>Employee number
          <input inputMode="numeric" autoComplete="off" value={form.employee} onChange={(e) => setForm({ ...form, employee: e.target.value })} />
        </label>
        <label>Password
          <input autoComplete="off" autoCapitalize="none" spellCheck={false} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </label>
        {error && !printing && <p className="error" role="alert">{error}</p>}
        <button className="primary" disabled={busy || !form.employee.trim() || !form.password.trim()}>Log in</button>
      </form>
      {slip ? (
        <div className="slip">
          <h2>Starting slip</h2>
          <p>Employee number: <b>{slip.employee}</b></p>
          <p>Password: <b>{slip.password}</b></p>
          <p>It is in the form already. Keep it somewhere safe, too: it is the only way back into this game from another device.</p>
          {(form.employee !== slip.employee || form.password !== slip.password) && <button onClick={() => setForm(slip)}>Fill in the form for me</button>}
        </div>
      ) : (
        <div className="first-day">
          <p><b>First day?</b> You will need a starting slip. It has your number and your password on it.</p>
          <button className="primary" disabled={busy} onClick={print}>Print my starting slip</button>
          {error && printing && <p className="error" role="alert">{error}</p>}
        </div>
      )}
    </>
  )
}
