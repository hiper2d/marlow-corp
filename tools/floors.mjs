// node tools/floors.mjs width height people hard: prints floors for "Lights out" that can be solved without guessing.
import { darkRooms, solve } from '../shared/floor.ts'
const [w, h, people, hard] = process.argv.slice(2).map(Number)
let found = 0
for (let i = 0; i < 300000 && found < 4; i++) {
  const rooms = Array.from({ length: w * h }, (_, n) => n < people ? 'P' : n === people ? 'o' : '.')
  for (let a = rooms.length - 1; a > 0; a--) { const b = Math.floor(Math.random() * (a + 1)); [rooms[a], rooms[b]] = [rooms[b], rooms[a]] }
  const map = Array.from({ length: h }, (_, y) => rooms.slice(y * w, y * w + w).join(''))
  const start = darkRooms(map, []).size
  if (start < 4 || start > w * h * 0.45) continue
  if (solve(map) !== hard) continue
  found++; console.log(JSON.stringify(map), 'dark at the start:', start)
}
