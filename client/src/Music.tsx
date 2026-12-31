import { useEffect, useRef, useState } from 'react'
import day from './music/box.mp3'
import evening from './music/evening.mp3'
import morning from './music/morning.mp3'

const TUNES = { morning, day, evening }
export type Mood = keyof typeof TUNES

const KEY = 'marlow-music', LOUDEST = 10, USUAL = 6
const player = new Audio()
player.preload = 'none'

/** 0 is off. Before there was a volume, the browser remembered "on" or "off". */
function saved(): number {
  const text = localStorage.getItem(KEY)
  if (text === 'off') return 0
  const n = Number(text ?? NaN)
  return Number.isInteger(n) && n >= 0 && n <= LOUDEST ? n : USUAL
}

// An iPhone ignores the volume of an audio element, so the sound goes through Web Audio.
let audio: { context: AudioContext; gain: GainNode } | null = null
function setVolume(volume: number) {
  if (audio) audio.gain.gain.value = (volume / LOUDEST) ** 2 // ears don't hear in straight lines
}
function wire() {
  if (!audio) {
    const context = new AudioContext(), gain = context.createGain()
    context.createMediaElementSource(player).connect(gain).connect(context.destination)
    audio = { context, gain }
    setVolume(saved())
  }
  if (audio.context.state !== 'running') audio.context.resume().catch(() => {})
}

/** The music box plays during the workday: while this button is on the screen. */
export function Music({ mood }: { mood: Mood }) {
  const [volume, setLevel] = useState(saved)
  const [open, setOpen] = useState(false)
  const on = volume > 0, next = useRef(mood)
  // A tune is never cut off. It winds down, and the next one is what fits then.
  useEffect(() => { next.current = mood }, [mood])

  useEffect(() => {
    if (!on) return
    // A browser may refuse sound until the player touches the page, so every touch tries again.
    const play = () => {
      if (document.hidden || saved() === 0) return
      wire()
      if (!player.paused) return
      if (!player.src || player.ended) player.src = TUNES[next.current]
      player.play().catch(() => {})
    }
    const look = () => { if (document.hidden) player.pause(); else play() }
    play()
    addEventListener('click', play)
    player.addEventListener('ended', play)
    document.addEventListener('visibilitychange', look)
    return () => {
      removeEventListener('click', play)
      player.removeEventListener('ended', play)
      document.removeEventListener('visibilitychange', look)
      player.pause()
    }
  }, [on])

  // It would lie on the next page.
  useEffect(() => { const shut = () => setOpen(false); addEventListener('hashchange', shut); return () => removeEventListener('hashchange', shut) }, [])
  const change = (v: number) => { localStorage.setItem(KEY, String(v)); setVolume(v); setLevel(v) }
  return (
    <div className="sound">
      <button className="music" aria-expanded={open} onClick={() => setOpen(!open)}>Music {on ? volume : 'off'}</button>
      {open && (
        <div className="panel volume">
          <label>Music volume
            <input type="range" min={0} max={LOUDEST} step={1} value={volume} onChange={(e) => change(Number(e.target.value))} />
          </label>
          <div className="row">
            <button onClick={() => change(on ? 0 : USUAL)}>{on ? 'Turn off' : 'Turn on'}</button>
            <button onClick={() => setOpen(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  )
}
