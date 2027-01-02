// The company introduces itself to people who have no game yet. In character, like the aptitude test, so its first line says that it is a part of the game.
import { useEffect, useRef, useState } from 'react'
import type { Applied } from '../../shared/apply.ts'
import { visit, type Visit } from '../../shared/company.ts'
import { DONE, read } from './Apply.tsx'

const SEEN = 'marlow-company'

export function Company() {
  // Decided once, so that nobody sees it happen.
  const [now] = useState(() => visit(read<Visit>(localStorage, SEEN), new Date().toDateString(), read<Applied>(localStorage, DONE)?.times ?? 0))
  const top = useRef<HTMLHeadingElement>(null)
  useEffect(() => top.current?.focus({ preventScroll: true }), [])
  useEffect(() => localStorage.setItem(SEEN, JSON.stringify(now)), [now])
  return (
    <>
      <p className="small">This page is part of the game. The company is invented.</p>
      <header><h1 ref={top} tabIndex={-1}>Marlow Corp</h1><p>Describing the world since 1911</p></header>
      <p>We look at pictures and say what is in them. Somebody has to. If nobody says it, how would one know?</p>
      <h2>Our history</h2>
      <p>We began as an office that wrote letters for people who couldn't find the words. Today we do the same for pictures. Nobody has ever complained about a letter.</p>
      <h2>Our staff</h2>
      <figure>
        <img src={`/b/${now.gone ? 'w02' : 'w01'}.jpg`} width={640} height={480} alt={now.gone ? 'Seven office workers in two rows in front of a beige wall. At the right there is room for one more.' : 'Eight office workers in two rows in front of a beige wall.'} />
        <figcaption>All our people work from home, and most of them have never met. This photo was taken last week. Everybody is in it.</figcaption>
      </figure>
      <h2>Open positions: 1</h2>
      <p>Labeler, from home. The position has just become free.</p>
      <div className="choices"><a className="button primary" href="#apply">Take the aptitude test</a><a className="button" href="#menu">Back to the menu</a></div>
    </>
  )
}
