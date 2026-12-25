// node tools/clipart.mjs: draws the pictures of the first set as clip art, into client/public/p/.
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
    + [[118, 188], [200, 184], [282, 188], [84, 226], [316, 226], [200, 250]].map(([x, y]) => oval(x, y, 19, 6, '#f4f4ff')).join('')
    + oval(200, 226, 50, 13, '#c0c8d0') + shape('M164 220 Q166 190 200 190 Q236 190 238 220 Q200 232 164 220 Z', '#c8772c') + shape('M234 212 Q252 196 258 204 L262 200 L265 208 L258 210 Q252 222 236 220 Z', '#d88a3c') + line('M180 206 q10 -8 22 -7')
    + rect(136, 200, 11, 18, '#c0e0f0') + rect(258, 230, 11, 18, '#c0e0f0')
    + chairBack(200, 262, 1),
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
  p08: () => rect(0, 0, 400, 300, '#d8c8a0', NONE) + rect(0, 262, 400, 38, '#8c7c60', NONE) + line('M0 262 H400')
    + [[92, 1.06, { hair: '#303030', top: '#404858', tie: '#a03030', open: '#fff' }], [164, .98, { hair: '#b06828', style: 'long', top: '#704878' }], [234, 1.1, { skin: '#8c5a3a', hair: '#181010', top: '#506848', tie: '#d0b040', open: '#fff' }]].map(([x, s, o]) => at(x, 112, s, bust({ ...o, len: 150 / s }))).join('')
    + [[36, 1, { hair: '#989898', style: 'bald', top: '#5878a0', tie: '#303058', open: '#fff' }], [300, 1, { hair: '#805030', style: 'bun', top: '#e8c840', closed: true, open: '#fff' }], [362, 1.02, { skin: '#d8a878', hair: '#402818', style: 'side', top: '#884040', open: '#fff' }]].map(([x, s, o]) => at(x, 146, s, bust({ ...o, len: 170 }))).join(''),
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
}
for (const [id, draw] of Object.entries(scenes)) {
  writeFileSync(new URL(`${id}.svg`, out), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">${draw()}</svg>\n`)
}
const sheet = Object.keys(scenes).sort().map((id) => `<img src="/p/${id}.svg" width="400" height="300">`).join('')
if (process.argv[2]) writeFileSync(process.argv[2], `<body style="margin:0;width:1620px;line-height:0;background:#000">${sheet}</body>`)
