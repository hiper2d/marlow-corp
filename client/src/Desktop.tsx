// The old computer around the game: it starts, and then there is a desktop with icons, one window and a taskbar.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { employee, terminalLock } from './api.ts'
import { go } from './App.tsx'
import { Icon, type IconName } from './Icon.tsx'
import { Terminal } from './Terminal.tsx'

const ON = 'marlow-on'
/** The computer is on until the tab is closed, or until somebody shuts it down. */
const isOn = () => sessionStorage.getItem(ON) !== null

/** One line after the other. "Operator" is whoever sits in front of it. */
const LINES = ['Marlow Computing BIOS 2.10', 'Copyright (C) 1995', '', 'Memory', 'Keyboard ...... found', 'Mouse ......... found', 'Operator ...... found', '', 'Starting the desktop ...']
const TICK = 50, MEMORY = 8192, MEMORY_AT = 9, MEMORY_TICKS = 14

function Boot({ again, onDone }: { again: boolean; onDone: () => void }) {
  const [tick, setTick] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches ? 40 : 0)
  useEffect(() => {
    if (tick > 58) return onDone()
    const timer = setTimeout(() => setTick(tick + 1), TICK)
    return () => clearTimeout(timer)
  }, [tick, onDone])
  useEffect(() => {
    addEventListener('keydown', onDone)
    return () => removeEventListener('keydown', onDone)
  }, [onDone])
  const counted = Math.min(1, Math.max(0, (tick - MEMORY_AT) / MEMORY_TICKS))
  // Three ticks for each line before the memory is counted, five for each one after it.
  const shown = tick < MEMORY_AT + MEMORY_TICKS ? Math.min(4, 1 + Math.floor(tick / 3)) : 4 + Math.floor((tick - MEMORY_AT - MEMORY_TICKS) / 5)
  return (
    <main className="boot" onClick={onDone}>
      <div aria-hidden="true">
        {LINES.slice(0, shown).map((line, i) => <p key={i}>{line === 'Memory' ? `Memory ........ ${Math.round(MEMORY * counted / 64) * 64} KB${counted === 1 ? ' OK' : ''}` : again ? line.replace('Operator ...... found', 'Operator ...... still here') : line}</p>)}
      </div>
      <button>{matchMedia('(pointer: coarse)').matches ? 'Tap to skip' : 'Press any key to skip'}</button>
    </main>
  )
}

function Off({ onStart }: { onStart: () => void }) {
  return <main className="boot off"><p>It is now safe to turn off your computer.</p><button autoFocus onClick={onStart}>Turn it on again</button></main>
}

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => { const timer = setInterval(() => setNow(new Date()), 5000); return () => clearInterval(timer) }, [])
  return <span className="clock">{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
}

const START: { to: string; icon: IconName; label: string }[] = [
  { to: 'new', icon: 'paper', label: 'New game' }, { to: 'about', icon: 'help', label: 'About' }, { to: 'rules', icon: 'book', label: 'Rules' },
  { to: 'policies', icon: 'test', label: 'Policies' }, { to: 'profile', icon: 'person', label: 'Profile' },
]

function Start({ onShutDown, onTerminal }: { onShutDown: () => void; /** Only for a game of the second version. */ onTerminal?: () => void }) {
  const [open, setOpen] = useState(false), box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const out = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); box.current?.querySelector('button')?.focus() } }
    addEventListener('pointerdown', out); addEventListener('focusin', out); addEventListener('keydown', key)
    return () => { removeEventListener('pointerdown', out); removeEventListener('focusin', out); removeEventListener('keydown', key) }
  }, [open])
  return (
    <div className="start" ref={box}>
      <button aria-expanded={open} onClick={() => setOpen(!open)}><Icon name="computer" size={24} />Start</button>
      {open && (
        <nav className="panel" aria-label="Start">
          <span className="stripe" aria-hidden="true"><b>Marlow</b> 95</span>
          <div>
            {START.map((i) => <a key={i.to} href={`#${i.to}`} onClick={() => setOpen(false)}><Icon name={i.icon} />{i.label}</a>)}
            <hr />
            <button onClick={onShutDown}><Icon name="computer" />Shut down</button>
            {onTerminal && <button onClick={onTerminal}><Icon name="computer" />Restart in terminal mode</button>}
          </div>
        </nav>
      )}
    </div>
  )
}

/** `title` is the open window, for the taskbar. */
export function Desktop({ title, children }: { title: string; children: ReactNode }) {
  const [state, setState] = useState<'off' | 'starting' | 'on' | 'terminal'>(() => isOn() ? 'on' : 'starting'), again = useRef(false)
  // It stays the same function, or the computer would never get past its first line.
  const started = useRef(() => { sessionStorage.setItem(ON, '1'); setState('on') })
  if (state === 'starting') return <Boot again={again.current} onDone={started.current} />
  if (state === 'off') return <Off onStart={() => { again.current = true; go('menu'); setState('starting') }} />
  if (state === 'terminal') return <Terminal onLeave={() => { again.current = true; go('menu'); setState('starting') }} />
  const number = employee()
  const icons: { to: string; icon: IconName; label: string }[] = [
    { to: 'new', icon: 'paper', label: 'New game' },
    ...(number ? [{ to: 'inbox', icon: 'computer', label: 'Continue' } as const] : []),
    { to: 'apply', icon: 'test', label: 'Aptitude test' },
    { to: 'company', icon: 'building', label: 'Marlow Corp' },
    { to: 'about', icon: 'help', label: 'About' },
  ]
  return (
    <div className="desktop">
      <nav className="icons" aria-label="Desktop">
        {icons.map((i) => <a key={i.to} href={`#${i.to}`}><Icon name={i.icon} size={48} /><span>{i.label}</span></a>)}
      </nav>
      <main>{children}</main>
      <p className="print">A game about a quiet job, done from home, on an old computer. Marlow Corp is a fictional company. Any resemblance to a real one is a coincidence.</p>
      <footer className="panel taskbar">
        <Start onShutDown={() => { sessionStorage.removeItem(ON); setState('off') }} onTerminal={number && terminalLock() ? () => setState('terminal') : undefined} />
        <span className="task">{title}</span>
        <Clock />
      </footer>
    </div>
  )
}

/** The cross leads back to the login window. That one has no cross. */
export function Window({ title, close = true, heading = true, className = '', children }: { title: string; close?: boolean; heading?: boolean; className?: string; children: ReactNode }) {
  const top = useRef<HTMLHeadingElement>(null)
  useEffect(() => { if (close && heading) top.current?.focus() }, [close, heading])
  useEffect(() => {
    if (!close) return
    // An open Start menu takes the key first.
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('.start nav')) go('menu') }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [close])
  const name = <><Icon name="computer" size={16} />{title}</>
  return (
    <section className={`panel window ${className}`} aria-label={title}>
      <div className="title">
        {heading ? <h1 ref={top} tabIndex={-1}>{name}</h1> : <span className="name">{name}</span>}
        {close && <a className="exit" href="#menu" aria-label="Close"><span aria-hidden="true">×</span></a>}
      </div>
      <div className="pad">{children}</div>
    </section>
  )
}
