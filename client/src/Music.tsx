import { useEffect, useState } from 'react'
import box from './music/box.mp3'

const KEY = 'marlow-music'
const player = new Audio()
player.loop = true
player.preload = 'none'

/** The music box plays during the workday: while this button is on the screen. */
export function Music() {
  const [on, setOn] = useState(localStorage.getItem(KEY) !== 'off')

  useEffect(() => {
    if (!on) return
    // A browser may refuse sound until the player touches the page, so every touch tries again.
    const play = () => {
      // The click that turns it off gets here too.
      if (document.hidden || !player.paused || localStorage.getItem(KEY) === 'off') return
      if (!player.src) player.src = box
      player.play().catch(() => {})
    }
    const look = () => { if (document.hidden) player.pause(); else play() }
    play()
    addEventListener('click', play)
    document.addEventListener('visibilitychange', look)
    return () => {
      removeEventListener('click', play)
      document.removeEventListener('visibilitychange', look)
      player.pause()
    }
  }, [on])

  const toggle = () => { localStorage.setItem(KEY, on ? 'off' : 'on'); setOn(!on) }
  return <button className="music" aria-pressed={on} onClick={toggle}>Music {on ? 'on' : 'off'}</button>
}
