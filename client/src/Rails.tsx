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

const LIT = { fill: 'none', stroke: '#ffe9b0', strokeWidth: 1.8, opacity: 0.75 }
type Worker = { x?: number; y?: number; size?: number; coat?: string; hair?: string; skin?: string; deaf?: boolean; wave?: boolean }
/** With headphones he looks at us and knows nothing. All others have turned round to the train. */
const Man = ({ x = 0, y = 0, size = 1, coat = '#c8641e', hair = '#3a2a20', skin = '#c39a7e', deaf, wave }: Worker) => (
  <g transform={`translate(${x} ${y}) scale(${size})`} strokeLinecap="round" strokeLinejoin="round">
    <ellipse cx="-4" cy="3" rx="36" ry="7" fill="#000" opacity=".55" />
    <path d="M-15 -84L-17 -8H-3L0 -60L4 -8H17L15 -84Z" fill="#2b303b" /><path d="M-15 -84L-17 -8H-10L-6 -84Z" fill="#000" opacity=".35" /><path d="M-13 -44Q-8 -41 -4 -44M5 -44Q10 -41 14 -45" fill="none" stroke="#12141a" strokeWidth="1.6" />
    <path d="M-18 -10H-2V2H-22Q-23 -5 -18 -10ZM3 -10H18Q23 -5 23 2H3Z" fill="#1c1511" /><path d="M16 -72L18 -12" {...LIT} />
    <path d="M-17 -141Q-8 -148 0 -148Q8 -148 17 -141Q22 -112 18 -73H-18Q-22 -112 -17 -141Z" fill={coat} />
    <path d="M-9 -146V-99M9 -146V-99M-19 -98Q0 -93 19 -98M-18 -84Q0 -79 18 -84" fill="none" stroke="#e2dfc4" strokeWidth="4" strokeLinecap="butt" />
    <path d="M-17 -141Q-8 -148 -3 -148Q-9 -110 -5 -73H-18Q-22 -112 -17 -141Z" fill="#000" opacity=".32" />
    <g transform={wave ? 'translate(-62)' : undefined}><path d="M34 -122L31 -12" stroke="#80603e" strokeWidth="4" /><path d="M29 -124H40" stroke="#80603e" strokeWidth="5" /><path d="M22 -17L31 -20L41 -16L38 7Q31 15 24 7Z" fill="#8b949a" stroke="#3a4044" strokeWidth="1.2" /><path d="M31 -15V4" stroke="#5a6268" strokeWidth="1.5" /></g>
    {wave ? <><path d="M-15 -134Q-29 -118 -28 -98" fill="none" stroke={coat} strokeWidth="11" /><path d="M-29 -96v2" stroke="#4d4436" strokeWidth="10" /><path d="M14 -136Q32 -140 34 -166" fill="none" stroke={coat} strokeWidth="11" /><path d="M35 -174v-3" stroke="#6b5f4a" strokeWidth="10" /><path d="M23 -133Q38 -142 40 -168" {...LIT} /></>
      : <><path d="M-15 -134Q-29 -110 -14 -96L26 -92" fill="none" stroke={coat} strokeWidth="11" /><path d="M-19 -120Q-22 -106 -10 -97L22 -91" fill="none" stroke="#000" strokeWidth="5" opacity=".25" /><path d="M31 -92h1" stroke="#6b5f4a" strokeWidth="11" /><path d="M15 -134Q29 -126 32 -114" fill="none" stroke={coat} strokeWidth="11" /><path d="M33 -110v1" stroke="#6b5f4a" strokeWidth="11" /><path d="M18 -140Q34 -131 38 -115" {...LIT} /></>}
    <path d="M-6 -152H6V-143Q0 -139 -6 -143Z" fill={skin} /><path d="M-6 -149H6V-145Q0 -142 -6 -146Z" fill="#000" opacity=".3" />
    <path d="M-11 -168Q-12 -148 0 -146Q12 -148 11 -168Z" fill={skin} />
    {deaf ? <><path d="M-8 -154Q0 -142 8 -154Q7 -146 0 -145Q-7 -146 -8 -154Z" fill={hair} opacity=".55" /><path d="M-7 -162Q-5 -160 -2 -162M2 -162Q5 -160 7 -162M-1 -151Q1 -149 3 -151" fill="none" stroke="#2a1a14" strokeWidth="1.5" /><path d="M1 -161L3 -155H0" fill="none" stroke="#8a634d" strokeWidth="1.3" /></>
      : <path d="M-11 -168Q-12 -154 -8 -151Q0 -148 8 -151Q12 -154 11 -168Z" fill={hair} />}
    <path d="M-13 -165Q-14 -183 0 -184Q14 -183 13 -165Z" fill="#d8b23a" /><path d="M-13 -165Q-14 -183 -2 -184Q-7 -176 -6 -165Z" fill="#000" opacity=".25" /><path d="M-16 -165Q0 -161 16 -165" fill="none" stroke="#b08e28" strokeWidth="3" /><path d="M3 -184Q14 -182 13 -168" {...LIT} />
    {deaf && <><path d="M-13 -160Q-19 -189 0 -190Q19 -189 13 -160" fill="none" stroke="#b3262b" strokeWidth="4" /><rect x="-20" y="-168" width="9" height="17" rx="4" fill="#d43a3a" stroke="#4a0d10" strokeWidth="1.5" /><rect x="11" y="-168" width="9" height="17" rx="4" fill="#d43a3a" stroke="#4a0d10" strokeWidth="1.5" /><path d="M24 -182q5 -3 4 -9m4 14q9 -5 8 -17" fill="none" stroke="#e8dcc0" strokeWidth="1.6" opacity=".5" /></>}
  </g>
)
const COW = 'M-82 -116Q-60 -127 -30 -122Q10 -118 40 -123Q74 -126 82 -106Q88 -80 76 -58Q40 -44 -20 -47Q-66 -46 -80 -64Q-90 -92 -82 -116Z'
const Cow = () => (
  <g strokeLinecap="round" strokeLinejoin="round">
    <ellipse cx="6" cy="3" rx="108" ry="10" fill="#000" opacity=".6" />
    <path d="M-54 -66Q-52 -40 -52 -32L-55 -6H-43L-40 -34Q-34 -50 -34 -62ZM36 -66Q36 -48 44 -40L41 -6H53L57 -40Q64 -54 62 -66Z" fill="#77716a" />
    <path d="M-56 -8H-43V1H-58ZM40 -8H53V1H38Z" fill="#0f0c0a" />
    <path d="M36 -50Q36 -34 47 -35Q60 -36 62 -52Z" fill="#b98a7e" /><path d="M42 -37v5M52 -37v5" stroke="#b98a7e" strokeWidth="4" />
    <path d={COW} fill="url(#r-cow)" />
    <clipPath id="r-hide"><path d={COW} /></clipPath>
    <g clipPath="url(#r-hide)"><path d="M-62 -130Q-20 -134 -18 -110Q-16 -90 -34 -84Q-50 -80 -56 -94Q-70 -104 -62 -130ZM6 -130Q56 -134 56 -108Q52 -92 40 -90Q32 -72 18 -80Q12 -92 2 -98Q-4 -118 6 -130ZM62 -80Q74 -94 92 -86V-50L64 -54Q56 -66 62 -80ZM-22 -62Q-6 -72 6 -58L0 -40H-26Z" fill="#251e1a" /><path d="M-90 -66Q-30 -56 20 -58Q60 -58 90 -76V-40H-90Z" fill="#000" opacity=".28" /></g>
    <path d="M-78 -74Q-80 -42 -74 -33L-77 -6H-64L-60 -34Q-52 -48 -52 -70ZM54 -88Q48 -56 62 -42L59 -6H72L76 -42Q88 -62 83 -94Z" fill="#cbc4b6" /><path d="M-70 -34L-66 -6H-64L-60 -34Q-55 -44 -53 -60Q-62 -50 -70 -34ZM70 -42L69 -6H72L76 -42Q87 -60 84 -84Q80 -60 70 -42Z" fill="#000" opacity=".3" />
    <path d="M-78 -9H-64V2H-80ZM58 -9H72V2H56Z" fill="#17120f" />
    <path d="M82 -108Q95 -90 90 -50" fill="none" stroke="#b9b2a4" strokeWidth="4.5" /><path d="M90 -54Q84 -42 91 -32Q97 -42 90 -54Z" fill="#251e1a" />
    <path d="M-109 -137Q-119 -147 -112 -159M-97 -139Q-90 -149 -97 -161" fill="none" stroke="#b9ab8c" strokeWidth="5" />
    <path d="M-70 -120Q-90 -141 -108 -140Q-121 -137 -122 -124L-131 -104Q-132 -90 -118 -89Q-107 -90 -100 -101Q-88 -92 -76 -76Z" fill="#dcd6ca" /><path d="M-98 -140Q-84 -136 -70 -120L-76 -78Q-86 -90 -99 -101Q-90 -116 -98 -140Z" fill="#251e1a" />
    <path d="M-128 -110Q-135 -92 -120 -89Q-109 -89 -106 -98Q-112 -110 -128 -110Z" fill="#d0a094" /><path d="M-125 -102l1 2M-127 -93Q-120 -92 -114 -95" fill="none" stroke="#5a322c" strokeWidth="2" />
    <ellipse cx="-110" cy="-124" rx="3.6" ry="3.2" fill="#0a0706" /><circle cx="-111.3" cy="-125" r="1.1" fill="#fff" />
    <path d="M-97 -133Q-82 -147 -68 -136Q-78 -123 -95 -126Z" fill="#251e1a" stroke="#5b4d44" strokeWidth="1" /><path d="M-84 -134h9v10h-9Z" fill="#e8b92c" stroke="#5a4408" strokeWidth="1" />
    <path d="M-80 -117Q-60 -127 -30 -122Q10 -118 40 -123Q70 -126 80 -110M-131 -104L-122 -124Q-121 -137 -108 -140" {...LIT} />
  </g>
)
const Piano = ({ played = false }: { played?: boolean }) => (
  <g strokeLinejoin="round">
    <ellipse cx="0" cy="3" rx="102" ry="10" fill="#000" opacity=".6" />
    <path d="M-80 -130H80V0H-80Z" fill="url(#r-wood)" /><path d="M-70 -50H70V-8H-70Z" fill="#24120a" /><path d="M-64 -46H-3V-12H-64ZM3 -46H64V-12H3Z" fill="#3b2013" stroke="#170b06" strokeWidth="1.5" />
    <path d="M-70 -120H-6V-84H-70ZM6 -120H70V-84H6Z" fill="#54301d" stroke="#24120a" strokeWidth="2" /><path d="M-66 -87H-9V-117M10 -87H67V-117" fill="none" stroke="#8a5636" strokeWidth="1.3" />
    <path d="M-88 -139H88V-128H-88Z" fill="#74462b" /><path d="M-86 -128H86V-124H-86Z" fill="#000" opacity=".4" /><path d="M-88 -139H88" {...LIT} />
    <path d="M-32 -96H32V-92H-32Z" fill="#7b4c30" /><path d="M-29 -119L-2 -117V-96H-29ZM2 -117L29 -119V-96H2Z" fill="#d9d2bd" /><path d="M-26 -113H-5M-26 -108H-5M-26 -103H-5M5 -113H26M5 -108H26M5 -103H26" stroke="#4a443a" strokeWidth="1" />
    <path d="M-88 -76H88V-52H-88Z" fill="#5d3520" /><path d="M-88 -54H88V-50H-88Z" fill="#000" opacity=".45" /><path d="M-78 -74H78V-62H-78Z" fill="#ece5d3" /><path d="M-78 -62H78V-59H-78Z" fill="#a89f8b" />
    <path d={Array.from({ length: 25 }, (_, i) => `M${-72 + i * 6} -74v12`).join('')} stroke="#8d8575" strokeWidth=".8" /><path d={[0, 1, 3, 4, 5, 7, 8, 10, 11, 12, 14, 15, 17, 18, 19, 21, 22, 24].map((i) => `M${-72 + i * 6} -74v7`).join('')} stroke="#111" strokeWidth="3.4" />
    <path d="M-84 -52H-70L-73 0H-82ZM84 -52H70L73 0H82Z" fill="#653b24" /><path d="M-9 -7h7v7h-7ZM3 -7h7v7H3Z" fill="#c9a24a" />
    {played && <g strokeLinecap="round">
      <circle cx="58" cy="-150" r="70" fill="url(#r-glow)" opacity=".8" /><path d="M54 -139V-158H62V-139Z" fill="#e9e2cf" /><path d="M58 -159Q52 -166 58 -176Q64 -166 58 -159Z" fill="#ffd36a" />
      <path d="M-34 -30H34V-20H-34Z" fill="#2a1a12" /><path d="M-28 -20h7V8h-7ZM21 -20h7V8h-7Z" fill="#1c110b" /><path d="M-34 -30H34" {...LIT} />
      <path d="M-20 -28Q-22 -12 -17 4H-8L-6 -28ZM20 -28Q22 -12 17 4H8L6 -28Z" fill="#23262f" />
      <path d="M-22 -34Q-28 -80 -15 -98Q0 -106 15 -98Q28 -80 22 -34Q0 -24 -22 -34Z" fill="#a9b0b8" /><path d="M-22 -34Q-28 -80 -15 -98L-7 -101Q-14 -66 -8 -30Q-16 -31 -22 -34Z" fill="#000" opacity=".28" />
      <path d="M-11 -99L9 -30M11 -99L-9 -30" stroke="#3a2620" strokeWidth="3.5" />
      <path d="M-17 -92Q-38 -84 -42 -68" fill="none" stroke="#8f969e" strokeWidth="11" /><path d="M17 -92Q38 -84 42 -68" fill="none" stroke="#a9b0b8" strokeWidth="11" /><path d="M-43 -66v1M43 -66v1" stroke="#c39a7e" strokeWidth="9" />
      <path d="M-5 -108H5V-98H-5Z" fill="#a67d63" /><ellipse cy="-117" rx="12" ry="14" fill="#5a3b28" /><path d="M-12 -116v4M12 -116v4" stroke="#c39a7e" strokeWidth="4" /><path d="M2 -131Q12 -128 12 -118M20 -96Q40 -90 47 -72" {...LIT} />
    </g>}
  </g>
)

const things: Record<string, ReactNode> = {
  cow: <Cow />, man: <Man deaf />, piano: <Piano />, pianist: <Piano played />,
  // Mirrored, so that the light comes from the train.
  men: <g transform="scale(-1 1)"><Man x={112} y={-8} size={0.94} hair="#8b8780" wave /><Man x={-34} y={-8} size={0.97} coat="#b85a1a" hair="#6b3a1e" /><Man x={30} y={4} coat="#d06c22" /><Man x={-98} y={4} size={0.95} hair="#15100e" skin="#80573f" /></g>,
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
        <linearGradient id="r-cow" x2="0" y2="1"><stop stopColor="#e6e0d4" /><stop offset=".55" stopColor="#c4bdb0" /><stop offset="1" stopColor="#8a8378" /></linearGradient>
        <linearGradient id="r-wood" x2="0" y2="1"><stop stopColor="#5a321e" /><stop offset="1" stopColor="#2a160d" /></linearGradient>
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
