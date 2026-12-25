// npm run play: plays the game on desktop and phone at once. Starts its own servers and stops them.
// Two addresses, so the two players don't share a saved login. Screenshots land in shots/.
import { spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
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
  await p.click('nav a:nth-child(3)'); await has('set is not finished'); say('blocked', await p.eval('document.querySelector(".page button").disabled'))
  await p.click('nav a:nth-child(1)'); await until('document.querySelector(".list a")'); await p.click('.list a'); await has('Labeling'); await until('!document.body.innerText.includes("Inbox (1)")'); await p.shot(D+n+'3.png')
  await p.click('nav a:nth-child(2)')
  for (let i=1;i<=10;i++) {
    await has(`Picture ${i} of 10`)
    if (i===3) { await p.eval('location.reload()'); await p.wait(200); await has('Picture 3 of 10'); say('reload keeps login, page and progress') }
    if (i===5||i===7) { await p.shot(`${D}${n}-task${i}.png`); say('last button bottom', await p.eval('Math.round([...document.querySelectorAll(".choices button")].at(-1).getBoundingClientRect().bottom)+", page ends "+Math.round(document.querySelector(".page").getBoundingClientRect().bottom)')) }
    await p.click(`.choices button:nth-of-type(${'cbdacbcbad'.charCodeAt(i-1)-96})`)
  }
  await has('set is finished'); await has('Inbox (1)'); say(await p.eval('document.querySelector("footer").innerText'))
  await p.click('nav a:nth-child(3)'); await has('unread mail')
  await p.click('nav a:nth-child(1)'); await until('document.querySelectorAll(".list a").length===2'); await p.click('.list li:last-child a'); await has('first set in'); await p.shot(D+n+'5.png')
  await p.click('nav a:nth-child(3)'); await has('work for today is done'); await p.click('.page button'); await has('clocked out of day 1'); await p.shot(D+n+'6.png')
  await p.click('.mornings button'); await has('will be lost'); await p.shot(D+n+'7.png'); await p.click('.mornings button'); await has('Inbox (1)')
  await p.click('nav a:nth-child(2)'); await has('Picture 1 of 10'); say(await p.eval('location.hash+" sideways overflow "+(document.documentElement.scrollWidth-innerWidth)'))
  // No player can be fired on day 1, so write that ending into the save and look at the screen.
  const file=join(DATA_DIR,a+'.json'), save=JSON.parse(readFileSync(file,'utf8')); save.progress.run.ending='fired'; writeFileSync(file,JSON.stringify(save))
  await p.eval('location.reload()'); await has('number not recognized'); await p.shot(D+n+'8.png'); await p.click('.primary'); await has('First day?')
  say('errors',p.logs.filter(l=>!/vite|DevTools/.test(l))); await p.close()
}))
process.exit(0) // browser.mjs leaves a 10 second timer behind
