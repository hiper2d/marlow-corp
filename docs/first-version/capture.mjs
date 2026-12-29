// Records the moving pictures for this article from the running game: node docs/first-version/capture.mjs
// Needs ffmpeg and the headless Chrome of browser.mjs. 
import { execFileSync, spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { open } from '../../browser.mjs'
import { createEngine } from '../../server/engine.ts'
import { story } from '../../server/story.ts'

const root = new URL('../..', import.meta.url).pathname, out = new URL('.', import.meta.url).pathname
const dir = mkdtempSync(join(tmpdir(), 'capture-')), SITE = 'http://127.0.0.1:5282'
const env = { ...process.env, DATA_DIR: dir, PORT: '8882', CLIENT_PORT: '5282' }
const kids = [['server/main.ts'], ['node_modules/vite/bin/vite.js', 'client']].map((a) => spawn(process.execPath, a, { cwd: root, env, stdio: 'ignore' }))
process.on('exit', () => { kids.forEach((k) => k.kill()); rmSync(dir, { recursive: true, force: true }) })
const engine = createEngine(story), sleep = (ms) => new Promise((r) => setTimeout(r, ms))
async function hire() {
  for (let i = 0; i < 100; i++) {
    const slip = await fetch(SITE + '/api/hire', { method: 'POST' }).then((r) => r.ok ? r.json() : null, () => null)
    if (slip) return slip
    await sleep(100)
  }
  throw new Error('the servers did not start')
}

/** Frames with the time each one was on the screen, put together by ffmpeg. */
function film(name, frames, width) {
  const own = join(dir, name); mkdirSync(own)
  const list = frames.map(({ png, ms }, i) => { writeFileSync(join(own, `${i}.png`), png); return `file '${i}.png'\nduration ${(ms / 1000).toFixed(3)}` })
  writeFileSync(join(own, 'list.txt'), list.join('\n') + `\nfile '${frames.length - 1}.png'\n`)
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', join(own, 'list.txt'), '-vf',
    `fps=20,scale=${width}:-2:flags=lanczos,split[a][b];[a]palettegen=max_colors=64[p];[b][p]paletteuse=dither=none:diff_mode=rectangle`, '-loop', '0', join(out, name + '.gif')])
  console.log(name, frames.length, 'frames')
}
const snap = async (p, clip) => Buffer.from((await p.cmd('Page.captureScreenshot', { format: 'png', clip: { ...clip, scale: 1 } })).data, 'base64')

/** A game with one set, prepared by `before`, and the page open on it. */
async function lightsPage(set, before, host = set) {
  const slip = await hire(), file = join(dir, slip.employee + '.json'), save = JSON.parse(readFileSync(file, 'utf8'))
  Object.assign(save.progress.run, { sets: [set], training: null, seed: 0, heard: story.helper.lines.map((l) => l.id) })
  before(save.progress); writeFileSync(file, JSON.stringify(save))
  // A host name of its own, so that the logins don't mix.
  const p = await open(SITE.replace('127.0.0.1', host + '.localhost') + '/#login', 1000, 900)
  await p.cmd('Emulation.setFocusEmulationEnabled', { enabled: true })
  const until = async (js) => { for (let i = 0; i < 200; i++) { if (await p.eval(`!!(${js})`)) return; await p.wait(25) } await p.shot(join(root, 'shots/capture-fail.png')); throw new Error(set + ' never: ' + js) }
  await until('document.querySelector("input")'); await p.click('input'); await p.type(slip.employee); await p.click('label+label input'); await p.type(slip.password); await p.click('form .primary')
  await until('document.querySelector("nav a:nth-child(2)")'); await p.click('nav a:nth-child(2)'); await until('document.querySelector(".work a, .floor")')
  // With a single task there is no list to choose from.
  if (await p.eval('!document.querySelector(".floor")')) await p.click('.work a')
  await until('document.querySelector(".floor")')
  // Only the floor and the line under it, without the buttons.
  await p.eval('document.head.insertAdjacentHTML("beforeend","<style>.lights{width:640px}.lights .hint{width:430px}.lights>.row,.lights .row,.lights>.primary{visibility:hidden}</style>")')
  const clip = await p.eval('(()=>{const a=document.querySelector(".lights").getBoundingClientRect(),f=document.querySelector(".floor").getBoundingClientRect(),h=document.querySelector(".lights .hint").getBoundingClientRect(); return {x:f.x-10,y:a.y-10,width:f.width+20,height:h.bottom-a.y+46}})()')
  const press = (room) => p.eval(`document.querySelector(".floor button:nth-child(${room + 1})").click()`)
  return { p, until, clip, press, slip, file }
}
async function record(p, clip, ms) {
  const frames = [], end = Date.now() + ms
  while (Date.now() < end) { const t = Date.now(), png = await snap(p, clip); await sleep(Math.max(0, 50 - (Date.now() - t))); frames.push({ png, ms: Date.now() - t }) }
  return frames
}
const empty = (progress, id) => {
  const f = story.sets.lights02.tasks.find((t) => t.id === id), map = [...(progress.run.floors[id]?.map ?? f.map).join('')]
  const shown = engine.view('1', progress).work[0].task.floor.rooms
  return map.findIndex((c, i) => c !== 'P' && shown[i] === 'lit')
}

async function falling() {
  let room
  const { p, until, clip, press } = await lightsPage('lights02', (progress) => {
    const off = (r, id) => engine.act(progress, { type: 'switch', floor: id, room: r })
    while (engine.view('1', progress).work[0].task.floor.id === 'f11') off(empty(progress, 'f11'), 'f11')
    // Up to the press that makes it fall.
    for (;;) {
      room = empty(progress, 'f12')
      const next = structuredClone(progress); engine.act(next, { type: 'switch', floor: 'f12', room })
      if (next.run.floors.f12.fell !== undefined) break
      off(room, 'f12')
    }
  })
  await p.eval('document.querySelector(".lights > .row .primary, .lights > .primary")?.click()'); await until('document.querySelector("h2").innerText==="Fourth floor"'); await p.wait(300)
  const frames = [{ png: await snap(p, clip), ms: 1200 }]
  await press(room); await until('document.querySelector(".falling")')
  frames.push(...await record(p, clip, 4200)); frames.at(-1).ms = 2200
  // The floor below everything, where it lies.
  const low = await lightsPage('lights02', (progress) => {
    for (let work; (work = engine.view('1', progress).work[0].task.floor).id !== 'f13';) engine.act(progress, { type: 'switch', floor: work.id, room: empty(progress, work.id) })
  }, 'basement')
  await low.p.eval('document.querySelector(".lights > .primary")?.click()'); await low.until('document.querySelector(".ground span")'); await low.p.wait(200)
  frames.push({ png: await snap(low.p, { ...low.clip, width: clip.width, height: clip.height }), ms: 3500 }); await low.p.close()
  film('falling', frames, 420); await p.shot(join(root, 'shots/capture-fall.png')); await p.close()
}

async function porter() {
  const { p, until, clip, press } = await lightsPage('lights04', (progress) => {
    const f = story.sets.lights04.tasks[0], map = [...f.map.join('')]
    map.forEach((c, room) => { if (c !== 'P') engine.act(progress, { type: 'switch', floor: 'f31', room }) })
  })
  await p.eval('document.querySelector(".lights > .primary")?.click()'); await until('document.querySelector("h2").innerText==="Your floor"'); await p.wait(300)
  const area = { ...clip, ...(await p.eval('(()=>{const a=document.querySelector(".lights").getBoundingClientRect(),f=document.querySelector(".floor").getBoundingClientRect(),h=document.querySelector(".lights .hint").getBoundingClientRect(); return {x:f.x-10,y:f.y-10,width:Math.max(f.width+20,450),height:h.bottom-f.y+40}})()')) }
  const frames = [{ png: await snap(p, area), ms: 1500 }]
  for (let i = 0; i < 40; i++) {
    const room = await p.eval('[...document.querySelectorAll(".room")].findIndex((x,i)=>i!==45&&x.classList.contains("lit")&&!x.disabled)')
    if (room < 0) break
    await press(room); await p.wait(250); frames.push({ png: await snap(p, area), ms: 1500 })
    if (await p.eval('document.body.innerText.includes("Your round is finished")')) break
  }
  frames.at(-1).ms = 3500
  film('porter', frames, 520); await p.shot(join(root, 'shots/capture-porter.png')); await p.close()
}

/** The game's own drawings, one after the other. */
async function slides(name, pictures, ms) {
  const p = await open(SITE, 640, 480), frames = []
  await p.eval('document.body.innerHTML=\'<img style="position:fixed;inset:0;width:640px;height:480px">\'')
  for (const n of pictures) {
    await p.eval(`(async()=>{const i=document.querySelector("img"); i.src="/p/${n}.svg"; await i.decode()})()`); await p.wait(60)
    frames.push({ png: await snap(p, { x: 0, y: 0, width: 640, height: 480 }), ms })
  }
  film(name, frames, 480); await p.close()
}

await hire()
await falling() // alone, so that it gets every step of the fall
await Promise.all([porter(),
  slides('closer', ['p61', 'p62', 'p63', 'p64', 'p65', 'p66', 'p67', 'p68'], 1500),
  slides('dinner', ['p01', 'p24', 'p54'], 2200),
  slides('photo', ['p08', 'p23', 'p59'], 2200)])
process.exit(0)
