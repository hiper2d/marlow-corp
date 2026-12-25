// npm run play: plays the game on desktop and phone at once. Starts its own servers and stops them.
// Two addresses, so the two players don't share a saved login. Screenshots land in shots/.
import { spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { open } from '../browser.mjs'
const D = new URL('../shots/', import.meta.url).pathname
mkdirSync(D, { recursive: true })
const PORT = 5191, API = 8791
const DATA_DIR = mkdtempSync(join(tmpdir(), 'marlow-play-'))
const env = { ...process.env, DATA_DIR, PORT: String(API), CLIENT_PORT: String(PORT) }
const servers = [['server/main.ts'], ['node_modules/vite/bin/vite.js', 'client']].map((args) =>
  spawn(process.execPath, args, { cwd: new URL('..', import.meta.url).pathname, env, stdio: ['ignore', 'ignore', 'inherit'] }))
process.on('exit', () => { servers.forEach((s) => s.kill()); rmSync(DATA_DIR, { recursive: true, force: true }) })
for (const s of servers) s.on('exit', () => { console.error('a server stopped early, is port 5191 or 8791 taken?'); process.exit(1) })
for (let i = 0; ; i++) {
  if (await fetch(`http://127.0.0.1:${PORT}/api/hire`, { method: 'POST' }).then((r) => r.ok, () => false)) break
  if (i > 100) throw new Error('the servers did not start')
  await new Promise((r) => setTimeout(r, 100))
}
await Promise.all([['desk',1280,900,`http://localhost:${PORT}/`],['phone',390,844,`http://127.0.0.1:${PORT}/`]].map(async([n,w,h,U])=>{
  const p=await open(U,w,h), say=(...a)=>console.log(n,...a)
  const until=async(js)=>{for(let i=0;i<60;i++){if(await p.eval(`!!(${js})`))return; await p.wait(50)} await p.shot(D+n+'-fail.png'); throw new Error(n+' never: '+js)}
  const has=(t)=>until(`document.body.innerText.includes(${JSON.stringify(t)})`)
  await p.eval('localStorage.clear()'); await p.eval('location.reload()'); await has('First day?')
  await p.click('.first-day button'); await has('Starting slip'); await p.shot(D+n+'1.png')
  await p.click('form .primary'); await has('not recognized')
  const [a,b]=await p.eval('[...document.querySelectorAll(".slip b")].map(x=>x.textContent)')
  await p.click('input'); await p.type(a); await p.click('label+label input'); await p.type(b); await p.click('form .primary'); await has('Inbox (1)'); await p.shot(D+n+'2.png')
  await p.click('nav a:nth-child(3)'); await has('You have unread mail'); say('blocked', await p.eval('document.querySelector(".page button").disabled'))
  await p.click('nav a:nth-child(1)'); await until('document.querySelector(".list a")'); await p.click('.list a'); await has('Gordon Teague'); await until('!document.body.innerText.includes("Inbox (1)")'); await p.shot(D+n+'3.png')
  await p.click('nav a:nth-child(2)'); await has('No set'); await p.eval('location.reload()'); await p.wait(200); await has('No set'); say('reload keeps login and page')
  await p.click('nav a:nth-child(3)'); await has('work for today is done'); await p.shot(D+n+'4.png'); await p.click('.page button'); await has('clocked out of day 1')
  await p.click('.primary'); await has('Welcome'); say(await p.eval('location.hash+" sideways overflow "+(document.documentElement.scrollWidth-innerWidth)'))
  say('errors',p.logs.filter(l=>!/vite|DevTools/.test(l))); await p.close()
}))
process.exit(0) // browser.mjs leaves a 10 second timer behind
