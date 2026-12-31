// "Restart in terminal mode": a black screen in front of the portal. Everything it says is in shared/machine.ts.
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { terminalLock } from './api.ts'
import { HELLO, LINE_MAX, terminal } from '../../shared/machine.ts'

export function Terminal({ onLeave }: { onLeave: () => void }) {
  const [lines, setLines] = useState(HELLO), [line, setLine] = useState(''), end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView() }, [lines])
  const say = (text: string) => {
    const said = terminal(text, terminalLock() ?? '')
    if (!said) return onLeave()
    setLines((all) => [...all, `C:\\>${text}`, ...said, ''].slice(-60)); setLine('')
  }
  const submit = (e: FormEvent) => { e.preventDefault(); if (line.trim()) say(line.trim()) }
  return (
    <main className="screen black" aria-label="Terminal mode">
      <div role="log">{lines.map((l, i) => <p key={i}>{l}</p>)}</div>
      <form onSubmit={submit}>
        <span aria-hidden="true">C:\&gt;</span>
        <input value={line} onChange={(e) => setLine(e.target.value)} maxLength={LINE_MAX} aria-label="Type a command" autoCapitalize="none" autoComplete="off" autoCorrect="off" spellCheck={false} autoFocus />
        <button>Enter</button>
      </form>
      <div className="keys">{['help', 'dir', 'win'].map((w) => <button key={w} onClick={() => say(w)}>{w}</button>)}</div>
      <div ref={end} />
    </main>
  )
}
