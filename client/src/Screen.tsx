import { useEffect, useRef, useState, type FormEvent } from 'react'
import { LINE_LIMIT, type View } from '../../shared/types.ts'
import type { PageProps } from './App.tsx'

/** The portal hasn't loaded. A white page that takes one word, and the black screen behind it. */
export function Screen({ screen, act }: { screen: NonNullable<View['screen']>; act: PageProps['act'] }) {
  const [line, setLine] = useState(''), end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView() }, [screen])
  const submit = (e: FormEvent) => { e.preventDefault(); if (line.trim()) act({ type: 'type', line }).then((ok) => { if (ok) setLine('') }) }
  return (
    <main className={screen.open ? 'screen black' : 'screen white'}>
      {!screen.open && <><p>The portal did not load.</p>{screen.lines.map((l) => <p key={l} role="status">{l}</p>)}</>}
      {screen.open && <div role="log">{screen.lines.map((l, i) => <p key={i}>{l}</p>)}</div>}
      <form onSubmit={submit}>
        {screen.open && <span aria-hidden="true">&gt;</span>}
        <input value={line} onChange={(e) => setLine(e.target.value)} maxLength={LINE_LIMIT} aria-label="Type here" autoCapitalize="none" autoComplete="off" autoCorrect="off" spellCheck={false} autoFocus />
        <button>Enter</button>
      </form>
      {screen.open ? <div className="keys">{['list', 'count', 'close'].map((w) => <button key={w} onClick={() => act({ type: 'type', line: w })}>{w}</button>)}</div>
        : <button className="again" onClick={() => act({ type: 'reload' })}>Load the portal again</button>}
      <div ref={end} />
    </main>
  )
}
