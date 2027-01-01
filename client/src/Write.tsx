import { useEffect, useState, type FormEvent } from 'react'
import { DOMAIN, MAIL_LIMITS, type Mail, type SentMail, type View } from '../../shared/types.ts'
import { Columns, go, type PageProps } from './App.tsx'

type Draft = { key: string; to: string; subject: string; body: string }
const DRAFT = 'marlow-draft:'
const name = (address: string) => address.replace(DOMAIN, '')
/** The offices everybody may write to go by what they are. Everybody else goes by their address. */
const OFFICES: Record<string, string> = { 'aldous.w': 'HR', helpdesk: 'Helpdesk' }
const newKey = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('')

export function Write({ view, act, answer, to }: { view: View; act: PageProps['act']; answer?: Mail; to?: string }) {
  // Kept for this tab, so looking something up in the inbox doesn't lose the mail.
  // It stays where it was begun. If the day changed under it (a second tab), sending would leave the draft behind, and the next mail would go out with its key and be taken for the same one.
  const [place] = useState(`${DRAFT}${view.employee}:${view.day}:${to ?? ''}`)
  const [draft, setDraft] = useState<Draft>(() => {
    try { const old = JSON.parse(sessionStorage.getItem(place)!); if (old) return old } catch { /* start a new one */ }
    return {
      key: newKey(), to: answer ? name(answer.address) : view.addresses.includes(to + DOMAIN) ? to! : '', body: '',
      subject: answer ? (/^re:/i.test(answer.subject) ? answer.subject : `Re: ${answer.subject}`).slice(0, MAIL_LIMITS.subject) : to ? 'Your remark' : '',
    }
  })
  const [problem, setProblem] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => sessionStorage.setItem(place, JSON.stringify(draft)), [place, draft])

  if (view.mailsLeft <= 0) {
    return (
      <>
        <h2>Write a mail</h2>
        <p>You have written enough for today.</p>
        <p><a className="button" href="#inbox">Back to inbox</a></p>
      </>
    )
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const typed = name(draft.to.trim().toLowerCase())
    // The button says HR, so one may write that.
    const to = Object.keys(OFFICES).find((o) => OFFICES[o].toLowerCase() === typed && view.addresses.includes(o + DOMAIN)) ?? typed
    if (!to) return setProblem('Please say who it is for.')
    if (to.includes('@')) return setProblem('The portal delivers mail inside the company only.')
    if (!/^[a-z0-9._-]+$/.test(to)) return setProblem('That does not look like an address.')
    if (!draft.body.trim()) return setProblem('Your mail is empty.')
    setProblem(''); setBusy(true)
    if (await act({ type: 'sendMail', ...draft, to })) { sessionStorage.removeItem(place); go('sent') } else setBusy(false)
  }
  return (
    <form className="write" onSubmit={submit}>
      <h2>Write a mail</h2>
      <label>To
        <span className="to">
          <input value={draft.to} maxLength={MAIL_LIMITS.address + DOMAIN.length} autoCapitalize="none" autoComplete="off" autoCorrect="off" spellCheck={false}
            onChange={(e) => setDraft({ ...draft, to: e.target.value })} />
          <span>{DOMAIN}</span>
        </span>
      </label>
      {view.addresses.length > 0 && !answer && (
        <div className="row known" role="group" aria-label="Addresses you know">
          {view.addresses.map((a) => <button type="button" key={a} onClick={() => setDraft({ ...draft, to: name(a) })}>{OFFICES[name(a)] ?? name(a)}</button>)}
        </div>
      )}
      <label>Subject
        <input value={draft.subject} maxLength={MAIL_LIMITS.subject} autoComplete="off" onChange={(e) => setDraft({ ...draft, subject: e.target.value })} />
      </label>
      <label>Message
        <textarea value={draft.body} maxLength={MAIL_LIMITS.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
      </label>
      {view.mailsLeft <= 5 && <p>{view.mailsLeft === 1 ? 'This is your last mail today.' : `You can write ${view.mailsLeft} more mails today.`}</p>}
      {problem && <p className="error" role="alert">{problem}</p>}
      <div className="row">
        <button className="primary" disabled={busy}>Send</button>
        <a className="button" href="#inbox">Back to inbox</a>
      </div>
    </form>
  )
}

export function Sent({ mail, named = 0 }: { mail: SentMail[]; named?: number }) {
  return (
    <>
      <h2>Sent mail</h2>
      {named > 0 && <p className="error" role="status">The name of a colleague was seen in your last mail. This cost {named} points.</p>}
      <p><a className="button" href="#inbox">Back to inbox</a></p>
      {mail.length > 0 && <Columns names={['To', 'Subject']} />}
      <ul className="well list">
        {mail.length === 0 && <li className="none">You have not written to anyone.</li>}
        {[...mail].reverse().map((m) => <li key={m.id}><a href={`#sent/${m.id}`}><span>{name(m.to)}</span><span>{m.subject} ({m.state.toLowerCase()})<small>{m.body}</small></span></a></li>)}
      </ul>
    </>
  )
}

export function SentPage({ mail }: { mail: SentMail }) {
  return (
    <>
      <p><a className="button" href="#sent">Back to sent mail</a></p>
      <dl>
        <dt>To</dt><dd>{mail.to}</dd>
        <dt>Subject</dt><dd>{mail.subject}</dd>
        <dt>Status</dt><dd>{mail.state}</dd>
      </dl>
      <div className="well body">{mail.body}</div>
    </>
  )
}
