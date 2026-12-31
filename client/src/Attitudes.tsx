// The debug page: how people feel about the player, and what moved it. The server only sends this on a computer that was started for it.
import type { Attitude } from '../../shared/types.ts'
import { Face, SAYS } from './Badge.tsx'

const sign = (by: number) => by > 0 ? `+${by}` : by < 0 ? `\u2212${-by}` : '0'

export function Attitudes({ people }: { people: Attitude[] }) {
  return (
    <>
      <h2>Attitudes (debug)</h2>
      <p>Not part of the game, and not on the website. Only people whose address you have. The newest step comes first.</p>
      {people.map(({ name, mood, top, start, steps, wants, moves }) => (
        <section className="well attitude" key={name}>
          <h3>{mood === null ? <>{name}: somebody else answers from this address now</> : <><Face mood={mood} />{name} {SAYS[mood]} ({mood + 1} of {top + 1})</>}</h3>
          {moves.length > 0 && (
            <details>
              <summary>What moves it? (spoiler)</summary>
              <p>{wants}. A mail of the first kind counts once a day.</p>
              <ul>{moves.map((m) => <li key={m.when}><b>{sign(m.by)}</b> {m.when}</li>)}</ul>
            </details>
          )}
          <ol>
            {[...steps].reverse().map((s, i) => (
              <li key={steps.length - i}>
                <span>Day {s.day}</span><b>{sign(s.by)}</b>
                <span>{s.why}. {s.from === s.to ? (s.by ? `It can't go further than "${SAYS[s.to]}".` : 'Nothing changes.') : <>From "{SAYS[s.from]}" to <b>"{SAYS[s.to]}"</b>.</>}</span>
                {s.mail && <small>You wrote: {s.mail}</small>}
                {s.wish && <small>You asked for something. {s.wish}</small>}
              </li>
            ))}
            <li><span>Start</span><b /><span>{SAYS[start]}</span></li>
          </ol>
        </section>
      ))}
    </>
  )
}

/** In the taskbar: what the last mail did. */
export function LastStep({ people }: { people: Attitude[] }) {
  const all = people.flatMap((p) => p.steps.filter((s) => s.sent).map((s) => ({ ...s, name: p.name.split(' ')[0] })))
  const last = all.sort((a, b) => Number(a.sent!.replace(/\D/g, '')) - Number(b.sent!.replace(/\D/g, ''))).at(-1)
  return <a className="well" href="#attitudes">{last ? `${last.name} ${sign(last.by)}` : 'Attitudes'}</a>
}
