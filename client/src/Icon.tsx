// 16x16 pixel icons, one character per pixel.
const COLORS: Record<string, string> = {
  k: '#000', w: '#fff', g: '#808080', l: '#c0c0c0', y: '#ffff80', o: '#808000',
  b: '#000080', t: '#008080', c: '#80ffff', r: '#c00000', n: '#804000', e: '#008000',
}
const ART = {
  mail: `
................
................
kkkkkkkkkkkkkkkk
kgwwwwwwwwwwwwgk
kwgwwwwwwwwwwgwk
kwwgwwwwwwwwgwwk
kwwwgwwwwwwgwwwk
kwwwwgwwwwgwwwwk
kwwwgwggggwgwwwk
kwwgwwwwwwwwgwwk
kwgwwwwwwwwwwgwk
kgwwwwwwwwwwwwgk
kkkkkkkkkkkkkkkk
.ggggggggggggggg
................
................`,
  book: `
................
................
.kkkkkk..kkkkkk.
kbwwwwwkkwwwwwbk
kbwwwwwwgwwwwwbk
kbwgggwwgwgggwbk
kbwwwwwwgwwwwwbk
kbwgggwwgwgggwbk
kbwwwwwwgwwwwwbk
kbwgggwwgwgggwbk
kbwwwwwwgwwwwwbk
kbwwwwwwgwwwwwbk
kbbbbbbwgwbbbbbk
.kkkkkkbbbbkkkk.
.......kkkk.....
................`,
  picture: `
................
kkkkkkkkkkkkkkkk
kooooooooooooook
kokkkkkkkkkkkkok
kokccccccccyyook
kokccccccccyycok
kokcccckcccccook
kokccckekccccook
kokcckeeekcccook
kokckeeeeekckook
kokkeeeeeeekeook
kokeeeeeeeeeeook
kokkkkkkkkkkkkok
kooooooooooooook
kkkkkkkkkkkkkkkk
................`,
  door: `
...kkkkkkkkk....
...knnnnnnnk....
...knkkkkknk....
...knknnnknk....
...knknnnknk....
...knknnnknk....
...knkkkkknk....
...knnnnnynk....
...knnnnnynk....
...knkkkkknk....
...knknnnknk....
...knknnnknk....
...knkkkkknk....
...knnnnnnnk....
.kkkkkkkkkkkkk..
................`,
  computer: `
................
..kkkkkkkkkkkk..
..klllllllllgk..
..klkkkkkkklgk..
..klkttttwklgk..
..klkttttttlgk..
..klkttttttlgk..
..klkkkkkkklgk..
..kllllllllegk..
..kkkkkkkkkkkk..
.....kggggk.....
.kkkkkkkkkkkkkk.
.kllllllllwwwgk.
.klllllllllllgk.
.kkkkkkkkkkkkkk.
................`,
  paper: `
..kkkkkkkkk.....
..kwwwwwwwkk....
..kwwwwwwwkwk...
..kwbbbbwwkkkk..
..kwwwwwwwwwwk..
..kwggggggggwk..
..kwwwwwwwwwwk..
..kwggggggggwk..
..kwwwwwwwwwwk..
..kwgggggwwwwk..
..kwwwwwwwwwwk..
..kwwwwwwrrrwk..
..kwwwwwwrrrwk..
..kwwwwwwwwwwk..
..kkkkkkkkkkkk..
................`,
  building: `
................
..kkkkkkkkkkkk..
..kggggggggggk..
..kgbbgbbgyygk..
..kgbbgbbgyygk..
..kggggggggggk..
..kgbbgbbgbbgk..
..kgbbgbbgbbgk..
..kggggggggggk..
..kgbbgbbgbbgk..
..kgbbgbbgbbgk..
..kggggggggggk..
..kggggkkggggk..
..kggggkkggggk..
.kkkkkkkkkkkkkk.
................`,
  test: `
.....kkkkkk.....
..kkkkllllkkkk..
..knnkkkkkknnk..
..knwwwwwwwwnk..
..knwkkwggggnk..
..knwkkwwwwwnk..
..knwwwwwwwwnk..
..knwkkwggggnk..
..knwkkwwwwwnk..
..knwwwwwwwwnk..
..knwllwggggnk..
..knwllwwwwwnk..
..knwwwwwwwwnk..
..knnnnnnnnnnk..
..kkkkkkkkkkkk..
................`,
  help: `
.....kkkkkk.....
...kkwwwwwwkk...
..kwwwbbbbwwwk..
..kwwbbwwbbwwk..
.kwwwbbwwbbwwwk.
.kwwwwwwwbbwwwk.
.kwwwwwwbbwwwwk.
.kwwwwwbbwwwwwk.
..kwwwwbbwwwwk..
..kwwwwwwwwwwk..
...kkwwbbwwkk...
.....kwbbwk.....
......kwwk......
.......kwk......
........kk......
................`,
  person: `
................
.....kkkkkk.....
....knnnnnnk....
....knyyyynk....
....kyyyyyyk....
....kykyykyk....
....kyyyyyyk....
....kyyrryyk....
.....kyyyyk.....
...kkkkyykkkk...
..kbbbkwwkbbbk..
.kbbbbbwwbbbbbk.
.kbbbbbrrbbbbbk.
.kbbbbbrrbbbbbk.
.kkkkkkkkkkkkkk.
................`,
}
export type IconName = keyof typeof ART

export function Icon({ name, size = 32 }: { name: IconName; size?: number }) {
  const rows = ART[name].trim().split('\n')
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      {rows.flatMap((row, y) => [...row].map((ch, x) =>
        COLORS[ch] && <rect key={`${x},${y}`} x={x} y={y} width="1" height="1" fill={COLORS[ch]} />))}
    </svg>
  )
}
