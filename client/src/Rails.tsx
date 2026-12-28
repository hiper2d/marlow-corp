import type { ReactNode } from 'react'

// The view from the signal box at night: a train comes towards the player, and the track splits in front of it. Everything on the ground is worked out in meters.
const HIGH = 2.6, FAR = 520, SKY = 95
const at = (x: number, z: number) => [400 + FAR * x / z, SKY + FAR * HIGH / z].map((n) => n.toFixed(1)).join(' ')
const area = (...p: [number, number][]) => `M${p.map(([x, z]) => at(x, z)).join('L')}Z`
/** The middle of a branch, `z` meters away. -1 is the left one. */
const bend = (side: number, z: number) => { const t = Math.min(1, Math.max(0, (13.5 - z) / 8)); return side * 2.3 * t * t * (3 - 2 * t) }
const steps = (from: number, to: number, by: number) => Array.from({ length: Math.floor((to - from) / by) + 1 }, (_, i) => from + i * by)
const near = steps(4, 15, 0.25)
const rail = (side: number, off: number, wide: number) => area(...near.map((z): [number, number] => [bend(side, z) + off - wide, z]), ...[...near].reverse().map((z): [number, number] => [bend(side, z) + off + wide, z]))
const sleepers = (side: number) => steps(4, 15, 0.62).reverse().map((z) => { const x = bend(side, z); return area([x - 1.25, z], [x + 1.25, z], [x + 1.25, z + 0.26], [x - 1.25, z + 0.26]) }).join('')
const bed = (side: number) => area(...near.map((z): [number, number] => [bend(side, z) - 1.7, z]), ...[...near].reverse().map((z): [number, number] => [bend(side, z) + 1.7, z]))
const SIDES = [-1, 1], beds = SIDES.map(bed), wood = SIDES.map(sleepers), steel = SIDES.map((s) => [-0.72, 0.72].map((o) => rail(s, o, 0.045))), shine = SIDES.map((s) => [-0.72, 0.72].map((o) => rail(s, o, 0.014)))

type Look = { top: string; legs: string; hair: string; long?: true }
/** By person, so that somebody looks the same on every train. */
const looks: Record<string, Look> = {
  tied: { top: '#a09a8c', legs: '#565b68', hair: '#2b211b' }, tied2: { top: '#7890a2', legs: '#6b5d4c', hair: '#8b8780' },
  ruta: { top: '#96505a', legs: '#4e5470', hair: '#c0bbb2', long: true }, colm: { top: '#6d8a66', legs: '#6e604e', hair: '#8a4a28' },
  odile: { top: '#6468a0', legs: '#4a4a58', hair: '#4a3630', long: true }, abel: { top: '#a8925a', legs: '#626262', hair: '#6b6660' },
  helpdesk: { top: '#46727f', legs: '#5c647c', hair: '#5a412e' }, wendy: { top: '#b080a0', legs: '#716578', hair: '#a98a58', long: true },
}

/** Somebody tied across the rails, seen from the side. Nobody is hurt in any picture. */
function Tied({ look: { top, legs, hair, long } }: { look: Look }) {
  const rope = 'M-46 -37Q-37 -20 -43 -3M-32 -39Q-23 -20 -29 -2M-17 -38Q-8 -20 -14 -2M36 -25Q43 -13 38 -2M66 -20Q72 -11 67 -2'
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="4" cy="2" rx="108" ry="9" fill="#000" opacity=".6" />
      {long && <path d="M-79 -27Q-98 -20 -100 -1Q-84 4 -68 -4L-62 -22Z" fill={hair} />}
      <path d="M8 -26Q38 -30 60 -22L92 -15Q95 -8 90 -4L50 -4L6 -3Z" fill={legs} /><path d="M10 -13Q50 -15 91 -9" fill="none" stroke="#000" strokeWidth="1.6" opacity=".55" />
      <path d="M88 -17L94 -33Q101 -34 102 -27L101 -5Q95 -1 88 -4Z" fill="#17130f" /><path d="M95 -32Q100 -33 101 -27" fill="none" stroke="#8a7a60" strokeWidth="1.4" />
      <path d="M-60 -29Q-46 -41 -26 -39Q0 -37 14 -27Q18 -14 12 -3L-52 -2Q-64 -12 -60 -29Z" fill={top} />
      <path d="M-50 -27Q-34 -30 -22 -21L4 -13" fill="none" stroke="#000" strokeWidth="13" opacity=".35" /><path d="M-50 -28Q-34 -31 -22 -22L4 -14" fill="none" stroke={top} strokeWidth="10.5" /><path d="M5 -14L13 -13" stroke="#c39a7e" strokeWidth="8" />
      <path d="M-66 -24L-54 -26L-54 -9L-66 -9Z" fill="#a67d63" />
      <path d="M-86 -17Q-87 -31 -77 -33L-74 -38L-70 -34Q-60 -32 -61 -19Q-61 -6 -74 -5Q-85 -6 -86 -17Z" fill="#c39a7e" />
      <path d="M-81 -31Q-92 -28 -91 -14Q-88 -3 -75 -3Q-81 -10 -80 -18Q-84 -24 -81 -31Z" fill={hair} /><ellipse cx="-73" cy="-17" rx="2.6" ry="4" fill="#a67d63" />
      <path d="M-79 -30L-76 -31M-66 -30Q-64 -28 -65 -25" stroke="#2a1a14" strokeWidth="1.7" fill="none" />
      <path d="M-58 -30Q-46 -41 -26 -39Q0 -37 14 -27M36 -28Q50 -26 60 -22L88 -16" fill="none" stroke="#ffe9b0" strokeWidth="1.8" opacity=".75" />
      <path d={rope} fill="none" stroke="#1c130a" strokeWidth="6.5" /><path d={rope} fill="none" stroke="#c9aa72" strokeWidth="4.2" /><path d={rope} fill="none" stroke="#6f5630" strokeWidth="4.2" strokeDasharray="1.2 3.4" strokeLinecap="butt" />
    </g>
  )
}

const Man = ({ x = 0, coat = '#c8641e', deaf = false }: { x?: number; coat?: string; deaf?: boolean }) => (
  <g transform={`translate(${x})`} strokeLinecap="round" strokeLinejoin="round">
    <ellipse cy="1" rx="30" ry="6" fill="#000" opacity=".55" />
    <path d="M-13 -82L-15 -2L-3 -2L0 -60L4 -2L16 -2L13 -82Z" fill="#23262d" /><path d="M-17 -1h15M3 -1h16" stroke="#0f0c0a" strokeWidth="7" />
    <path d="M-15 -142Q0 -150 15 -142Q22 -110 16 -76L-16 -76Q-22 -110 -15 -142Z" fill={coat} /><path d="M-18 -104H18M-17 -92H17" stroke="#e6e2c8" strokeWidth="4" />
    <path d="M34 -118L30 -8" stroke="#7b5b38" strokeWidth="4" /><path d="M23 -14L38 -13L36 8Q29 14 23 7Z" fill="#7d858a" />
    <path d="M-15 -136Q-26 -112 -14 -96L30 -92M15 -136Q28 -122 32 -110" fill="none" stroke={coat} strokeWidth="10" /><path d="M30 -92h2M32 -110h1" stroke="#c39a7e" strokeWidth="9" />
    <path d="M-10 -164Q-10 -148 0 -146Q10 -148 10 -164Z" fill="#c39a7e" /><path d="M-13 -163Q-12 -178 0 -178Q12 -178 13 -163Z" fill="#d8b23a" />
    {deaf && <path d="M-11 -158Q-15 -181 0 -182Q15 -181 11 -158" fill="none" stroke="#111" strokeWidth="3.5" />}{deaf && <path d="M-11 -160v7M11 -160v7" stroke="#111" strokeWidth="8" />}
  </g>
)
const Cow = () => (
  <g strokeLinecap="round" strokeLinejoin="round">
    <ellipse cx="0" cy="2" rx="105" ry="9" fill="#000" opacity=".55" />
    <path d="M-52 -60L-54 -2M50 -60L56 -2" stroke="#8d877c" strokeWidth="13" /><path d="M-68 -66L-70 -1M66 -70L72 -1" stroke="#c9c3b6" strokeWidth="14" /><path d="M-71 -3h2M-55 -3h2M55 -3h2M71 -3h2" stroke="#17130f" strokeWidth="13" />
    <path d="M-80 -118Q-40 -128 20 -121Q66 -126 80 -108Q86 -80 74 -58Q30 -40 -30 -46Q-70 -46 -80 -62Q-90 -92 -80 -118Z" fill="#d4cec2" />
    <path d="M-60 -121Q-28 -126 -22 -108Q-26 -80 -48 -84Q-68 -96 -60 -121ZM12 -121Q50 -126 54 -104Q44 -72 18 -84Q0 -100 12 -121ZM60 -72Q78 -84 80 -70L73 -58Q62 -56 60 -72Z" fill="#231d1a" />
    <path d="M38 -48Q48 -34 58 -50Z" fill="#c99a8e" /><path d="M81 -106Q94 -84 88 -48" fill="none" stroke="#c9c3b6" strokeWidth="5" /><path d="M88 -50l1 9" stroke="#231d1a" strokeWidth="8" />
    <path d="M-76 -116L-98 -136Q-118 -140 -122 -122L-126 -98Q-122 -88 -110 -92L-94 -104L-78 -84Z" fill="#d4cec2" /><path d="M-100 -136Q-92 -118 -100 -104L-90 -110L-82 -124Z" fill="#231d1a" /><path d="M-126 -99Q-122 -87 -110 -92L-112 -103Z" fill="#c99a8e" />
    <path d="M-98 -134L-84 -138M-112 -138L-114 -150M-102 -139L-100 -151" stroke="#8d877c" strokeWidth="6" /><circle cx="-111" cy="-122" r="2.8" fill="#000" />
  </g>
)
const Piano = ({ played = false }: { played?: boolean }) => (
  <g strokeLinejoin="round">
    <ellipse cx="0" cy="2" rx="98" ry="9" fill="#000" opacity=".55" />
    <path d="M-80 -128H80V0H-80Z" fill="#3c2114" /><path d="M-86 -136H86V-126H-86Z" fill="#6b4027" /><path d="M-70 -118H-6V-82H-70ZM6 -118H70V-82H6Z" fill="#4d2c1b" stroke="#24120a" strokeWidth="2" />
    <path d="M-86 -72H86V-54H-86Z" fill="#552f1c" /><path d="M-78 -72H78V-62H-78Z" fill="#e9e2cf" /><path d="M-72 -72v6M-60 -72v6M-48 -72v6M-30 -72v6M-18 -72v6M0 -72v6M12 -72v6M24 -72v6M42 -72v6M54 -72v6M70 -72v6" stroke="#111" strokeWidth="5" />
    <path d="M-80 -54h12V0h-12ZM68 -54h12V0h-12Z" fill="#552f1c" /><path d="M-8 -6h6v6h-6ZM4 -6h6v6H4Z" fill="#b8963e" />
    {played && <g strokeLinecap="round"><path d="M-30 -30H30V-22H-30ZM-26 -22h6V6h-6ZM20 -22h6V6h-6Z" fill="#1c120c" /><path d="M-22 -36Q-26 -80 -14 -98Q0 -104 14 -98Q26 -80 22 -36Q0 -26 -22 -36Z" fill="#23252e" /><path d="M-16 -92Q-34 -78 -32 -66M16 -92Q34 -78 32 -66" fill="none" stroke="#23252e" strokeWidth="10" /><circle cy="-112" r="13" fill="#4a3324" /></g>}
  </g>
)

const things: Record<string, ReactNode> = {
  cow: <Cow />, man: <Man deaf />, men: <>{[-84, -28, 28, 84].map((x, i) => <Man key={x} x={x} coat={i % 2 ? '#b85a1a' : '#c8641e'} />)}</>,
  piano: <Piano />, pianist: <Piano played />,
}

/** `on`: what is on each track, as in the set, or the id of somebody the player knows. `picked`: 0 or 1, or -1. */
export function Rails({ on, picked }: { on: (string | undefined)[]; picked: number }) {
  return (
    <svg className="well signals" viewBox="0 0 800 430" role="img" aria-label="Night. A train is coming, and the track splits in front of it. The signs below say what is on each track.">
      <defs>
        <linearGradient id="r-sky" x2="0" y2="1"><stop stopColor="#070a10" /><stop offset="1" stopColor="#2c3640" /></linearGradient>
        <linearGradient id="r-land" x2="0" y2="1"><stop stopColor="#1a2020" /><stop offset="1" stopColor="#0c0f0e" /></linearGradient>
        <linearGradient id="r-bed" x2="0" y2="1"><stop stopColor="#8d8268" /><stop offset=".5" stopColor="#5a554a" /><stop offset="1" stopColor="#35332f" /></linearGradient>
        <linearGradient id="r-front" x2="1"><stop stopColor="#1a0f0e" /><stop offset=".3" stopColor="#6a2620" /><stop offset=".7" stopColor="#5a1f1a" /><stop offset="1" stopColor="#140b0a" /></linearGradient>
        <radialGradient id="r-glow"><stop stopColor="#fff6d8" /><stop offset=".12" stopColor="#ffe9a8" stopOpacity=".8" /><stop offset=".4" stopColor="#ffd880" stopOpacity=".22" /><stop offset="1" stopColor="#ffd880" stopOpacity="0" /></radialGradient>
        <radialGradient id="r-edge" cy=".45" r=".72"><stop offset=".55" stopOpacity="0" /><stop offset="1" stopOpacity=".75" /></radialGradient>
        <filter id="r-stone" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".22 .34" numOctaves="3" seed="4" /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.6 0 0 0 -1.05" /><feComposite in2="SourceGraphic" operator="in" /></filter>
        <filter id="r-grain" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="9" /><feColorMatrix type="saturate" values="0" /></filter>
        <filter id="r-soft"><feGaussianBlur stdDeviation="9" /></filter>
      </defs>
      <rect width="800" height="100" fill="url(#r-sky)" /><rect y={SKY} width="800" height="340" fill="url(#r-land)" />
      <path d="M0 98V52L22 66L40 38L62 70L84 46L108 74L132 50L160 78L190 58L214 82L246 68L276 88L320 82V98ZM800 98V44L776 64L752 34L726 68L700 50L676 76L648 56L620 80L590 66L560 86L520 80L480 90V98Z" fill="#05080a" />
      {beds.map((d) => <g key={d}><path d={d} fill="url(#r-bed)" /><path d={d} filter="url(#r-stone)" opacity=".8" /></g>)}
      {wood.map((d) => <path key={d} d={d} fill="#2a1f17" stroke="#100b08" strokeWidth="1" />)}
      {steel.flat().map((d) => <path key={d} d={d} fill="#3e3a38" stroke="#0d0b0a" strokeWidth="1.5" />)}
      {shine.map((r, i) => r.map((d) => <path key={d} d={d} fill={picked === i ? '#ffd24a' : '#e8dcc0'} stroke={picked === i ? '#ffd24a' : 'none'} strokeWidth="4" />))}
      <g fill="#8a8680" filter="url(#r-soft)" opacity=".4"><circle cx="420" cy="18" r="30" /><circle cx="462" cy="4" r="36" /><circle cx="515" cy="-4" r="34" /></g>
      <path d="M344 192L346 66Q348 38 400 36Q452 38 454 66L456 192Z" fill="url(#r-front)" stroke="#000" strokeWidth="2.5" /><path d="M349 126H451V134H349Z" fill="#c9a24a" />
      <path d="M356 64Q357 54 392 53V88H355ZM444 64Q443 54 408 53V88H445Z" fill="#141c22" stroke="#000" strokeWidth="2" /><path d="M360 84L374 56M426 84L438 60" stroke="#5d7078" strokeWidth="2.5" />
      <path d="M342 164H458V180H342Z" fill="#15100e" /><path d="M350 180H450L436 199H364Z" fill="#0a0808" /><path d="M356 172a9 9 0 1 0 .1 0M444 172a9 9 0 1 0 .1 0" fill="#3d3835" stroke="#000" strokeWidth="1.5" />
      {[[400, 104, 95], [366, 149, 64], [434, 149, 64]].map(([x, y, r]) => <g key={x}><circle cx={x} cy={y} r="8" fill="#fffbe8" /><circle cx={x} cy={y} r={r} fill="url(#r-glow)" /></g>)}
      <ellipse cx="400" cy="235" rx="230" ry="60" fill="url(#r-glow)" opacity=".28" />
      {SIDES.map((s, i) => { const x = 400 + s * 345; return (
        <g key={s}><path d={`M${x} 250V96`} stroke="#3a4044" strokeWidth="7" /><rect x={x - 15} y="62" width="30" height="42" rx="5" fill="#0d0f10" stroke="#000" /><circle cx={x} cy="83" r="55" fill="url(#r-glow)" opacity=".8" /><circle cx={x} cy="83" r="8" fill="#ffd98a" />
          <rect x={x - 17} y="118" width="34" height="34" fill="#d9d4c4" stroke="#000" strokeWidth="2" /><text x={x} y="144" textAnchor="middle" fontSize="26" fontWeight="bold">{i + 1}</text></g>) })}
      {SIDES.map((s, i) => { const what = on[i]; return what && <g key={s} transform={`translate(${400 + s * 230} 350)`}>{things[what] ?? <g transform="scale(1.4)"><Tied look={looks[what] ?? looks.tied} /></g>}</g> })}
      <rect width="800" height="430" fill="url(#r-edge)" pointerEvents="none" /><rect width="800" height="430" filter="url(#r-grain)" opacity=".13" />
    </svg>
  )
}
