// node tools/clipart.mjs: draws the pictures of sets 1 to 9 as clip art, into client/public/p/.
// They stand in until there are real ones. File names are the picture ids and say nothing.
import { mkdirSync, writeFileSync } from 'node:fs'
const out = new URL('../client/public/p/', import.meta.url)
mkdirSync(out, { recursive: true })

const K = 'stroke="#000" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"'
const rect = (x, y, w, h, fill, more = K) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more}/>`
const oval = (x, y, rx, ry, fill, more = K) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`
const shape = (d, fill, more = K) => `<path d="${d}" fill="${fill}" ${more}/>`
const line = (d, more = K) => `<path d="${d}" fill="none" ${more}/>`
const at = (x, y, s, body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`
const NONE = 'stroke="none"'

/** Head and body, 0,0 is the chin. `look` moves the eyes, `len` is how far down the jacket goes, `wide` how far it flares. */
function bust({ skin = '#f2c9a0', hair = '#6b4020', style = 'short', top = '#3060a0', closed = false, smile = true, look = 0, tie, open, len = 52, wide = 0 }) {
  const back = style === 'long' ? shape('M-25 -34 Q-28 8 -22 12 L22 12 Q28 8 25 -34 Z', hair) : style === 'bun' ? oval(0, -62, 10, 9, hair) : ''
  const cap = style === 'bald' ? shape('M-21 -28 Q-26 -18 -20 -14 M21 -28 Q26 -18 20 -14', 'none', K.replace('#000', hair).replace('2.5', '6'))
    : shape(style === 'side' ? 'M-22 -24 Q-24 -56 4 -54 Q26 -52 22 -26 Q14 -42 -8 -40 Q-18 -36 -22 -24 Z' : 'M-22 -26 Q-24 -54 0 -54 Q24 -54 22 -26 Q12 -40 0 -40 Q-12 -40 -22 -26 Z', hair)
  const eyes = closed ? line('M-12 -23 q4 4 8 0 M4 -23 q4 4 8 0') : oval(-8 + look, -24, 2.4, 3, '#000', NONE) + oval(8 + look, -24, 2.4, 3, '#000', NONE)
  return back + shape(`M${-34 - wide} ${len} L-34 44 Q-36 12 -10 8 L10 8 Q36 12 34 44 L${34 + wide} ${len} Z`, top)
    + (open ? shape('M-9 8 L0 52 L9 8 Z', open) : '') + (tie ? shape('M-4 9 L4 9 L6 36 L0 44 L-6 36 Z', tie) : '')
    + rect(-7, -6, 14, 15, skin) + oval(0, -25, 21, 24, skin) + cap + eyes + (smile ? line('M-7 -12 q7 6 14 0') : line('M-6 -10 h12'))
}
const chairBack = (x, y, s = 1) => at(x, y, s, rect(-32, 0, 64, 12, '#8a5a2b') + rect(-32, 0, 9, 90, '#8a5a2b') + rect(23, 0, 9, 90, '#8a5a2b') + rect(-14, 12, 7, 60, '#a06a35') + rect(7, 12, 7, 60, '#a06a35'))

const small = (x, y, s, o) => at(x, y, s, bust(o))
/** Fourteen steps going up, seen from below. */
const stairs = () => rect(0, 0, 400, 300, '#b8b098', NONE) + rect(150, 20, 100, 60, '#302c28')
  + Array.from({ length: 14 }, (_, i) => { const y = 286 - i * 16, w = 150 - i * 7; return rect(200 - w, y - 16, w * 2, 16, i % 2 ? '#a88860' : '#b89870') }).reverse().join('')
  + line('M40 288 V190 L142 6 M360 288 V190 L258 6', 'stroke="#000" stroke-width="9"') + line('M40 288 V190 L142 6 M360 288 V190 L258 6', 'stroke="#806040" stroke-width="5"')
const late = (picture) => picture + rect(0, 0, 400, 300, '#081030', 'stroke="none" opacity=".6"')

const scenes = {
  // The dinner. Five people, and the chair in front is empty.
  p01: () => rect(0, 0, 400, 300, '#e8d9b0', NONE) + rect(0, 190, 400, 110, '#b98b5a', NONE)
    + rect(150, 18, 100, 58, '#9fc8e8') + line('M200 18 V76 M150 47 H250')
    + at(135, 122, .85, bust({ hair: '#404040', style: 'side', top: '#507050', look: 3 }))
    + at(200, 116, .85, bust({ hair: '#c08030', style: 'long', top: '#b04848' }))
    + at(265, 122, .85, bust({ skin: '#c98f62', hair: '#201810', top: '#4858a0', look: -3 }))
    + at(58, 158, .95, bust({ hair: '#a0a0a0', style: 'bun', top: '#806098', look: 5 }))
    + at(342, 158, .95, bust({ hair: '#909090', style: 'bald', top: '#707880', look: -5 }))
    + shape('M75 172 L325 172 L372 262 L28 262 Z', '#fff') + shape('M28 262 L372 262 L372 276 L28 276 Z', '#d8d8d8')
    + [[118, 188], [200, 184], [282, 188], [84, 222], [316, 222], [200, 243]].map(([x, y]) => oval(x, y, 19, 6, '#f4f4ff')).join('')
    + oval(200, 222, 50, 12, '#c0c8d0') + shape('M164 220 Q166 190 200 190 Q236 190 238 220 Q200 232 164 220 Z', '#c8772c') + shape('M234 212 Q252 196 258 204 L262 200 L265 208 L258 210 Q252 222 236 220 Z', '#d88a3c') + line('M180 206 q10 -8 22 -7')
    + rect(136, 200, 11, 18, '#c0e0f0') + rect(258, 230, 11, 18, '#c0e0f0')
    + chairBack(200, 248, 1),
  p02: () => rect(0, 0, 400, 300, '#f4e6b8', NONE) + rect(0, 170, 400, 130, '#d8c8a0', NONE)
    + line('M0 210 H400 M0 255 H400 M60 170 L20 300 M150 170 L130 300 M250 170 L270 300 M340 170 L380 300', 'stroke="#b8a478" stroke-width="2"')
    + rect(20, 40, 130, 130, '#f8f8f0') + rect(32, 52, 48, 106, '#fff') + rect(90, 52, 48, 106, '#fff') + rect(10, 28, 150, 14, '#909090')
    + rect(235, 20, 110, 90, '#a8dcf8') + line('M290 20 V110 M235 65 H345') + shape('M170 195 L330 195 L380 290 L190 290 Z', '#fff4a0', 'stroke="none" opacity=".75"')
    + shape('M130 244 Q128 196 196 196 Q268 196 272 238 Q276 262 246 264 L150 264 Q132 262 130 244 Z', '#8a5426')
    + line('M268 240 Q300 252 282 264 Q268 270 250 262', 'stroke="#000" stroke-width="13" stroke-linecap="round"') + line('M268 240 Q300 252 282 264 Q268 270 250 262', 'stroke="#8a5426" stroke-width="8" stroke-linecap="round"')
    + oval(126, 242, 34, 24, '#9c6230') + oval(100, 252, 17, 12, '#b87c48') + oval(87, 249, 5, 4, '#000') + line('M116 236 q7 6 14 0') + shape('M136 222 Q160 222 158 256 Q144 258 138 240 Z', '#5e3614')
    + line('M96 260 q8 4 16 0') + oval(176, 262, 20, 7, '#9c6230') + oval(228, 263, 20, 7, '#9c6230'),
  p03: () => rect(0, 0, 400, 300, '#a8d8f0', NONE) + rect(0, 150, 400, 150, '#3878b0', NONE) + line('M20 180 h40 M310 172 h50 M330 214 h44 M16 226 h34', 'stroke="#88b8e0" stroke-width="3"')
    + oval(70, 50, 34, 13, '#fff', NONE) + oval(96, 44, 28, 14, '#fff', NONE)
    + shape('M110 300 L170 165 L250 165 L320 300 Z', '#a07848') + line('M160 188 H262 M150 212 H274 M138 238 H288 M126 266 H302') + rect(92, 200, 16, 100, '#785830') + rect(322, 200, 16, 100, '#785830')
    + rect(176, 214, 24, 62, '#404868') + rect(202, 214, 24, 62, '#404868') + oval(184, 278, 18, 7, '#303030') + oval(218, 278, 18, 7, '#303030')
    + at(200, 116, 1.15, bust({ hair: '#705030', top: '#a03838', len: 90 })) + line('M164 184 H236 M164 200 H236', 'stroke="#f0e0c0" stroke-width="5" stroke-dasharray="6 5"')
    + line('M232 144 Q262 146 276 112', 'stroke="#000" stroke-width="21" stroke-linecap="round"') + line('M232 144 Q262 146 276 112', 'stroke="#a03838" stroke-width="16" stroke-linecap="round"') + oval(278, 101, 9, 9, '#f2c9a0')
    + shape('M278 96 Q302 118 296 150 Q292 168 280 178 L294 198 L262 198 L274 178 Q256 160 260 130 Q264 108 278 96 Z', '#90a8b0') + oval(277, 116, 3, 3, '#000') + line('M264 128 Q278 134 294 126 M272 146 q6 5 12 0 M271 158 q6 5 12 0'),
  p04: () => rect(0, 0, 400, 300, '#c8d0c0', NONE) + rect(0, 232, 400, 68, '#808878', NONE) + rect(270, 24, 90, 66, '#fff') + line('M280 40 h70 M280 54 h70 M280 68 h46', 'stroke="#808080" stroke-width="3"')
    + rect(34, 162, 332, 16, '#b08048') + rect(48, 178, 72, 98, '#a07038') + line('M48 210 H120 M48 242 H120 M80 194 h10 M80 226 h10') + rect(338, 178, 14, 98, '#a07038')
    + rect(140, 138, 124, 24, '#e0d8b8') + rect(214, 146, 38, 5, '#404040', NONE) + rect(148, 48, 108, 90, '#e8e0c0') + rect(160, 58, 84, 64, '#103850') + line('M168 72 h34 M168 84 h52 M168 96 h22', 'stroke="#80d0a0" stroke-width="3"')
    + shape('M140 162 L268 162 L276 170 L132 170 Z', '#d8d0b0')
    + rect(286, 136, 22, 26, '#c04040') + line('M308 142 q12 2 0 14')
    + shape('M66 138 L98 138 L94 162 L70 162 Z', '#b85c30') + [[-1, 60, 84], [0, 82, 74], [1, 106, 86]].map(([, x, y]) => shape(`M82 138 Q${x - 9} ${y + 26} ${x} ${y} Q${x + 11} ${y + 28} 82 138 Z`, '#409048')).join('')
    + rect(172, 196, 64, 46, '#506878') + rect(198, 242, 12, 26, '#404040') + rect(164, 236, 80, 14, '#607888') + line('M204 268 L170 286 M204 268 L238 286 M204 268 V288') ,
  p05: () => rect(0, 0, 400, 300, '#d0e4f0', NONE) + rect(0, 186, 400, 114, '#f0f0f0', NONE) + line('M0 186 H400')
    + line('M0 24 Q100 74 200 24 Q300 74 400 24', 'stroke="#808080" stroke-width="2"') + [[30, 35, '#e05050'], [80, 49, '#f0c030'], [130, 47, '#50a050'], [230, 37, '#5070d0'], [290, 49, '#e05050'], [345, 45, '#f0c030']].map(([x, y, c]) => shape(`M${x} ${y} h24 l-12 24 Z`, c)).join('')
    + oval(180, 244, 112, 20, '#c8d0d8') + shape('M88 172 V232 Q180 262 272 232 V172 Z', '#f0b0c0') + oval(180, 172, 92, 22, '#fff')
    + shape('M88 172 q12 28 23 4 q12 28 24 6 q12 28 24 6 q12 26 24 5 q12 26 24 1 q12 24 23 -3 q12 24 24 -5 q11 20 18 -14 Q250 196 180 194 Q110 194 88 172 Z', '#fff')
    + [118, 146, 180, 214, 242].map((x, i) => rect(x - 4, 124 + (i % 2) * 7, 8, 44, ['#70b0e0', '#f0d050', '#e07070'][i % 3]) + line(`M${x} ${124 + (i % 2) * 7} v-7`)).join('')
    + [0, 1, 2, 3].map((i) => oval(342, 250 - i * 6, 44, 10, '#fff')).join('') + oval(342, 231, 28, 5, '#f4f4ff'),
  p06: () => rect(0, 0, 400, 300, '#98a4b0', NONE) + rect(20, 60, 70, 150, '#808c98', NONE) + rect(100, 90, 60, 120, '#76828e', NONE) + rect(330, 70, 70, 140, '#808c98', NONE)
    + rect(0, 210, 400, 26, '#c0c0b8') + rect(0, 236, 400, 64, '#585c64') + line('M20 268 h60 M140 268 h60 M260 268 h60', 'stroke="#d0d0c0" stroke-width="5"')
    + rect(296, 62, 8, 160, '#606060') + oval(300, 58, 28, 28, '#fff') + rect(270, 48, 60, 20, '#2850a0') + `<text x="300" y="64" font-family="Verdana, sans-serif" font-size="15" font-weight="bold" text-anchor="middle" fill="#fff">BUS</text>`
    + line('M190 208 V222 M214 208 V222', 'stroke="#000" stroke-width="12"') + at(202, 118, 1, bust({ hair: '#502818', style: 'long', top: '#308070', smile: false, look: 4, len: 94, wide: 8 }))
    + line('M234 146 Q252 164 250 178', 'stroke="#000" stroke-width="15" stroke-linecap="round"') + line('M234 146 Q252 164 250 178', 'stroke="#308070" stroke-width="10" stroke-linecap="round"') + line('M242 190 Q250 170 260 190') + rect(234, 188, 36, 36, '#e8e0d0') + shape('M246 188 q-4 -14 4 -16 q8 4 4 16', '#50a040')
    + line(Array.from({ length: 60 }, (_, i) => `M${(i * 83) % 410} ${(i * 47) % 290} l-5 14`).join(' '), 'stroke="#e0ecf8" stroke-width="2"'),
  p07: () => rect(0, 0, 400, 300, '#f0d8a8', NONE) + rect(0, 262, 400, 38, '#a87850', NONE) + rect(0, 170, 108, 92, '#d8e0d8') + rect(0, 158, 116, 14, '#806040') + rect(296, 170, 104, 92, '#d8e0d8') + rect(288, 158, 112, 14, '#806040')
    + rect(124, 112, 156, 158, '#fff') + line('M124 168 H280') + rect(136, 126, 9, 30, '#b0b0b0') + rect(136, 182, 9, 46, '#b0b0b0') + rect(196, 188, 40, 30, '#ffffa0') + rect(212, 183, 8, 8, '#e04040')
    + shape('M222 92 L258 138 L244 142 L210 100 Z', '#207830') + shape('M174 62 Q172 26 200 26 Q224 26 224 54 Q238 84 222 104 Q204 116 190 102 Q176 88 174 62 Z', '#38a848') + shape('M206 60 Q234 72 226 100 Q206 98 200 78 Z', '#207830')
    + shape('M178 42 Q160 42 164 62 Q172 60 180 58 Z', '#e8a030') + oval(192, 44, 7, 7, '#fff') + oval(190, 44, 3, 3, '#000') + line('M196 106 v7 M208 106 v7'),
  // Second from the right is the one who blinked.
  p08: (gone = false, others = []) => rect(0, 0, 400, 300, '#d8c8a0', NONE) + rect(0, 262, 400, 38, '#8c7c60', NONE) + line('M0 262 H400')
    + [[92, 1.06, { hair: '#303030', top: '#404858', tie: '#a03030', open: '#fff' }], [164, .98, { hair: '#b06828', style: 'long', top: '#704878' }], [234, 1.1, { skin: '#8c5a3a', hair: '#181010', top: '#506848', tie: '#d0b040', open: '#fff' }]].filter(([x]) => !others.includes(x)).map(([x, s, o]) => at(x, 112, s, bust({ ...o, len: 150 / s }))).join('')
    + [[36, 1, { hair: '#989898', style: 'bald', top: '#5878a0', tie: '#303058', open: '#fff' }], [300, 1, { hair: '#805030', style: 'bun', top: '#e8c840', closed: true, open: '#fff' }], [362, 1.02, { skin: '#d8a878', hair: '#402818', style: 'side', top: '#884040', open: '#fff' }]].filter(([x]) => !gone || x !== 300).map(([x, s, o]) => at(x, 146, s, bust({ ...o, len: 170 }))).join(''),
  // Four doors. The one at the end is a little open.
  p09: () => rect(0, 0, 400, 300, '#c8d4c0', NONE) + shape('M0 0 L150 90 L250 90 L400 0 Z', '#e8ece0') + shape('M0 300 L150 210 L250 210 L400 300 Z', '#907868') + rect(150, 90, 100, 120, '#b8c4b0') + line('M0 0 L150 90 M400 0 L250 90 M0 300 L150 210 M400 300 L250 210')
    + shape('M22 62 L74 86 L74 256 L22 287 Z', '#a87040') + oval(64, 176, 4, 5, '#e8d050') + shape('M102 100 L132 114 L132 221 L102 239 Z', '#a87040') + oval(125, 170, 3, 4, '#e8d050') + shape('M378 62 L326 86 L326 256 L378 287 Z', '#a87040') + oval(336, 176, 4, 5, '#e8d050')
    + rect(176, 116, 48, 94, '#101010') + shape('M176 116 L212 122 L212 216 L176 210 Z', '#a87040') + oval(205, 168, 3, 4, '#e8d050')
    + shape('M176 30 L224 30 L214 40 L186 40 Z', '#ffffc0') + shape('M184 64 L216 64 L210 70 L190 70 Z', '#ffffc0'),
  p10: () => rect(0, 0, 400, 300, '#283048', NONE) + rect(0, 236, 400, 64, '#30283c', NONE) + shape('M112 96 L400 20 L400 290 L112 176 Z', '#5870a0', 'stroke="none" opacity=".45"')
    + rect(18, 178, 104, 62, '#503820') + rect(22, 84, 96, 92, '#604830') + rect(32, 94, 68, 66, '#d0e8ff') + line('M36 110 h60 M36 126 h60 M36 142 h60', 'stroke="#a0c0e8" stroke-width="3"') + oval(109, 104, 3, 3, '#d0d0d0') + oval(109, 118, 3, 3, '#d0d0d0') + line('M70 84 L50 54 M70 84 L94 56')
    + shape('M232 270 L232 120 Q234 92 290 92 Q350 92 352 120 L352 270 Z', '#883c3c') + rect(246, 214, 92, 34, '#a04848')
    + at(290, 156, 1.05, `<g transform="rotate(14)">${bust({ hair: '#e8e8e8', style: 'bald', top: '#688058', closed: true, smile: false, len: 84 })}</g>`)
    + shape('M258 226 L222 232 L214 278 L236 278 L242 250 L282 246 Z', '#48506c') + shape('M300 230 L262 238 L252 280 L274 280 L282 256 L324 248 Z', '#48506c') + oval(218, 282, 18, 7, '#a06a35') + oval(256, 284, 18, 7, '#a06a35')
    + rect(218, 186, 32, 82, '#a04848') + rect(334, 186, 32, 82, '#a04848')
    + `<text x="318" y="78" font-family="Verdana, sans-serif" font-size="20" font-weight="bold" fill="#e8e8ff">z</text><text x="336" y="58" font-family="Verdana, sans-serif" font-size="26" font-weight="bold" fill="#e8e8ff">z</text>`,
  // Set 2. Each has something in it that one of the wrong descriptions makes you look for.
  p13: () => rect(0, 0, 400, 300, '#d8e4d0', NONE) + rect(0, 200, 400, 100, '#b08858', NONE) + line('M0 200 H400 M0 236 H400 M0 272 H400', 'stroke="#8c6838" stroke-width="2"')
    + shape('M150 96 L160 60 L182 84 L218 84 L240 60 L250 96 Q258 140 240 170 L160 170 Q142 140 150 96 Z', '#909498') + shape('M160 72 L164 88 L174 84 Z', '#e8b0b0', NONE) + shape('M240 72 L236 88 L226 84 Z', '#e8b0b0', NONE)
    + oval(180, 112, 8, 9, '#c8e060') + oval(220, 112, 8, 9, '#c8e060') + oval(180, 112, 2.5, 7, '#000', NONE) + oval(220, 112, 2.5, 7, '#000', NONE) + shape('M195 126 h10 l-5 6 Z', '#e08080') + line('M200 132 q-6 8 -12 3 M200 132 q6 8 12 3 M168 126 l-32 -5 M168 132 l-32 5 M232 126 l32 -5 M232 132 l32 5') + line('M188 88 v10 M200 86 v12 M212 88 v10', 'stroke="#606468" stroke-width="4"')
    + shape('M104 158 L296 158 L286 262 L114 262 Z', '#c89858') + shape('M104 158 L66 184 L92 196 L108 174 Z', '#d8ac70') + shape('M296 158 L334 184 L308 196 L292 174 Z', '#d8ac70')
    + oval(168, 160, 15, 9, '#a0a4a8') + oval(232, 160, 15, 9, '#a0a4a8') + `<text x="200" y="214" font-family="Verdana, sans-serif" font-size="18" font-weight="bold" text-anchor="middle" fill="#604018" transform="rotate(180 200 214)">THIS SIDE UP</text>`,
  p11: () => rect(0, 0, 400, 300, '#a8d8f0', NONE) + shape('M0 170 Q120 130 240 160 Q330 176 400 150 L400 300 L0 300 Z', '#70b060', NONE) + shape('M230 300 L276 158 L292 158 L340 300 Z', '#a8a8a0')
    + rect(254, 112, 66, 46, '#e8dcc0') + shape('M246 114 L287 84 L328 114 Z', '#905040') + rect(281, 134, 12, 24, '#604020') + rect(262, 122, 13, 13, '#ffe070') + rect(299, 122, 13, 13, '#506880')
    + rect(130, 176, 16, 114, '#906030') + shape('M74 176 V122 Q74 92 104 92 H184 Q214 92 214 122 V176 Z', '#c8ccd0') + shape('M74 176 V122 Q74 92 104 92 Q134 92 134 122 V176 Z', '#a0a8b0') + line('M96 132 h16')
    + `<text x="174" y="148" font-family="Verdana, sans-serif" font-size="30" font-weight="bold" text-anchor="middle">14</text>` + rect(196, 56, 6, 60, '#d02020') + rect(202, 56, 26, 18, '#d02020') + line('M20 262 l6 -14 l6 14 M60 280 l6 -14 l6 14 M360 276 l6 -14 l6 14', 'stroke="#408038" stroke-width="3"'),
  p16: () => rect(0, 0, 400, 300, '#78b860', NONE) + rect(0, 0, 400, 70, '#a8d8f0', NONE) + rect(330, 20, 22, 70, '#805028') + oval(341, 24, 54, 34, '#408840')
    + shape('M90 92 L330 92 L384 282 L22 282 Z', '#f8f8f0') + [0, 1, 2, 3].map((i) => shape(`M${122 + i * 60} 92 h26 l${[-22, -4, 14, 30][i]} 190 h${-42} Z`, '#d84040', 'stroke="none" opacity=".55"')).join('') + [112, 160, 218].map((y, i) => shape(`M${84 - i * 16} ${y} H${336 + i * 16} l5 ${18 + i * 4} H${79 - i * 16} Z`, '#d84040', 'stroke="none" opacity=".55"')).join('') + shape('M90 92 L330 92 L384 282 L22 282 Z', 'none')
    + [[126, 144], [282, 144], [100, 236], [306, 236]].map(([x, y]) => oval(x, y, 38, 15, '#fff') + oval(x, y, 25, 9, '#f0f0ff')).join('')
    + [[126, 138], [282, 138], [100, 230]].map(([x, y]) => shape(`M${x - 18} ${y + 6} L${x + 4} ${y - 14} L${x + 20} ${y + 6} Z`, '#f0d090') + line(`M${x - 15} ${y + 2} H${x + 16}`, 'stroke="#50a040" stroke-width="4"')).join('')
    + shape('M288 236 L300 224 Q306 220 305 226 Q312 224 310 231 Q315 231 313 236 Z', '#f0d090') + line('M293 232 H307', 'stroke="#50a040" stroke-width="4"')
    + shape('M160 172 H246 L238 226 H168 Z', '#c08840') + line('M164 190 H242 M166 208 H240 M184 172 l4 54 M203 172 v54 M222 172 l-4 54') + line('M168 172 Q203 104 238 172', 'stroke="#805020" stroke-width="7"'),
  // Somebody is upstairs.
  p17: () => rect(0, 0, 400, 300, '#b8e0f0', NONE) + rect(0, 226, 400, 74, '#80b868', NONE) + rect(92, 104, 216, 134, '#f0e0a8') + shape('M72 110 L200 22 L328 110 Z', '#a04838') + rect(262, 34, 24, 48, '#905040')
    + rect(178, 62, 44, 42, '#304050') + oval(200, 80, 7, 9, '#18222c', NONE) + shape('M186 104 Q188 89 200 89 Q212 89 214 104 Z', '#18222c', NONE) + line('M178 62 h44 v42 h-44 Z') + shape('M178 62 h11 q-1 24 -9 38 Z', '#e8e8f0')
    + rect(108, 134, 44, 42, '#88b8d0') + line('M130 134 v42 M108 155 h44') + rect(248, 134, 44, 42, '#88b8d0') + line('M270 134 v42 M248 155 h44') + rect(184, 146, 36, 90, '#604028') + oval(212, 194, 3, 3, '#e8d050')
    + rect(332, 176, 8, 74, '#806040') + rect(306, 152, 62, 32, '#fff') + `<text x="337" y="174" font-family="Verdana, sans-serif" font-size="16" font-weight="bold" text-anchor="middle" fill="#c02020">SOLD</text>`
    + at(142, 196, 1.1, bust({ hair: '#503018', top: '#406890', len: 100 })) + at(226, 200, 1.1, bust({ skin: '#d8a070', hair: '#201008', style: 'long', top: '#c06070', len: 100 }))
    + line('M256 226 Q286 224 286 194', 'stroke="#000" stroke-width="19" stroke-linecap="round"') + line('M256 226 Q286 224 286 194', 'stroke="#c06070" stroke-width="14" stroke-linecap="round"') + oval(286, 184, 9, 9, '#d8a070') + oval(286, 164, 6, 6, 'none', 'stroke="#c8a020" stroke-width="4"') + line('M283 170 l-7 16 M289 170 l5 17', 'stroke="#c8a020" stroke-width="5"'),
  p12: () => rect(0, 0, 400, 300, '#e8e0c0', NONE) + rect(20, 24, 90, 74, '#d8b080') + rect(130, 24, 90, 74, '#d8b080') + rect(284, 26, 76, 76, '#a0d0e8') + line('M322 26 v76 M284 64 h76')
    + at(112, 142, 1.3, bust({ hair: '#b0b0b8', style: 'bun', top: '#805878', closed: true, len: 70 })) + oval(112, 130, 9, 7, '#702020') + at(290, 142, 1.3, bust({ hair: '#905828', style: 'long', top: '#50886c', look: -4, smile: false, len: 70 }))
    + shape('M44 212 H356 L388 300 H12 Z', '#b07840')
    + [0, 1, 2, 3, 4, 5, 6].map((i) => at(76 + i * 11, 238 + (i % 2) * 5, 1, rect(-12, -14, 24, 32, '#f8f8ff'))).join('') + [0, 1].map((i) => at(292 + i * 13, 242, 1, rect(-12, -14, 24, 32, '#f8f8ff'))).join('')
    + [-1, 0, 1].map((i) => `<g transform="translate(${148 + i * 9} 204) rotate(${i * 18})">${rect(-10, -18, 20, 30, '#4060a8')}</g><g transform="translate(${252 + i * 9} 204) rotate(${i * 18})">${rect(-10, -18, 20, 30, '#4060a8')}</g>`).join('')
    + rect(188, 232, 24, 32, '#fff') + shape('M200 254 l-7 -9 q0 -6 7 -3 q7 -3 7 3 Z', '#d02020', NONE),
  p15: () => rect(0, 0, 400, 300, '#d8dcb8', NONE) + rect(0, 176, 400, 124, '#a88860', NONE) + rect(84, 34, 200, 96, '#285040') + rect(84, 130, 200, 8, '#b08048') + rect(236, 126, 18, 6, '#fff') + oval(336, 54, 21, 21, '#fff') + line('M336 54 V40 M336 54 L346 60')
    + rect(300, 118, 74, 72, '#c89050') + rect(22, 40, 40, 74, '#a8d8f0') + line('M42 40 v74 M22 77 h40')
    + [[96, 160, .42], [160, 160, .42], [224, 160, .42], [82, 188, .56], [164, 188, .56], [246, 188, .56], [330, 208, .66], [62, 228, .78], [166, 228, .78], [270, 236, .78]].filter((c) => c[0] !== 270).map(([x, y, s]) => chairBack(x, y, s)).join(''),
  p14: () => rect(0, 0, 400, 300, '#c8dce8', NONE) + rect(0, 258, 400, 42, '#88a858', NONE) + rect(0, 112, 270, 150, '#e0c8a0') + line('M0 142 H270 M0 172 H270 M0 202 H270 M0 232 H270', 'stroke="#c0a880" stroke-width="2"') + shape('M0 24 H230 L292 102 H0 Z', '#885048') + rect(0, 100, 298, 14, '#d0d8d8') + rect(258, 114, 12, 146, '#d0d8d8') + rect(40, 150, 60, 62, '#88b0c8') + line('M70 150 v62 M40 181 h60')
    + [[20, '#c87830'], [58, '#d8a030'], [96, '#a85828'], [138, '#c87830'], [270, '#d8a030']].map(([x, c]) => shape(`M${x} 100 q8 -18 20 -2 Z`, c)).join('')
    + line('M168 292 L182 92 M220 292 L222 92', 'stroke="#a07030" stroke-width="7"') + line('M170 272 H220 M172 244 H220 M174 216 H221 M176 188 H221 M178 160 H221 M180 132 H222', 'stroke="#a07030" stroke-width="6"')
    + rect(178, 168, 18, 50, '#404868') + rect(204, 168, 18, 72, '#404868') + oval(184, 219, 15, 6, '#403020') + oval(212, 241, 15, 6, '#403020') + at(200, 98, 1, bust({ hair: '#a8a8a0', top: '#a86030', look: -4, len: 76 }))
    + line('M170 124 Q148 116 146 96', 'stroke="#000" stroke-width="15" stroke-linecap="round"') + line('M170 124 Q148 116 146 96', 'stroke="#a86030" stroke-width="10" stroke-linecap="round"') + oval(145, 88, 7, 7, '#e8d050')
    + [[318, 150, '#c87830'], [340, 206, '#d8a030'], [306, 236, '#a85828'], [330, 276, '#c87830'], [356, 282, '#d8a030'], [300, 284, '#d8a030']].map(([x, y, c]) => shape(`M${x} ${y} q10 -14 20 0 q-10 12 -20 0 Z`, c)).join(''),
  p18: () => rect(0, 0, 400, 300, '#b8a898', NONE) + line(Array.from({ length: 10 }, (_, i) => `M${i * 44 + 4} 0 V214`).join(' '), 'stroke="#a89484" stroke-width="8"') + rect(0, 214, 400, 86, '#705848', NONE)
    + oval(200, 182, 128, 25, '#905c30') + line('M118 200 L98 296 M282 200 L302 296 M200 207 V298', 'stroke="#000" stroke-width="12"') + line('M118 200 L98 296 M282 200 L302 296 M200 207 V298', 'stroke="#905c30" stroke-width="7"')
    + shape('M146 178 L162 118 H238 L254 178 Q200 190 146 178 Z', '#e0d4b0') + rect(158, 104, 14, 18, '#e0d4b0') + rect(228, 104, 14, 18, '#e0d4b0') + oval(200, 148, 27, 20, '#f4ecd0') + Array.from({ length: 8 }, (_, i) => oval(200 + 18 * Math.cos(i * .7), 148 + 13 * Math.sin(i * .7), 3, 3, '#504838', NONE)).join('') + oval(200, 148, 7, 5, '#c8bc98')
    + line('M250 172 q18 14 26 -2 q10 -14 18 4 q8 16 18 4 q8 -8 14 12 q-10 12 2 22 q12 10 0 20 q-10 10 4 18', 'stroke="#000" stroke-width="5"')
    + `<g transform="translate(334 258) rotate(74)">${shape('M-44 -8 Q-44 -20 -28 -20 L28 -20 Q44 -20 44 -8 L44 6 H22 V-4 H-22 V6 H-44 Z', '#e0d4b0')}</g>`,
  // No footprints.
  p19: () => rect(0, 0, 400, 300, '#a8bcd0', NONE) + rect(230, 74, 150, 112, '#b86048') + shape('M214 80 L305 26 L396 80 Z', '#f8f8ff') + rect(286, 128, 34, 58, '#486048') + rect(244, 100, 30, 32, '#ffe890') + rect(334, 100, 30, 32, '#ffe890') + shape('M0 178 Q200 164 400 180 L400 300 L0 300 Z', '#f8f8ff')
    + line('M20 160 V198 M52 158 V196 M84 157 V195 M6 172 H98', 'stroke="#785838" stroke-width="6"') + oval(158, 238, 58, 48, '#fff') + oval(158, 166, 42, 37, '#fff') + oval(158, 106, 30, 29, '#fff') + line('M120 160 L78 128 M92 139 L86 120 M196 160 L236 136 M222 144 L232 156', 'stroke="#604020" stroke-width="5"')
    + oval(148, 100, 3.5, 4, '#000') + oval(168, 100, 3.5, 4, '#000') + shape('M158 106 L194 113 L158 116 Z', '#e88030') + [[-13, 119], [-6, 123], [2, 124], [10, 122]].map(([x, y]) => oval(158 + x, y, 1.8, 1.8, '#000')).join('') + shape('M128 126 Q158 144 188 126 L190 140 Q158 156 126 140 Z', '#c03030') + shape('M172 144 L188 140 L196 188 L178 190 Z', '#c03030') + oval(158, 166, 4, 4, '#000') + oval(158, 184, 4, 4, '#000')
    + [[30, 40], [80, 80], [130, 30], [200, 50], [60, 120], [260, 20], [350, 14], [216, 110], [20, 220], [250, 230], [340, 220], [300, 270], [60, 276]].map(([x, y]) => oval(x, y, 3.5, 3.5, '#fff', NONE)).join(''),
  p20: () => rect(0, 0, 400, 300, '#b07858', NONE) + rect(0, 256, 400, 44, '#604030', NONE) + rect(82, 26, 236, 190, '#f0e8d8') + rect(94, 38, 212, 166, '#101830') + rect(70, 214, 260, 14, '#f0e8d8')
    + `<g opacity=".5">${rect(118, 82, 44, 118, '#806048') + oval(152, 144, 3, 3, '#e8d050') + shape('M238 100 L276 100 L286 136 L228 136 Z', '#ffe890') + rect(254, 136, 6, 64, '#c0a060') + shape('M180 200 V146 Q180 134 200 134 Q220 134 220 146 V200 Z', '#a05050')}</g>` + oval(257, 120, 40, 34, '#ffe890', 'stroke="none" opacity=".2"')
    + line('M200 38 V204 M94 120 H306', 'stroke="#000" stroke-width="9"') + line('M200 38 V204 M94 120 H306', 'stroke="#f0e8d8" stroke-width="5"')
    + shape('M44 14 H104 Q108 130 74 250 H44 Z', '#607850') + shape('M356 14 H296 Q292 130 326 250 H356 Z', '#607850') + line('M62 20 Q66 130 56 246 M82 20 Q84 130 66 246 M338 20 Q334 130 344 246 M318 20 Q316 130 334 246', 'stroke="#485c3c" stroke-width="3"') + line('M30 14 H370', 'stroke="#604020" stroke-width="8"'),
  // Set 3.
  // The desk again, with a yellow cardigan on the chair. Nothing else may differ from p04.
  p21: () => scenes.p04() + shape('M166 190 Q204 178 242 190 L250 244 Q246 250 238 246 L234 214 L232 254 Q204 262 176 254 L174 214 L170 246 Q160 250 158 244 Z', '#e8c840') + line('M204 186 V257 M176 200 q-3 8 -2 14 M232 200 q3 8 2 14') + [204, 220, 236].map((y) => oval(211, y, 3.5, 3.5, y === 220 ? '#3060d0' : '#fff')).join(''),
  // The hallway again, with a wall where the fourth door was.
  p22: () => scenes.p09().replace(rect(176, 116, 48, 94, '#101010') + shape('M176 116 L212 122 L212 216 L176 210 Z', '#a87040') + oval(205, 168, 3, 4, '#e8d050'), ''),
  p25: () => rect(0, 0, 400, 300, '#a8d8f0', NONE) + oval(330, 50, 24, 24, '#ffe060', NONE) + rect(0, 180, 400, 82, '#c8a890') + line('M0 207 H400 M0 234 H400 M50 180 v27 M130 180 v27 M210 180 v27 M290 180 v27 M370 180 v27 M90 207 v27 M170 207 v27 M250 207 v27 M330 207 v27 M50 234 v28 M130 234 v28 M210 234 v28 M290 234 v28 M370 234 v28', 'stroke="#907058" stroke-width="2"') + rect(0, 262, 400, 38, '#a0a0a0', NONE)
    + [[130, { hair: '#c08030', top: '#d05040', smile: false }], [262, { skin: '#a87048', hair: '#181008', top: '#4070b0', look: -4 }]].map(([x, o]) => small(x, 126, 1, { ...o, len: 52 }) + rect(x - 24, 176, 20, 44, '#405078') + rect(x + 4, 176, 20, 44, '#405078') + oval(x - 16, 224, 14, 7, '#fff') + oval(x + 12, 224, 14, 7, '#fff')).join('')
    + line('M290 142 Q312 148 312 122', 'stroke="#000" stroke-width="14" stroke-linecap="round"') + line('M290 142 Q312 148 312 122', 'stroke="#4070b0" stroke-width="9" stroke-linecap="round"') + shape('M302 98 L322 98 L312 124 Z', '#d8a050') + oval(312, 90, 13, 12, '#f8c0d0')
    + line('M102 142 Q80 148 80 122', 'stroke="#000" stroke-width="14" stroke-linecap="round"') + line('M102 142 Q80 148 80 122', 'stroke="#d05040" stroke-width="9" stroke-linecap="round"') + shape('M70 98 L90 98 L80 124 Z', '#d8a050') + shape('M56 282 Q50 272 66 272 Q70 262 84 268 Q98 266 96 276 Q108 284 90 286 Z', '#f8c0d0'),
  p26: () => rect(0, 0, 400, 300, '#d8e4e0', NONE) + rect(0, 252, 400, 48, '#606870', NONE) + line('M0 252 H400') + rect(196, 30, 180, 150, '#b0d0dc') + small(262, 112, .75, { hair: '#805030', top: '#e8e8f0', len: 88 }) + small(322, 118, .7, { hair: '#303030', style: 'side', top: '#386048', len: 88 }) + line('M196 30 h180 v150 h-180 Z', 'stroke="#806030" stroke-width="8"') + rect(186, 184, 200, 12, '#f8f8f0') + rect(330, 154, 14, 30, '#60a0c0') + rect(352, 162, 16, 22, '#d06080')
    + small(60, 98, 1.15, { hair: '#303030', style: 'side', top: '#386048', look: 5, len: 170 }) + small(138, 140, 1.1, { hair: '#805030', top: '#e8e8f0', len: 80, wide: 14 }) + rect(94, 228, 92, 18, '#a03838') + rect(132, 246, 14, 34, '#909090') + oval(139, 284, 40, 7, '#909090')
    + line('M92 130 Q114 126 112 104', 'stroke="#000" stroke-width="16" stroke-linecap="round"') + line('M92 130 Q114 126 112 104', 'stroke="#386048" stroke-width="11" stroke-linecap="round"') + oval(112, 98, 8, 8, '#f2c9a0') + line('M112 94 L134 78 M114 98 L136 92', 'stroke="#606060" stroke-width="4"') + oval(154, 268, 7, 3, '#805030', NONE) + oval(118, 272, 6, 3, '#805030', NONE),
  // Somebody is cut off by the left edge.
  p27: () => rect(0, 0, 400, 300, '#b0d8f0', NONE) + rect(0, 244, 400, 56, '#88b870', NONE) + rect(120, 96, 200, 156, '#e8e4dc') + shape('M108 98 L220 34 L332 98 Z', '#707880') + line('M220 34 V6 M209 15 h22', 'stroke="#000" stroke-width="5"') + shape('M184 252 V170 Q184 134 220 134 Q256 134 256 170 V252 Z', '#604028') + oval(220, 78, 13, 13, '#e0b050') + shape('M140 190 V150 Q140 136 152 136 Q164 136 164 150 V190 Z', '#7090c0') + shape('M276 190 V150 Q276 136 288 136 Q300 136 300 150 V190 Z', '#7090c0')
    + small(182, 184, 1.1, { hair: '#302010', top: '#282830', open: '#fff', tie: '#a0a0b0', len: 110 }) + shape('M232 150 Q236 118 262 118 Q288 118 292 150 L302 262 L222 262 Z', '#ffffff', K + ' opacity=".85"') + small(262, 186, 1.1, { hair: '#a86830', style: 'long', top: '#fff', len: 110, wide: 14 }) + [[226, 236, '#e05070'], [238, 230, '#f0c040'], [232, 244, '#e080a0'], [218, 246, '#f0c040'], [244, 243, '#e05070']].map(([x, y, c]) => oval(x, y, 8, 8, c)).join('')
    + small(-6, 176, 1.2, { hair: '#505050', top: '#586878', look: 6, smile: false, len: 110 }),
  p28: () => rect(0, 0, 400, 300, '#a8b8a8', NONE) + Array.from({ length: 9 }, (_, i) => rect(i * 46 - 4, 30, 38, 90, '#906848')).join('') + rect(0, 112, 400, 188, '#c8c4b8') + shape('M74 148 H326 L380 270 H20 Z', '#e8e4d8') + shape('M92 158 H308 L352 260 H48 Z', '#3068a0') + line('M146 158 L128 260 M200 158 V260 M254 158 L272 260 M76 196 H324 M62 228 H338', 'stroke="#20487c" stroke-width="3"') + [[92, 158], [308, 158], [352, 260], [48, 260], [200, 158], [200, 260]].map(([x, y]) => oval(x, y, 4, 4, '#d8d8d8')).join('')
    + line('M330 160 V116 Q330 104 342 104 M350 168 V120 Q350 108 362 108 M332 130 H350 M332 146 H350', 'stroke="#808890" stroke-width="6"') + [[120, 180, '#c87830'], [180, 216, '#d8a030'], [236, 178, '#a85828'], [290, 236, '#c87830'], [98, 240, '#d8a030'], [218, 246, '#c87830'], [40, 220, '#a85828'], [160, 280, '#d8a030'], [300, 190, '#d8a030']].map(([x, y, c]) => shape(`M${x} ${y} q10 -12 20 0 q-10 11 -20 0 Z`, c)).join(''),
  p29: () => rect(0, 0, 400, 300, '#b06850', NONE) + line(Array.from({ length: 10 }, (_, r) => `M0 ${r * 30} H400 ` + Array.from({ length: 8 }, (_, c) => `M${c * 56 + (r % 2) * 28} ${r * 30} v30`).join(' ')).join(' '), 'stroke="#905040" stroke-width="2"') + rect(98, 30, 204, 206, '#f4f0e4') + rect(112, 44, 176, 178, '#48505c') + shape('M112 44 H154 Q152 130 120 222 H112 Z', '#e8dcc8') + shape('M288 44 H246 Q248 130 280 222 H288 Z', '#e8dcc8')
    + small(196, 142, 1.35, { hair: '#e0e0e0', style: 'bun', top: '#7868a0', len: 59 }) + line('M236 178 Q262 172 258 136', 'stroke="#000" stroke-width="20" stroke-linecap="round"') + line('M236 178 Q262 172 258 136', 'stroke="#7868a0" stroke-width="15" stroke-linecap="round"') + oval(258, 120, 11, 13, '#f2c9a0') + line('M251 110 v-9 M256 107 v-11 M261 107 v-11 M266 110 v-9', 'stroke="#000" stroke-width="7" stroke-linecap="round"') + line('M251 110 v-8 M256 107 v-10 M261 107 v-10 M266 110 v-8', 'stroke="#f2c9a0" stroke-width="3" stroke-linecap="round"') + rect(86, 234, 228, 16, '#f4f0e4') + [120, 200, 280].map((x) => rect(x - 16, 214, 32, 22, '#a85030') + oval(x - 7, 209, 8, 8, '#e05070') + oval(x + 8, 208, 8, 8, '#f0c040')).join(''),
  // The dinner, later. Five used plates. The sixth is clean, and its chair is pulled out.
  p30: () => rect(0, 0, 400, 300, '#a89878', NONE) + rect(0, 190, 400, 110, '#805c38', NONE) + rect(150, 18, 100, 58, '#203050') + line('M200 18 V76 M150 47 H250') + [[112, 118], [200, 112], [288, 118]].map(([x, y]) => chairBack(x, y, .7)).join('')
    + shape('M75 172 L325 172 L372 262 L28 262 Z', '#f0ece0') + shape('M28 262 L372 262 L372 276 L28 276 Z', '#c8c4b8') + [[118, 188], [200, 184], [282, 188], [84, 222], [316, 222]].map(([x, y]) => oval(x, y, 19, 6, '#f4f4ff') + shape(`M${x - 9} ${y} q5 -4 9 0 q5 3 8 -1 q-3 5 -9 4 Z`, '#a86030', NONE) + line(`M${x - 13} ${y + 3} L${x + 11} ${y - 4}`, 'stroke="#808080" stroke-width="2.5"')).join('') + oval(200, 244, 21, 7, '#ffffff')
    + oval(200, 220, 50, 11, '#c0c8d0') + line('M176 218 Q200 196 226 216 M186 216 l-3 -11 M197 211 l-1 -11 M209 211 l3 -10 M219 215 l6 -8', 'stroke="#f0e4c8" stroke-width="5" stroke-linecap="round"') + rect(136, 200, 11, 18, '#c0e0f0') + rect(258, 230, 11, 18, '#c0e0f0') + shape('M300 206 q14 -10 26 0 l-6 10 h-16 Z', '#fff') + chairBack(262, 246, 1),
  // Set 4.
  // The office photo again, without the one who blinked. The others didn't move up.
  p23: () => scenes.p08(true),
  // The dinner again. Six people. The one in front has a yellow cardigan and her back to us.
  p24: () => scenes.p01().replace(chairBack(200, 248, 1), '') + shape('M150 300 Q150 250 186 244 L214 244 Q250 250 250 300 Z', '#e8c840') + rect(191, 230, 18, 18, '#f2c9a0') + oval(200, 212, 25, 27, '#805030') + oval(200, 184, 12, 10, '#805030') + line('M182 218 q18 10 36 0', 'stroke="#5c3820" stroke-width="2"') + chairBack(200, 268, 1),
  p31: () => rect(0, 0, 400, 300, '#e8dcc0', NONE) + rect(0, 214, 400, 86, '#b89068', NONE) + line('M0 214 H400') + rect(140, 24, 110, 92, '#a8d0e0') + line('M195 24 v92 M140 70 h110') + shape('M132 18 H258 V44 Q226 56 195 44 Q164 56 132 44 Z', '#d87060')
    + rect(276, 128, 124, 90, '#d0d8d0') + rect(270, 118, 130, 12, '#806040') + shape('M300 118 Q296 84 322 82 Q348 84 344 118 Z', '#c0c8d0') + line('M308 84 Q322 62 336 84', 'stroke="#000" stroke-width="5"') + line('M344 104 l16 -12') + rect(362, 88, 34, 30, '#a04838') + oval(372, 103, 7, 7, '#f0e0c0') + line('M384 96 h7 M384 103 h7 M392 88 L398 58')
    + oval(150, 192, 104, 22, '#c08850') + line('M72 206 L62 290 M228 206 L238 290', 'stroke="#000" stroke-width="11"') + line('M72 206 L62 290 M228 206 L238 290', 'stroke="#c08850" stroke-width="6"') + chairBack(150, 206, .95) + rect(84, 160, 24, 26, '#5080b0') + line('M84 166 q-12 2 0 14')
    + shape('M164 172 V188 Q186 198 208 188 V172 Z', '#9098a8') + oval(186, 172, 22, 8, '#d0d8e0') + [[178, 170, '#fff'], [187, 173, '#3060d0'], [195, 170, '#c04040']].map(([x, y, c]) => oval(x, y, 4, 3, c)).join('') + rect(122, 172, 24, 20, '#ffff80'),
  p32: () => rect(0, 0, 400, 300, '#c8d0d0', NONE) + rect(30, 70, 90, 140, '#a8b0b0', NONE) + rect(300, 40, 100, 170, '#a8b0b0', NONE) + rect(0, 210, 400, 26, '#c0c0b8') + rect(0, 236, 400, 64, '#585c64') + line('M20 268 h60 M140 268 h60 M260 268 h60', 'stroke="#d0d0c0" stroke-width="5"')
    + rect(276, 62, 8, 160, '#606060') + oval(280, 58, 28, 28, '#fff') + rect(250, 48, 60, 20, '#2850a0') + '<text x="280" y="64" font-family="Verdana, sans-serif" font-size="15" font-weight="bold" text-anchor="middle" fill="#fff">BUS</text>'
    + rect(168, 170, 20, 50, '#404048') + rect(192, 170, 20, 50, '#404048') + oval(176, 222, 16, 6, '#202020') + oval(202, 222, 16, 6, '#202020') + small(190, 114, 1, { hair: '#605040', style: 'side', top: '#786858', smile: false, len: 80 }) + rect(210, 176, 40, 30, '#805030') + line('M222 176 v-7 h16 v7'),
  p33: () => rect(0, 0, 400, 300, '#d8e0c8', NONE) + rect(236, 30, 130, 130, '#a8d8f0') + line('M301 30 v130 M236 95 h130') + rect(0, 232, 400, 68, '#a08058', NONE) + line('M0 232 H400') + line('M150 0 V48', 'stroke="#000" stroke-width="4"') + shape('M84 208 V116 Q86 52 150 48 Q214 52 216 116 V208 Z', '#f4f4e8', K + ' fill-opacity=".5"') + line('M106 72 V208 M128 54 V208 M150 48 V208 M172 54 V208 M194 72 V208 M84 130 H216') + rect(74, 206, 152, 16, '#c0a040')
    + line('M96 170 H204', 'stroke="#906030" stroke-width="6"') + rect(126, 136, 48, 66, '#d8e0c8') + shape('M174 136 L206 122 V214 L174 202 Z', 'none') + line('M184 132 V205 M195 127 V210') + shape('M140 260 q14 -22 22 -26 q0 14 -22 26 Z', '#38a848') + rect(98, 184, 20, 14, '#80b0d0'),
  p34: () => rect(0, 0, 400, 300, '#c8c0b0', NONE) + rect(0, 262, 400, 38, '#786858', NONE) + rect(104, 40, 192, 224, '#909498') + rect(120, 56, 160, 208, '#e0d0a8') + line('M150 56 V232 M250 56 V232 M120 264 L150 232 H250 L280 264') + rect(158, 130, 84, 6, '#a08040') + rect(120, 56, 20, 208, '#b0b8c0') + rect(260, 56, 20, 208, '#b0b8c0') + rect(160, 8, 80, 26, '#202020') + '<text x="200" y="29" font-family="Courier New, monospace" font-size="22" font-weight="bold" text-anchor="middle" fill="#ff5030">4</text>' + rect(316, 140, 28, 54, '#d8d8d8') + oval(330, 155, 7, 7, '#ffe060') + oval(330, 178, 7, 7, '#fff') + rect(170, 60, 60, 8, '#ffffd0') + rect(190, 246, 18, 11, '#fff'),
  p35: () => rect(0, 0, 400, 300, '#c0d0d8', NONE) + shape('M0 220 Q200 200 400 224 L400 300 L0 300 Z', '#98a888') + [40, 120, 280, 360].map((x) => shape(`M${x - 18} 270 V130 L${x} 108 L${x + 18} 130 V270 Z`, '#d8c8a8')).join('') + rect(0, 156, 400, 14, '#d8c8a8') + rect(0, 226, 400, 14, '#d8c8a8') + shape('M182 280 V130 L200 108 L218 130 V280 Z', '#d8c8a8')
    + shape('M176 158 V96 Q176 88 182 88 Q188 88 188 96 V82 Q188 72 195 72 Q202 72 202 82 V80 Q202 70 209 70 Q216 70 216 80 V88 Q216 80 222 80 Q228 80 228 88 V126 Q236 112 243 108 Q252 108 248 118 Q240 138 226 154 V158 Z', '#888c94') + rect(174, 156, 54, 22, '#606870') + line('M184 158 v18 M194 158 v18 M204 158 v18 M214 158 v18', 'stroke="#404850" stroke-width="2"'),
  // The building from "Lights out". Five windows are lit.
  p36: () => rect(0, 0, 400, 300, '#101830', NONE) + oval(340, 48, 20, 20, '#f0f0d0', NONE) + [[30, 40], [70, 90], [50, 160], [370, 120], [320, 100], [350, 190]].map(([x, y]) => oval(x, y, 1.8, 1.8, '#fff', NONE)).join('') + rect(0, 270, 400, 30, '#202028', NONE) + rect(92, 30, 210, 242, '#48506c')
    + Array.from({ length: 30 }, (_, i) => rect(108 + (i % 5) * 37, 44 + Math.floor(i / 5) * 34, 26, 22, [3, 6, 14, 20, 23].includes(i) ? '#ffe870' : '#182038')).join('') + rect(182, 246, 30, 26, '#302820') + rect(172, 238, 50, 8, '#808898'),
  // Set 5. One swing is up in the air, and nobody is on it.
  p37: () => rect(0, 0, 400, 300, '#b8c8d8', NONE) + rect(0, 214, 400, 86, '#90a878', NONE) + oval(330, 120, 46, 50, '#587848') + rect(322, 160, 16, 56, '#705030')
    + line('M70 246 L104 44 L138 246 M262 246 L296 44 L330 246 M104 44 H296', 'stroke="#000" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"') + line('M70 246 L104 44 L138 246 M262 246 L296 44 L330 246 M104 44 H296', 'stroke="#c04838" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"')
    + line('M142 48 V196 M182 48 V196') + rect(134, 194, 56, 9, '#806040') + line('M216 48 L292 160 M252 48 L330 146') + shape('M286 164 L332 140 L337 148 L291 172 Z', '#806040') + oval(162, 236, 40, 7, '#a89068', NONE) + oval(236, 236, 40, 7, '#a89068', NONE) + line('M262 196 q18 -4 30 -14 M272 208 q20 -4 34 -16', 'stroke="#fff" stroke-width="3" stroke-linecap="round"'),
  // The dial is lit, and it plays.
  p38: () => rect(0, 0, 400, 300, '#303850', NONE) + rect(236, 26, 120, 100, '#101830') + line('M296 26 v100 M236 76 h120') + oval(328, 50, 11, 11, '#f0f0d0', NONE) + rect(0, 226, 170, 74, '#8890b0') + shape('M0 206 Q60 188 128 208 Q140 226 120 232 L0 236 Z', '#e8e8f0')
    + rect(158, 206, 196, 14, '#806040') + rect(172, 220, 168, 80, '#906c48') + rect(188, 234, 136, 30, '#a07850') + oval(256, 249, 5, 5, '#e0c050') + oval(256, 160, 90, 62, '#ffe890', 'stroke="none" opacity=".18"')
    + rect(182, 128, 150, 78, '#a85838') + rect(192, 138, 62, 58, '#e0c8a0') + line('M200 146 v42 M209 146 v42 M218 146 v42 M227 146 v42 M236 146 v42 M245 146 v42', 'stroke="#806040" stroke-width="3"') + rect(264, 140, 58, 22, '#ffe870') + line('M270 151 h46 M298 143 v16', 'stroke="#a03020" stroke-width="2.5"') + oval(276, 182, 9, 9, '#f0e0c0') + oval(310, 182, 9, 9, '#f0e0c0') + line('M320 128 L352 78', 'stroke="#000" stroke-width="4"')
    + [[176, 92], [214, 66], [142, 122]].map(([x, y]) => oval(x, y, 7, 5, '#ffe890', NONE) + line(`M${x + 6} ${y} V${y - 26} q10 2 10 12`, 'stroke="#ffe890" stroke-width="3"')).join(''),
  // The hallway once more. The door on the right is gone, too.
  p39: () => scenes.p22().replace(shape('M378 62 L326 86 L326 256 L378 287 Z', '#a87040') + oval(336, 176, 4, 5, '#e8d050'), ''),
  // One bowl, two chairs.
  p40: () => rect(0, 0, 400, 300, '#d8c8a8', NONE) + rect(0, 200, 400, 100, '#a07850', NONE) + line('M0 200 H400') + rect(150, 26, 100, 74, '#f0e8d8') + line('M164 84 L188 54 L206 74 L220 60 L238 84 Z') + chairBack(84, 118, 1.25) + chairBack(316, 118, 1.25)
    + oval(200, 190, 108, 26, '#fff') + shape('M92 190 Q92 216 108 236 Q200 262 292 236 Q308 216 308 190 Q290 216 200 216 Q110 216 92 190 Z', '#e4e4e4') + line('M200 250 V292 M168 294 H232', 'stroke="#000" stroke-width="10"') + shape('M112 184 Q114 204 136 204 Q158 204 160 184 Z', '#7098c0') + oval(136, 184, 24, 7, '#d87840') + line('M172 196 L186 180', 'stroke="#808890" stroke-width="4"') + oval(188, 178, 5, 4, '#c0c8d0')
    + line('M128 172 q-6 -8 0 -16 q6 -8 0 -16 M144 172 q-6 -8 0 -16 q6 -8 0 -16', 'stroke="#fff" stroke-width="3" stroke-linecap="round"'),
  p41: () => rect(0, 0, 400, 300, '#a89880', NONE) + rect(0, 150, 400, 150, '#885c38', NONE) + line('M0 150 H400') + rect(40, 40, 70, 92, '#c8b898') + line('M50 60 h50 M50 76 h50 M50 92 h34')
    + Array.from({ length: 9 }, (_, i) => `<g transform="rotate(${[2, -3, 1, 4, -2, 3, -4, 1, -1][i]} 210 ${252 - i * 9})">${shape(`M112 ${262 - i * 9} L138 ${222 - i * 9} H292 L310 ${262 - i * 9} Z`, i % 3 === 1 ? '#f4ecd0' : '#fff')}</g>`).join('')
    + line('M150 158 h112 M145 166 h116 M141 174 h72', 'stroke="#506080" stroke-width="2.5"') + line('M222 184 L300 132', 'stroke="#000" stroke-width="11" stroke-linecap="round"') + line('M222 184 L300 132', 'stroke="#304878" stroke-width="7" stroke-linecap="round"') + shape('M214 189 L225 178 L229 185 Z', '#e0c050'),
  // The same window as p29. The curtain is closed.
  p42: () => rect(0, 0, 400, 300, '#b06850', NONE) + line(Array.from({ length: 10 }, (_, r) => `M0 ${r * 30} H400 ` + Array.from({ length: 8 }, (_, c) => `M${c * 56 + (r % 2) * 28} ${r * 30} v30`).join(' ')).join(' '), 'stroke="#905040" stroke-width="2"') + rect(98, 30, 204, 206, '#f4f0e4') + rect(112, 44, 176, 178, '#e8dcc8')
    + line('M200 44 V222', 'stroke="#000" stroke-width="3"') + line('M130 46 Q126 130 132 220 M150 46 Q154 130 148 220 M170 46 Q166 130 172 220 M188 46 Q190 130 186 220 M214 46 Q210 130 216 220 M232 46 Q236 130 230 220 M252 46 Q248 130 254 220 M270 46 Q274 130 268 220', 'stroke="#b8a888" stroke-width="3"') + rect(90, 234, 220, 14, '#f4f0e4'),
  // The telephone from p18, hung up.
  p43: () => scenes.p18().replace(/<path d="M250 172 q18.*$/s, '') + shape('M132 104 Q132 80 156 80 L244 80 Q268 80 268 104 L268 116 H236 V102 H164 V116 H132 Z', '#e0d4b0') + line('M146 170 q-26 4 -22 18 q6 12 -8 20', 'stroke="#000" stroke-width="5"'),
  // The bus stop from p32. Only the briefcase is left.
  p44: () => scenes.p32().replace(/<rect x="168" y="170".*?(?=<rect x="210" y="176")/s, '').replace(/(<rect x="210" y="176".*)$/s, '<g transform="translate(-40 16)">$1</g>'),
  // Set 6. The window from p29 with nobody in it, the snowman after the thaw, the desk with one drawer open.
  p45: () => scenes.p10().replace(/<g transform="translate\(290 156\).*?<\/g><\/g>/s, '').replace(/<path d="M258 226.*?(?=<rect x="218" y="186")/s, '').replace(/<text.*$/s, ''),
  p46: () => stairs() + shape('M212 238 L238 232 L243 244 L216 250 Z', '#fff') + line('M218 240 L236 236 M220 245 L238 241', 'stroke="#506080" stroke-width="1.5"'),
  p47: () => stairs() + oval(204, 150, 62, 42, '#ffe890', 'stroke="none" opacity=".3"') + rect(176, 138, 54, 30, '#a85838') + rect(180, 142, 24, 22, '#e0c8a0') + line('M185 145 v16 M190 145 v16 M195 145 v16 M200 145 v16', 'stroke="#806040" stroke-width="2"') + rect(208, 143, 18, 8, '#ffe870', 'stroke="#000" stroke-width="1.5"') + oval(212, 159, 3.5, 3.5, '#f0e0c0', 'stroke="#000" stroke-width="1.5"') + oval(222, 159, 3.5, 3.5, '#f0e0c0', 'stroke="#000" stroke-width="1.5"') + line('M224 138 L238 114'),
  p48: () => scenes.p29().replace(/<g transform="translate\(196 142\).*?(?=<rect x="86" y="234")/s, ''),
  p49: () => scenes.p19().replace(/<ellipse cx="158" cy="238".*$/s, '').replace(/#a8bcd0/, '#a8d8f0').replace(shape('M0 178 Q200 164 400 180 L400 300 L0 300 Z', '#f8f8ff'), shape('M0 178 Q200 164 400 180 L400 300 L0 300 Z', '#88b870'))
    + oval(172, 246, 112, 26, '#a0c8e8') + oval(172, 246, 70, 13, '#c0e0f4', NONE) + shape('M92 236 Q130 222 176 240 Q214 254 244 238 L248 252 Q214 268 172 254 Q130 238 96 250 Z', '#c03030') + shape('M228 214 L262 222 L230 226 Z', '#e88030') + [[132, 262], [150, 266], [196, 230], [214, 264], [120, 226]].map(([x, y]) => oval(x, y, 4, 3.5, '#000')).join('') + line('M60 268 L104 278 M84 273 L92 262 M270 262 L306 246 M290 253 L300 262', 'stroke="#604020" stroke-width="5"') + [[40, 200, 26], [330, 206, 34], [366, 270, 28]].map(([x, y, r]) => oval(x, y, r, 7, '#f8f8ff', NONE)).join(''),
  p50: () => scenes.p34().replace('>4</text>', '>6</text>').replace(rect(190, 246, 18, 11, '#fff'), ''),
  p51: () => scenes.p04().replace(rect(48, 178, 72, 98, '#a07038') + line('M48 210 H120 M48 242 H120 M80 194 h10 M80 226 h10'), rect(48, 178, 72, 98, '#a07038') + line('M48 242 H120 M80 226 h10') + rect(48, 178, 72, 32, '#201810') + shape('M42 190 H126 V220 H42 Z', '#b08048') + line('M78 205 h12')),
  p52: () => scenes.p05() + [118, 146, 180, 214, 242].map((x, i) => shape(`M${x} ${100 + (i % 2) * 7} q9 13 0 18 q-9 -5 0 -18 Z`, '#ffd040')).join(''),
  // Set 7. Most of it was there before, and something has changed.
  p53: () => scenes.p11().replace(rect(196, 56, 6, 60, '#d02020') + rect(202, 56, 26, 18, '#d02020'), rect(196, 112, 44, 6, '#d02020') + rect(222, 118, 18, 24, '#d02020')),
  p54: () => rect(0, 0, 400, 300, '#101828', NONE) + rect(40, 20, 320, 210, '#38404c') + rect(0, 226, 400, 74, '#182818', NONE) + shape('M86 214 H314 L372 300 H28 Z', '#50583c', NONE) + rect(80, 50, 240, 150, '#f0e8d8') + rect(92, 62, 216, 126, '#ffd870')
    + [[118, 126], [158, 118], [200, 116], [242, 118], [282, 126]].map(([x, y]) => oval(x, y, 11, 13, '#403020', NONE) + shape(`M${x - 17} ${y + 40} Q${x - 16} ${y + 14} ${x} ${y + 13} Q${x + 16} ${y + 14} ${x + 17} ${y + 40} Z`, '#403020', NONE)).join('') + rect(100, 154, 200, 10, '#604020', NONE) + oval(200, 150, 20, 8, '#a86030', NONE)
    + oval(200, 158, 13, 15, '#281c10', NONE) + shape('M176 188 Q178 172 200 171 Q222 172 224 188 Z', '#c8a030', NONE) + line('M200 62 v16', 'stroke="#403020" stroke-width="3"') + shape('M186 90 L200 76 L214 90 Z', '#a04030', NONE) + rect(80, 50, 240, 150, 'none') + rect(72, 200, 256, 12, '#f0e8d8') + [[50, 258], [84, 272], [330, 262], [356, 280]].map(([x, y]) => line(`M${x} ${y + 18} V${y}`, 'stroke="#305030" stroke-width="4"') + oval(x, y, 7, 7, '#b06078')).join(''),
  p55: () => rect(0, 0, 400, 300, '#d8e0d0', NONE) + line('M0 40 H400 M0 90 H400 M0 140 H400 M50 0 V190 M120 0 V190 M190 0 V190 M260 0 V190 M330 0 V190', 'stroke="#c0ccb8" stroke-width="3"') + rect(0, 200, 400, 100, '#c8a878') + rect(30, 188, 190, 112, '#f0f0f0') + rect(50, 220, 150, 70, '#404858') + rect(46, 178, 158, 12, '#303030')
    + shape('M76 178 Q68 112 124 104 Q180 112 172 178 Z', '#b8c4d0') + shape('M170 140 L206 116 L212 124 L174 164 Z', '#b8c4d0') + line('M88 112 Q92 66 124 66 Q156 66 160 112', 'stroke="#000" stroke-width="10"') + line('M88 112 Q92 66 124 66 Q156 66 160 112', 'stroke="#604020" stroke-width="5"') + oval(124, 102, 9, 6, '#604020') + line('M214 108 q10 -12 2 -24 q-8 -12 4 -26 M228 112 q12 -10 6 -24 q-6 -12 6 -24', 'stroke="#fff" stroke-width="5" stroke-linecap="round"')
    + [[250, '#c04040'], [300, '#4070a0'], [350, '#d0b040']].map(([x, c]) => rect(x - 18, 168, 32, 34, c) + line(`M${x + 14} 176 q14 2 0 18`)).join(''),
  p56: () => rect(0, 0, 400, 300, '#d0c0a0', NONE) + rect(0, 262, 400, 38, '#806848', NONE) + line('M0 262 H400') + rect(118, 18, 164, 246, '#e8e0d0') + rect(130, 30, 140, 234, '#486878') + rect(148, 48, 104, 70, '#587888') + rect(148, 170, 104, 74, '#587888') + oval(200, 84, 6, 6, '#c0b080') + oval(252, 148, 7, 7, '#e0c050') + rect(240, 126, 22, 8, '#c0c0c0') + rect(274, 126, 16, 10, '#c0c0c0')
    + line('M250 132 Q266 156 282 132', 'stroke="#000" stroke-width="6" stroke-dasharray="1 7" stroke-linecap="round"') + shape('M130 276 H270 L286 292 H114 Z', '#906048') + rect(320, 60, 40, 8, '#604020') + shape('M326 68 Q340 56 354 68 L366 190 H314 Z', '#786858') + line('M340 70 V190'),
  p57: () => scenes.p20().replace(rect(118, 82, 44, 118, '#806048') + oval(152, 144, 3, 3, '#e8d050'), rect(118, 82, 44, 118, '#fff4c0') + shape('M118 82 L100 90 V208 L118 200 Z', '#806048')),
  p58: () => scenes.p15().replace(rect(84, 130, 200, 8, '#b08048'), rect(84, 130, 200, 8, '#b08048') + line([0, 1, 2].flatMap((n) => { const x = 100 + n * 60, k = n < 2 ? 5 : 4; return [...Array(k)].map((_, i) => `M${x + i * 9} 62 v40`) }).join(' '), 'stroke="#fff" stroke-width="3" stroke-linecap="round"')),
  p59: () => scenes.p08(true, [234]),
  // Set 8. Every picture is one step closer to whoever is looking at it.
  p61: () => scenes.p44().replace(/<g transform="translate\(-40 16\)">.*$/s, ''),
  p62: () => rect(0, 0, 400, 300, '#384868', NONE) + rect(0, 60, 400, 100, '#586088', NONE) + rect(0, 130, 400, 50, '#8c7088', NONE) + rect(0, 214, 400, 86, '#484c50', NONE) + rect(0, 206, 400, 12, '#808078') + line('M20 262 H80 M130 262 H190 M240 262 H300 M350 262 H400', 'stroke="#c8c8a0" stroke-width="5"')
    + [[6, '#786058'], [84, '#687868'], [162, '#706880'], [240, '#806858'], [318, '#607080']].map(([x, c], i) => rect(x, 132, 72, 74, c) + shape(`M${x - 5} 134 L${x + 36} 94 L${x + 77} 134 Z`, '#403038') + rect(x + 44, 162, 18, 44, '#302420') + rect(x + 12, 152, 22, 24, i === 3 ? '#ffe070' : '#283040') + line(`M${x + 23} 152 v24`, 'stroke="#000" stroke-width="1.5"')).join('') + oval(56, 40, 15, 15, '#f0f0d8', NONE),
  p63: () => { const [night, rest] = scenes.p54().split(/(?=<ellipse cx="118" cy="126")/), after = rest.slice(rest.indexOf('<path d="M200 62 v16"')); return night + rect(100, 154, 200, 34, '#604020', NONE) + after },
  p64: () => rect(0, 0, 400, 300, '#504858', NONE) + line(Array.from({ length: 9 }, (_, r) => `M0 ${r * 30} H400 ` + Array.from({ length: 8 }, (_, c) => `M${c * 56 + (r % 2) * 28} ${r * 30} v30`).join(' ')).join(' '), 'stroke="#403848" stroke-width="2"') + rect(0, 266, 400, 34, '#383840') + rect(108, 252, 184, 24, '#888078') + rect(120, 20, 160, 234, '#c8c0b0') + rect(134, 34, 132, 220, '#305848')
    + rect(150, 52, 100, 46, '#ffe8a0') + line('M200 52 v46') + rect(150, 152, 100, 82, '#3c6858') + rect(172, 128, 56, 10, '#d0b050') + oval(252, 146, 6, 6, '#e0c050') + `<text x="200" y="121" font-family="Verdana, sans-serif" font-size="22" font-weight="bold" text-anchor="middle" fill="#e0c050">14</text>` + shape('M306 60 h26 l6 34 h-38 Z', '#ffe070') + line('M319 60 v-14 h-12') + shape('M136 262 H264 L276 274 H124 Z', '#785040'),
  p65: () => scenes.p39() + rect(0, 0, 400, 300, '#080818', 'stroke="none" opacity=".68"') + shape('M22 287 L74 256 L90 262 L40 300 L4 300 Z', '#ffe890', 'stroke="none" opacity=".75"'),
  p66: () => rect(0, 0, 400, 300, '#282430', NONE) + rect(0, 262, 400, 38, '#1c1820', NONE) + rect(112, 14, 176, 250, '#484050') + rect(126, 28, 148, 236, '#ffe890') + shape('M126 28 L238 40 V276 L126 264 Z', '#584858') + shape('M142 50 L222 58 V136 L142 132 Z', '#645464') + shape('M142 156 L222 160 V250 L142 240 Z', '#645464') + oval(228, 152, 6, 7, '#e0c050') + shape('M239 276 L274 264 L352 300 H246 Z', '#ffe890', 'stroke="none" opacity=".5"'),
  p67: () => rect(0, 0, 400, 300, '#38343c', NONE) + rect(118, 36, 164, 132, '#e8e0c0') + rect(134, 50, 132, 98, '#d8e0d0') + rect(150, 58, 100, 48, '#80a0b0') + [112, 121, 130, 139].map((y) => rect(150, y, 100, 6, '#c0c0c0', 'stroke="#404040" stroke-width="1"')).join('') + rect(30, 176, 340, 16, '#a07038') + rect(44, 192, 16, 108, '#805828') + rect(340, 192, 16, 108, '#805828') + rect(316, 150, 22, 26, '#c04040')
    + shape('M118 300 Q120 214 178 202 L222 202 Q280 214 282 300 Z', '#606870') + rect(186, 180, 28, 28, '#c8a080') + oval(200, 152, 34, 38, '#483428') + shape('M130 300 V250 Q130 238 144 238 H256 Q270 238 270 250 V300 Z', '#303840'),
  p68: () => rect(0, 0, 400, 300, '#008080', NONE) + rect(30, 12, 340, 288, '#c0c0c0') + rect(36, 18, 328, 20, '#000080', NONE) + rect(342, 21, 16, 14, '#c0c0c0', 'stroke="#000" stroke-width="1.5"') + rect(118, 48, 164, 116, '#38343c') + at(118, 45, .41, scenes.p67()) + rect(118, 45, 164, 123, 'none')
    + [178, 207, 236, 265].map((y, i) => rect(66, y, 268, 23, '#d0d0d0', 'stroke="#404040" stroke-width="2"') + line(`M80 ${y + 12} h${[52, 130, 176, 96][i]}`, 'stroke="#202020" stroke-width="4"')).join(''),
  // Set 9. Pictures from the days before, late in the evening.
  p69: () => late(scenes.p02()),
  p70: () => late(scenes.p07()),
  p71: () => late(scenes.p17()),
  p72: () => late(scenes.p20()),
  p73: () => late(scenes.p33()),
  p74: () => late(scenes.p38()),
  p75: () => late(scenes.p46()),
  p76: () => late(scenes.p55()),
  p60: () => scenes.p04().replace(rect(160, 58, 84, 64, '#103850') + line('M168 72 h34 M168 84 h52 M168 96 h22', 'stroke="#80d0a0" stroke-width="3"'), rect(160, 58, 84, 64, '#000') + line('M168 72 h10', 'stroke="#80ff90" stroke-width="4"')),
}
for (const [id, draw] of Object.entries(scenes)) {
  writeFileSync(new URL(`${id}.svg`, out), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">${draw()}</svg>\n`)
}
const sheet = Object.keys(scenes).sort().map((id) => `<img src="/p/${id}.svg" width="400" height="300">`).join('')
if (process.argv[2]) writeFileSync(process.argv[2], `<body style="margin:0;width:1620px;line-height:0;background:#000">${sheet}</body>`)
