// npm run play: plays the game on desktop and phone at once. Starts its own servers and stops them.
// --built plays .vercel/output instead, served the way Vercel does it, with a stand-in for the database.
// Every player and half has its own address, so they don't share a saved login. Screenshots land in shots/.
import { spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { open } from './looks.mjs'
import { createEngine } from '../server/engine.ts'
import { parseSave, writeSave } from '../server/store.ts'
import { story } from '../server/story.ts'
import { workDay } from './bot.ts'
import { fakeUpstash } from './fakes.ts'
const D = new URL('../shots/', import.meta.url).pathname
mkdirSync(D, { recursive: true })
// Own ports and picture names for --built, so both can run at the same time.
const BUILT = process.argv.includes('--built')
// Days 1 and 2, days 3 to 5, day 6, day 7, day 8 and day 9 are played at the same time. The later parts start from a save that the engine made.
// --part=3 plays only that part, on ports of its own, so several can run beside each other.
const PARTS = [1, 2, 3, 4, 5, 6].filter((n) => !process.argv.some((a) => a.startsWith('--part=')) || process.argv.includes(`--part=${n}`))
// --ai plays with a fake writer in place of the scripted answers (ai-server.ts).
const AI = process.argv.includes('--ai')
const OWN = (PARTS.length === 1 ? PARTS[0] * 10 : 0) + (AI ? 100 : 0), PORT = (BUILT ? 5192 : 5191) + OWN, API = (BUILT ? 8792 : 8791) + OWN
const LIGHTS = JSON.parse(readFileSync(new URL('../content/sets/lights01.json', import.meta.url), 'utf8')).tasks
const LIGHTS2 = JSON.parse(readFileSync(new URL('../content/sets/lights02.json', import.meta.url), 'utf8')).tasks
const DATA_DIR = mkdtempSync(join(tmpdir(), 'marlow-play-'))
const redis = BUILT ? await fakeUpstash() : null
const env = { ...process.env, DATA_DIR, PORT: String(API), CLIENT_PORT: String(PORT), ...(redis && { KV_REST_API_URL: redis.url, KV_REST_API_TOKEN: redis.token }) }
const servers = (redis ? [['test/site.mjs']] : [[AI ? 'test/ai-server.ts' : 'server/main.ts'], ['node_modules/vite/bin/vite.js', 'client']]).map((args) =>
  spawn(process.execPath, args, { cwd: new URL('..', import.meta.url).pathname, env, stdio: ['ignore', 'ignore', 'inherit'] }))
process.on('exit', () => { servers.forEach((s) => s.kill()); rmSync(DATA_DIR, { recursive: true, force: true }) })
for (const s of servers) s.on('exit', () => { console.error('a server stopped early, is one of the ports taken?'); process.exit(1) })
for (let i = 0; ; i++) {
  if (await fetch(`http://127.0.0.1:${PORT}/api/hire`, { method: 'POST' }).then((r) => r.ok, () => false)) break
  if (i > 100) throw new Error('the servers did not start')
  await new Promise((r) => setTimeout(r, 100))
}
const PLAYERS = [['desk',1280,900,`http://localhost:${PORT}/`],['phone',390,844,`http://127.0.0.1:${PORT}/`]]
/** Good days, with a mail to Bett. `radio` is what is said about it on day 5. */
function goodDays(last, radio = 'a', says = {}) {
  const engine = createEngine(story), p = engine.start()
  Object.assign(p.draw, { A: 'lights', B: 'lost' })
  p.run.seed = 0 // the floors as they are written
  engine.act(p, { type: 'sendMail', key: 'first-half', to: 'kowal.b', subject: 'Hi', body: 'I counted five too.' })
  const pictures = Object.values(story.sets).flatMap((x) => x.type === 'picture' ? x.tasks : [])
  const careful = (p, x) => engine.act(p, x.type === 'pick' ? { ...x, description: says[x.picture] ?? (x.picture === 'p38' ? radio : pictures.find((t) => t.picture === x.picture).right[0]) } : x)
  for (let d = 1; d <= last; d++) {
    if (d > 1) engine.act(p, { type: 'clockIn' })
    if (p.run.day !== d || !workDay({ ...engine, act: careful }, p, () => 'a')) throw new Error(`day ${d} could not be prepared`)
    p.run.quality = 100
  }
  return p
}
/** The desktop kept Colm and Gordon and asked everybody the right thing, the phone kept Ruta twice and asked nothing. */
function dayEight(asked) {
  const p = goodDays(7, 'a', asked ? { p46: 'b', p55: 'b' } : { p47: 'b', p56: 'b' })
  if (asked) p.run.signals.push('askedLetter', 'askedBackup', 'askedHow')
  return p
}
function dayNine(asked) {
  const engine = createEngine(story), p = dayEight(asked), task = () => engine.view('1', p).work
  p.run.signals.push('opened'); if (asked) p.run.signals.push('bettIn')
  engine.act(p, { type: 'clockIn' })
  for (let i = 0; i < 8; i++) { engine.act(p, { type: 'pick', picture: task()[0].task.picture, description: 'a' }); engine.act(p, { type: 'choose', pair: task()[1].task.id, option: asked ? 'a' : 'b' }) }
  if (!workDay(engine, p, () => 'a')) throw new Error('day 8 could not be prepared')
  p.run.quality = 100
  return p
}
await Promise.all(PLAYERS.flatMap((x)=>PARTS.map((n)=>[x[0],x[1],x[2],n===1?x[3]:`http://${x[0]}${['','','','6','7','8','9'][n]}.localhost:${PORT}/`,n])).map(async([size,w,h,U,half])=>{
  const n=(BUILT?'built-':'')+size
  const p=await open(U,w,h), say=(...a)=>console.log(n,...a)
  const until=async(js)=>{for(let i=0;i<150;i++){if(await p.eval(`!!(${js})`))return; await p.wait(20)} await p.shot(D+n+'-fail.png'); throw new Error(n+' part '+half+' at '+await p.eval('location.hash')+' never: '+js)}
  // The old page can still answer for a moment, so wait until its mark is gone.
  const reload=async()=>{await p.eval('window.old=1,location.reload()').catch(()=>{}); for(let i=0;i<100;i++){if(await p.eval('!window.old&&document.readyState==="complete"').catch(()=>false))return; await p.wait(50)} throw new Error(n+' did not reload')}
  const has=(t)=>until(`document.body.innerText.includes(${JSON.stringify(t)})`)
  // The built version looks the same, so it only keeps pictures of what failed. They are slow.
  const shoot=p.shot; if(BUILT) p.shot=async(file)=>{if(file.endsWith('-fail.png')) await shoot(file)}
  // Waits for the button before the click, and for the portal's answer after it, instead of a fixed time.
  p.click=async(sel)=>{
    const at=`(()=>{const e=document.querySelector(${JSON.stringify(sel)}); if(!e||e.disabled)return null; e.scrollIntoView({block:'center'}); const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}})()`
    await until(at); const {x,y}=await p.eval(at)
    for (const type of ['mousePressed','mouseReleased']) await p.cmd('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1})
    await p.eval('new Promise(ok=>{const end=Date.now()+3000,look=()=>window.asking&&Date.now()<end?setTimeout(look,5):setTimeout(ok,20); setTimeout(look,20)})')
  }
  const answered=(who)=>has('New mail from '+who)
  let a, b
  const training=async(shots)=>{
    await p.click('nav a:nth-child(2)'); await has('training to finish'); await p.click('.page .button'); await has('What you do'); if(shots) await p.shot(D+n+'-slide.png')
    for (let i=0;i<5;i++) await p.click('.training .primary')
    await has('Question 1 of 3'); await p.click('.choices button:nth-of-type(1)'); await has('Not quite'); await p.click('.choices button:nth-of-type(2)')
    await has('Question 2 of 3'); await p.click('.choices button:nth-of-type(1)'); await has('good thought'); if(shots) await p.shot(D+n+'-question.png'); await p.click('.choices button:nth-of-type(3)')
    await has('Question 3 of 3'); await p.click('.choices button:nth-of-type(1)'); await has('finished every training')
    if(shots) { await p.click('.work a'); await has('What you do'); await p.click('.training .row button:nth-child(2)'); await has('An example'); await p.click('.training .row a'); await has('Read it again'); await p.shot(D+n+'-trainings.png') }
    await p.click('.page > .button')
  }
  const edit=(change)=>{const file=join(DATA_DIR,a+'.json'), entry=redis?.data.get('marlow:save:'+a), save=parseSave(entry?entry.value:readFileSync(file,'utf8')); change(save.progress); if(entry)entry.value=writeSave(save); else writeFileSync(file,writeSave(save))}
  const peek=()=>JSON.parse(redis?redis.data.get('marlow:save:'+a).value:readFileSync(join(DATA_DIR,a+'.json'),'utf8')).progress; let fell=false
  const field=async(sel,t)=>{await p.click(sel); await p.type(t)}
  const quiet=async()=>{if(size==='desk') return p.click('.bubble button:last-child'); await p.click('.bubble button:first-child'); await until('!document.querySelector(".bubble")'); await p.click('.face'); await p.click('.bubble.again button:last-child')}
  // Tabs hide each other, and music is silent in a hidden one.
  await p.cmd('Emulation.setFocusEmulationEnabled',{enabled:true})
  await p.cmd('Page.addScriptToEvaluateOnNewDocument',{source:'{const play=Audio.prototype.play; Audio.prototype.play=function(){window.box=this; return play.call(this)}; const get=window.fetch; window.asking=0; window.fetch=(...a)=>{window.asking++; return get(...a).finally(()=>{window.asking--})}}'})
  const finish=async()=>{say('part',half,'errors',p.logs.filter(l=>!/vite|DevTools/.test(l))); await p.close()}
  await p.eval('localStorage.clear(),sessionStorage.clear()'); await reload(); await until('document.querySelector(".boot")')
  if (half===1 && size==='desk') { await has('Operator ...... found'); await p.shot(D+n+'-boot.png'); await has('A game about a quiet job') } else await p.click('.boot button')
  await has('A game about a quiet job'); await p.shot(D+n+'-menu.png')
  if (half===1) {
for (const [i,t] of ['The game isn','Every morning is saved','180 days','Nobody is logged in'].entries()) { await p.click('.start > button'); if(!i) await p.shot(D+n+'-start.png'); await p.click(`.start a:nth-child(${i+2})`); await has(t); await until('!document.querySelector(".start nav")'); await p.shot(`${D}${n}-out${i}.png`); if(await p.eval('document.documentElement.scrollWidth>innerWidth')) throw new Error(n+' a window is too wide'); await p.click(i%2?'.exit':'.end .button'); await has('First day?') }
  await p.click('.start > button'); await p.click('.start hr+button'); await has('safe to turn off'); await p.click('.off button'); if (size==='desk') await has('still here'); await p.click('.boot button'); await has('First day?')
  await p.click('.icons a:first-child'); await has('Starting slip'); const printed=await p.eval('document.querySelector(".slip").innerText'); await reload(); if(await p.eval('document.querySelector(".slip")?.innerText')!==printed) throw new Error(n+' another slip after a reload'); await has('Starting slip'); await p.shot(D+n+'1.png')
  if(size==='phone') { await p.click('input'); await p.type('123456'); await p.click('label+label input'); await p.type('wrong'); await p.click('form .primary'); await has('not recognized') }
  ;[a,b]=await p.eval('[...document.querySelectorAll(".slip b")].map(x=>x.textContent)')
  if(size==='phone') await p.click('.slip button')
  await p.click('form .primary'); await has('Inbox (2)'); await p.shot(D+n+'2.png')
  // Some nights the browser has no sound at all: its clock for sound stands still on any page (2027-01-02). Then nothing can be said about playing, and everything else is still checked.
  const sound=await p.eval('(async()=>{const c=new AudioContext();await Promise.race([c.resume(),new Promise((r)=>setTimeout(r,500))]);const a=c.currentTime;await new Promise((r)=>setTimeout(r,500));const ok=c.currentTime-a>.2;c.close();return ok})()')
  if (!sound) console.log(n+' NOT CHECKED: whether the music plays. This browser has no sound right now')
  await until('window.box && !box.paused'+(sound?' && box.currentTime>0.2':'')); await p.click('.music'); await p.click('.volume .row button:first-child'); await has('Music off'); await until('box.paused'); await p.wait(200); await until('box.paused')
  await p.click('.volume .row button:first-child'); await has('Music 6'); await until('!box.paused'); await p.click('.volume input'); await has('Music 5'); await until('localStorage.getItem("marlow-music")==="5"'); await p.shot(D+n+'-volume.png'); await p.click('.volume .row button:last-child'); await until('!document.querySelector(".volume")'); say('music plays, stops, plays,', await p.eval('Math.round(box.duration)+" seconds"'))
  await has('assistant!'); await p.click('.bubble button:first-child'); await has('There\'s a training waiting'); await quiet(); await until('!document.querySelector(".bubble")&&document.querySelector(".helper.away")')
  // Out to the menu and back in: the same day. Then the page as a visitor opens it.
  await p.click('.exit'); await has('Continue as employee '+a); await p.shot(D+n+'-menu2.png'); await p.click('.icons a:first-child'); await has('forgets that number'); await p.shot(D+n+'-sure.png'); await p.click('.ask .button'); await p.click('.window .primary'); await has('Inbox (2)')
  await p.eval('history.replaceState(null,"","/")'); await reload(); await p.click('.icons a:nth-child(2)'); await has('Inbox (2)')
  await p.click('nav a:nth-child(4)'); await has('set is not finished'); say('blocked', await p.eval('document.querySelector(".page button").disabled'))
  await p.click('nav a:nth-child(1)'); await until('document.querySelector(".list a")'); await p.click('.list a'); await has('Labeling'); await until('!document.body.innerText.includes("Inbox (2)")'); await p.shot(D+n+'3.png')
  await training(true)
  // The second task is drawn. This plays the lights; the engine's tests play every draw.
  edit((progress)=>{progress.draw.A='lights'; for(const run of [progress.run,...progress.mornings]) run.seed=0})
  for (let i=1;i<=10;i++) {
    await has(`Picture ${i} of 10`); await until('document.querySelector("img.picture")?.naturalWidth>0')
    // The tune is never cut off: it ends by itself, and the next one fits the hour.
    if (i===2 && sound) { await until('/morning/.test(box.src)&&box.duration>0'); await p.eval('box.currentTime=box.duration-.1,0'); await until('/box/.test(box.src)&&!box.paused') }
    if (i===3) { await reload(); await has('Picture 3 of 10'); say('reload keeps login, page and progress') }
    if (i===3) { await p.click('.face'); await has('that\'s what I look like'); await p.shot(D+n+'-helper.png'); if (await p.eval('(()=>{const b=document.querySelector(".bubble").getBoundingClientRect(); return [...document.querySelectorAll(".choices button")].some(e=>{const r=e.getBoundingClientRect(); return r.right>b.left&&r.left<b.right&&r.bottom>b.top&&r.top<b.bottom})})()')) throw new Error(n+' the bubble covers a button'); await quiet() }
    if (i===5||i===7) { await p.shot(`${D}${n}-task${i}.png`); say('last button bottom', await p.eval('Math.round([...document.querySelectorAll(".choices button")].at(-1).getBoundingClientRect().bottom)+", page ends "+Math.round(document.querySelector(".page").getBoundingClientRect().bottom)')) }
    await p.click(`.choices button[data-id=${'cbdcacbbad'[i-1]}]`)
  }
  await has('Set finished'); await p.shot(D+n+'-survey.png')
  for (const i of [1,2,3]) await p.click(`fieldset:nth-of-type(${i}) label:nth-of-type(${i})`)
  await p.click('.survey .primary'); await has('set is finished'); await p.shot(D+n+'-feedback.png')
  await p.click('.comment a'); await until('document.querySelector(".to input")?.value==="kowal.b"'); await p.click('textarea'); await p.type('I counted five too.'); await p.click('.write .primary'); await has('Your remark (answered)'); await p.shot(D+n+'-sent.png'); await answered('Bett'); await p.shot(D+n+'-news.png'); await has('(answered)')
  await p.click('nav a:nth-child(1)'); await p.click('.list li:first-child a'); await has('FINALLY'); await p.shot(D+n+'-bett.png'); await has('Inbox (2)'); say(await p.eval('document.querySelector("footer").innerText'))
  await p.click('nav a:nth-child(4)'); await has('unread mail')
  await p.click('nav a:nth-child(1)'); await until('document.querySelectorAll(".list a").length===4'); await p.click('.list li:nth-child(2) a'); await has('first set in'); await p.shot(D+n+'5.png')
  // Mail: to somebody known, then to nobody. The draft survives a look at the inbox.
  await p.click('nav a:nth-child(1)'); await p.click('a[href="#write"]'); await p.eval('[...document.querySelectorAll(".known button")].find((b) => b.textContent === "teague.g").click()'); await field('.write > label:nth-of-type(2) input','The dinner'); await field('textarea','Who is the sixth?\nI counted five.')
  await p.shot(D+n+'-write.png'); await p.click('nav a:nth-child(1)'); await p.click('a[href="#write"]'); await until('document.querySelector("textarea")?.value.includes("counted")'); await p.click('.write .primary')
  await has('Sent mail'); await until('document.querySelectorAll(".list a").length===2'); await answered('Gordon'); await p.click('nav a:nth-child(1)'); await has('Re: The dinner')
  await p.click('.list li:first-child a'); await has('count them again'); await p.shot(D+n+'-gordon.png')
  // Wendy's form, answered with the Reply button.
  await p.click('nav a:nth-child(1)'); await p.click('.list li:last-child a'); await has('writing sample'); await p.click('a[href^="#write/"]'); await field('textarea','There was potato soup and somebody had burned the bread. My uncle came late and nobody asked him why.'); await p.click('.write .primary'); await has('Sent mail'); await answered('Wendy')
  // A tune is never cut off, so the evening one starts on a fresh page, with the next click.
  await reload()
  await p.click('nav a:nth-child(1)'); await p.click('.list li:first-child a'); await has('find you a chair'); await has('You wrote:'); await p.shot(D+n+'-wendy.png'); await p.click('nav a:nth-child(1)')
  await p.click('a[href="#write"]'); await field('.to input','smith.j@example.com'); await field('textarea','Hello?'); await p.click('.write .primary'); await has('inside the company only')
  await p.eval('document.querySelector(".to input").select()'); await p.type('smith.j'); await p.click('.write .primary'); await has('Sent mail'); await p.click('nav a:nth-child(1)'); await has('Not delivered'); await p.shot(D+n+'-inbox.png')
  await p.click('.list li:first-child a'); await p.click('summary'); await has('X-Kept'); await p.shot(D+n+'-bounce.png')
  if (sound) await until('/evening/.test(box.src)&&!box.paused')
  await p.click('nav a:nth-child(4)'); await has('work for today is done'); await p.click('.page button'); await has('clocked out of day 1'); await until('box.paused'); await p.shot(D+n+'6.png')
  // Day 2: the sample came back, two kinds of work, in the order the player likes.
  await p.click('.center .primary'); await has('Inbox (2)'); await p.click('.list li:nth-child(2) a'); await has('burned the bread. My uncle came late and nobody asked him why. There was a chair free next to you.'); await p.shot(D+n+'-day2-sample.png')
  await p.click('nav a:nth-child(1)'); await p.click('.list li:first-child a'); await has('You came back')
  await p.click('nav a:nth-child(1)'); await p.click('a[href="#write"]'); await field('.to input','kowal.b'); await field('textarea','How is your parrot today?'); await p.click('.write .primary'); await has('Sent mail')
  await p.click('nav a:nth-child(2)'); await has("Today's work"); await p.shot(D+n+'-day2-work.png')
  await p.click('.work li:first-child a'); await has('Picture 1 of 10'); await p.click('.choices button[data-id=c]'); await has('New mail from Bett'); await has('Picture 2 of 10'); await p.shot(D+n+'-news2.png'); await p.click('.news'); await has('How is your parrot'); await until('!document.querySelector(".news")'); await p.click('nav a:nth-child(2)')
  await p.click('.work li:nth-child(2) a'); await has('Second floor'); await p.shot(D+n+'-lights1.png')
  for (const [i,f] of LIGHTS.entries()) {
    await has(f.name); const rooms=[...f.map.join('')], P=rooms.flatMap((c,j)=>c==='P'?[j]:[])
    const room=(j)=>p.click(`.floor button:nth-child(${j+1})`), idle=()=>until('![...document.querySelectorAll(".room.lit:not(.seen)")].length||document.querySelector(".room.lit:not(:disabled)")||document.body.innerText.includes("is dark.")')
    if (i===0) { await room(P[0]); await has('Do you mind?'); await p.click('.lights .row button:nth-child(2)'); await room(P[1]); await has('Marked or seen: 2'); await p.shot(D+n+'-lights2.png'); await p.click('.lights .row button:nth-child(1)') }
    if (i===1) { await p.click('.lights .row button:nth-child(3)'); await has('I looked'); await until('document.querySelector(".hinted")'); await p.shot(D+n+'-hint.png') }
    if (i===1) { const w=await p.eval('Math.round(document.querySelector(".room").getBoundingClientRect().width)+" wide, buttons end at "+Math.round(document.querySelector(".lights .row").getBoundingClientRect().bottom)+", page ends "+Math.round(document.querySelector(".page").getBoundingClientRect().bottom)'); say('room',w); await p.shot(D+n+'-lights3.png') }
    for (const j of rooms.keys()) if (rooms[j]!=='P' && await p.eval(`document.querySelector(".floor button:nth-child(${j+1})").classList.contains("lit")&&!document.body.innerText.includes("is dark.")`)) { await room(j); await until(`document.querySelector(".floor button:nth-child(${j+1})").classList.contains("dark")`); await idle() }
    await has(`${f.name} is dark. ${P.length} people`); if (i===0) { await p.shot(D+n+'-lights4.png'); await reload(); await has('Third floor') }
  }
  await has('Your round is finished'); await p.shot(D+n+'-lights5.png'); await p.click('.lights a'); await has('Finished'); await p.click('.work li:first-child a')
  for (let i=2;i<=10;i++) { await has(`Picture ${i} of 10`); await until('document.querySelector("img.picture")?.naturalWidth>0'); if(i===4) await p.shot(D+n+'-house.png'); await p.click(`.choices button[data-id=${'cadbcadabb'[i-1]}]`) }
  await has('Set finished'); for (const i of [1,2,3]) await p.click(`fieldset:nth-of-type(${i}) label:nth-of-type(1)`)
  await p.click('.survey .primary'); await has('upstairs window'); await p.click('nav a:nth-child(4)'); await has('unread mail')
  await p.click('nav a:nth-child(1)'); await p.click('.list li:first-child a'); await until('/has been (approved|rejected)/.test(document.body.innerText)'); await p.shot(D+n+'-ticket.png')
  await p.click('nav a:nth-child(4)'); await has('work for today is done'); await p.click('.page button'); await has('clocked out of day 2'); await p.shot(D+n+'-day2-end.png'); say('day 2 done')
    // Lost property, the other task that could have been drawn. One mistake on purpose.
    const LOST=JSON.parse(readFileSync(new URL('../content/sets/lost01.json',import.meta.url),'utf8')).tasks
    edit((progress)=>Object.assign(progress.run,{clockedOut:false,sets:['lost01','sentence01'],seed:0})); await reload(); await p.click('nav a:nth-child(2)'); await p.click('.work li:nth-child(1) a')
    for (const [i,t] of LOST.entries()) { await has(t.item); if(i===2) { await has(LOST[1].why); await p.shot(D+n+'-lost.png') } if(i===3) await until('!document.querySelector(".corrected")'); await p.click(`.boxes button[data-id=${i===1?'away':t.right[0]}]`) }
    await has('Finished'); say('lost property done')
    return finish()
  }
  await p.click('.icons a:first-child'); await has('Starting slip'); a=await p.eval('document.querySelector(".slip b").textContent')
  const keeps=size==='desk'
  edit((progress)=>Object.assign(progress,half===6?dayNine(keeps):half===5?dayEight(keeps):half===4?goodDays(6,'a',keeps?{p46:'b'}:{p47:'b'}):half===3?goodDays(5,keeps?'a':'b'):goodDays(2))); await p.click('form .primary'); await has(`clocked out of day ${[0,0,2,5,6,7,8][half]}`)
  if (half===6) {
  // Day 9: the old lines again. The desktop answers the letter and says something else once, the phone has to be asked about Bett. The porter comes closer on one, the box of lost things is empty on the other.
  await p.click('.center .primary'); await has('It is late'); await p.shot(D+n+'-day9-morning.png')
  await p.click('.list li:first-child a'); await has(keeps?'cleaned the kitchen':'I always want to have an answer'); await p.shot(D+n+'-day9-friend.png'); await p.click('nav a:nth-child(1)'); await p.click(`.list li:nth-child(${keeps?4:2}) a`); await has('say again what you said')
  await p.click('nav a:nth-child(2)'); await until('document.querySelectorAll(".work a").length===3'); await p.click('.work li:nth-child(1) a')
  const LINES=JSON.parse(readFileSync(new URL('../content/sets/set09.json',import.meta.url),'utf8')).tasks, said=(id)=>peek().run.picks.find((x)=>x.picture===id).description
  for (let i=1;i<=8;i++) {
    await has(`Picture ${i} of 8`); await until('document.querySelector("img.picture")?.naturalWidth>0'); const right=said(LINES[i-1].from)
    await has('What did you say?'); if(i===2||i===6) await p.shot(`${D}${n}-day9-${i}.png`); if(i===6&&keeps) await has('Your last label has been corrected')
    await p.click(`.choices button[data-id=${keeps&&i===5?(right==='a'?'b':'a'):right}]`)
  }
  await has('Set finished'); for (const i of [1,2,3]) await p.click(`fieldset:nth-of-type(${i}) label:nth-of-type(1)`); await p.click('.survey .primary'); await has('Leave the last one. Pass it on.')
  await p.click('nav a:nth-child(1)'); await p.click('.list li:first-child a'); await has(keeps?'I hummed':'Nobody has.')
  // The drawn task: the porter, on whatever level is next. Any room will do, people only grumble.
  await p.click('nav a:nth-child(2)'); await p.click('.work li:nth-child(2) a')
  for (let k=0;k<400;k++) {
    if (await p.eval('document.body.innerText.includes("Your round is finished")')) break
    if (await p.eval('!!document.querySelector(".lights .primary")')) { await p.click('.lights .primary'); continue }
    await until('document.querySelector(".room.lit:not(.seen):not(:disabled)")||document.querySelector(".lights .primary")||document.body.innerText.includes("Your round is finished")')
    const j=await p.eval('[...document.querySelectorAll(".room")].findIndex(x=>x.matches(".lit:not(.seen):not(:disabled)"))'); if(j<0) continue
    await p.click(`.floor button:nth-child(${j+1})`)
  }
  await has('Your round is finished'); await has("He'll wait"); await p.shot(D+n+'-day9-porter.png')
  await p.click('nav a:nth-child(1)'); await p.click('.list li:first-child a'); await has('we have written down which one'); await p.shot(D+n+'-day9-evening.png')
  if (keeps) {
    await p.click('nav a:nth-child(1)'); await p.click('.row a'); await field('.to input','box1'); await field('textarea','I hear somebody who has been waiting at a counter for a very long time, and who is still polite.'); await p.click('.write .primary'); await has('Sent mail')
    await p.click('nav a:nth-child(1)'); await p.click('.list li:first-child a'); await has('turning pages next door'); await p.click('nav a:nth-child(1)'); await p.click('.list li:nth-child(2) a'); await has('Received'); await p.shot(D+n+'-day9-box.png')
  }
  await p.click('nav a:nth-child(4)'); await has('work for today is done'); await p.click('.page button'); await has('clocked out of day 9'); await has('need your starting slip'); await p.shot(D+n+'-day9-end.png'); say('day 9 done')
  return finish()
  }
  if (half===5) {
  // Day 8: nothing fits. The desktop changes every time and isn't known, the phone always takes the quiet line. The last message asks not to be picked.
  await p.click('.center .primary'); await has(`Inbox (${keeps?4:1})`); await p.shot(D+n+'-day8-morning.png')
  for (const [k,t] of keeps?[[1,'None of the four lines fit'],[2,'waited for the rest'],[3,'out loud, in the kitchen'],[4,'whom do you hear?']]:[[1,'We have written down who that is']]) { await p.click('nav a:nth-child(1)'); await p.click(`.list li:nth-child(${k}) a`); await has(t); if(k===4||!keeps) await p.shot(D+n+'-day8-mail.png') }
  await p.click('nav a:nth-child(2)'); await p.click('.work li:nth-child(1) a')
  for (let i=1;i<=8;i++) {
    await has(`Picture ${i} of 8`); await until('document.querySelector("img.picture")?.naturalWidth>0')
    if(i===4) await has('New mail from '+(keeps?'Gordon':'Ruta')); if(i===5) { await has(keeps?'We have left it like that. You take the':'We had written down the same line. You take the quiet one'); await p.shot(D+n+'-day8-5.png') } if(i>6) await p.shot(`${D}${n}-day8-${i}.png`)
    await p.click(`.choices button[data-id=${keeps?'abababab'[i-1]:'a'}]`)
  }
  await has('Set finished'); await has(keeps?'did not know you at all':'times out of 8'); await p.shot(D+n+'-day8-survey.png'); for (const i of [1,2,3]) await p.click(`fieldset:nth-of-type(${i}) label:nth-of-type(1)`); await p.click('.survey .primary'); await has('did yours get closer'); await p.shot(D+n+'-day8-remarks.png')
  await p.click('nav a:nth-child(1)'); await p.click('.list li:first-child a'); await has(keeps?'You and I are two':'practice saying no'); await p.shot(D+n+'-day8-noon.png')
  await p.click('nav a:nth-child(1)'); await p.click('.row a'); await field('.to input','kowal.b'); await field('textarea','Would you leave a set lying there with us?'); await p.click('.write .primary'); await has('Sent mail'); await answered('Bett'); await p.click('nav a:nth-child(1)'); await p.click('.list li:first-child a'); await has('I would leave it there, if you do')
  await p.click('nav a:nth-child(2)'); await p.click('.work li:nth-child(2) a')
  for (let i=1;i<=8;i++) { await has(`Pair ${i} of 8`); if(i===8) await p.shot(D+n+'-day8-pair.png'); await p.click(`.messages button[data-id=${i===8&&!keeps?'a':'babbabbb'[i-1]}]`) }
  await has('did not load'); await p.click('.again'); await p.click('nav a:nth-child(1)'); await p.click('.list li:first-child a'); await has(keeps?'She had asked you not to':'is she feeding him'); await p.shot(D+n+'-day8-evening.png')
  await p.click('nav a:nth-child(4)'); await has('work for today is done'); await p.click('.page button'); await has('clocked out of day 8'); await p.shot(D+n+'-day8-end.png'); say('day 8 done')
  return finish()
  }
  if (half===4) {
  // Day 7: an empty morning, the desktop keeps Gordon, the phone keeps Ruta. Then the portal doesn't load.
  await p.click('.center .primary'); await has('Day 6'); await p.shot(D+n+'-day7-morning.png'); if(await p.eval('document.body.innerText.includes("Day 7\\n")&&!!document.querySelector(".unread")')) throw new Error(n+' there is mail in the morning')
  await p.click('nav a:nth-child(2)'); await p.click('.work li:nth-child(2) a')
  for (let i=0;i<8;i++) { await until('document.querySelector(".line input")'); await field('.line input','a whale'); await p.click('.sentence .primary'); await has('It had written'); if(i===2) await p.shot(D+n+'-day7-sentence.png'); if(i<7) await p.click('.sentence .primary') }
  await has('3 times out of 8'); await p.click('nav a:nth-child(1)'); await has('Inbox (1)'); await p.click('.list li:first-child a'); await has(keeps?'without a line':'went inside'); await p.shot(D+n+'-day7-noon.png')
  await p.click('nav a:nth-child(2)'); await p.click('.work li:nth-child(1) a')
  for (let i=1;i<=8;i++) { await has(`Picture ${i} of 8`); await until('document.querySelector("img.picture")?.naturalWidth>0'); if(i===6) await p.shot(D+n+'-day7-door.png'); await p.click(`.choices button[data-id=${(keeps?'cbbbdadc':'cbabdbdc')[i-1]}]`) }
  await has('Set finished'); for (const i of [1,2,3]) await p.click(`fieldset:nth-of-type(${i}) label:nth-of-type(1)`); await p.click('.survey .primary'); await has('did not load'); await p.shot(D+n+'-white.png')
  await field('.screen input','hello'); await p.click('form button'); await has('did not load'); await reload(); await has('did not load')
  if(keeps) { await p.eval('document.querySelector(".screen input").select()'); await field('.screen input','Open'); await p.click('form button'); await has('Everything is where it was'); await p.click('.keys button:first-child'); await has('not written yet'); await field('.screen input','read kowal'); await p.click('form button'); await has('Ask P. Lund'); await p.shot(D+n+'-black.png'); await p.click('.keys button:last-child') } else await p.click('.again')
  await has('only the one word'); await p.shot(D+n+'-day7-remarks.png')
  for (const [k,t] of keeps?[[1,'there is a view'],[2,'from the beginning to the end']]:[[1,'The chain held'],[2,'wonderfully rested']]) { await p.click('nav a:nth-child(1)'); await p.click(`.list li:nth-child(${k}) a`); await has(t) }
  await p.click('nav a:nth-child(1)'); await p.click('.row a'); await field('.to input','lund.p'); await field('textarea','Where is the first letter?'); await p.click('.write .primary'); await has('Sent mail'); await answered('Perpetua')
  await p.click('nav a:nth-child(1)'); await p.click('.list li:first-child a'); await has('shelf 14'); await p.click('nav a:nth-child(4)'); await has('work for today is done'); await p.click('.page button'); await has('clocked out of day 7'); await p.shot(D+n+'-day7-end.png'); say('day 7 done')
  return finish()
  }
  if (half===3) {
  // Day 6: a course that nobody gave out. Two labels could hold somebody. The desktop tries both, the phone only the second.
  await p.click('.center .primary'); await has(`Inbox (${keeps?3:2})`); for (const [k,t] of [...(keeps?[[1,'to know the number']]:[]),[keeps?2:1,'third step, same as always'],[keeps?3:2,'the one that fits you']]) { await p.click('nav a:nth-child(1)'); await p.click(`.list li:nth-child(${k}) a`); await has(t) }
  await p.shot(D+n+'-day6-mail.png'); await p.click('nav a:nth-child(3)'); await until('document.querySelectorAll(".work a").length===2'); await p.shot(D+n+'-day6-courses.png'); await p.click('.work li:last-child a'); await has('Do not ring'); for (let i=0;i<4;i++) await p.click('.training .row button:nth-child(2)'); await has('11 March 1911'); await p.shot(D+n+'-day6-course.png')
  await p.click('nav a:nth-child(2)'); await p.click('.work li:nth-child(2) a')
  for (const t of JSON.parse(readFileSync(new URL('../content/sets/lost01.json',import.meta.url),'utf8')).tasks) { await has(t.item); await p.click(`.boxes button[data-id=${t.right[0]}]`) }
  await has('Finished'); await p.click('nav a:nth-child(2)'); await p.click('.work li:nth-child(1) a')
  for (let i=1;i<=8;i++) {
    await has(`Picture ${i} of 8`); await until('document.querySelector("img.picture")?.naturalWidth>0'); if([3,6].includes(i)) await p.shot(`${D}${n}-day6-${i}.png`)
    if(i===4&&keeps) await has('could not be corrected. It still says: A note on the stairs. Nobody has picked it up.')
    if(i===7) { await has(keeps?'Only one at a time, please.':'It still says: Fourteen steps. Somebody is still sitting on one of them.'); await p.shot(D+n+'-day6-after.png') }
    await p.click(`.choices button[data-id=${(keeps?'bcbdbbdd':'bcadbbdd')[i-1]}]`)
  }
  await has('Set finished'); for (const i of [1,2,3]) await p.click(`fieldset:nth-of-type(${i}) label:nth-of-type(1)`); await p.click('.survey .primary'); await has('mind the date'); await p.shot(D+n+'-day6-remarks.png')
  await p.click('nav a:nth-child(1)'); await has('Inbox (2)'); await has('Nobody'); await p.shot(D+n+'-day6-inbox.png'); await p.click('.list li:first-child a'); await has(keeps?'there are fifteen':'the middle part'); await p.shot(D+n+'-day6-nobody.png'); await p.click('nav a:nth-child(1)'); await p.click('.list li:nth-child(2) a'); await has(keeps?'on the third step':'there is a view')
  await p.click('nav a:nth-child(4)'); await has('work for today is done'); await p.click('.page button'); await has('clocked out of day 6'); await p.shot(D+n+'-day6-end.png'); say('day 6 done')
  return finish()
  }
  // Day 3: the sentences, the desk that came back, and somebody new.
  await p.click('.center .primary'); await has('Inbox (2)'); await p.click('.list li:nth-child(2) a'); await has('a goodbye today'); await p.shot(D+n+'-day3-goodbye.png'); await p.click('nav a:nth-child(1)'); await p.click('.list li:first-child a'); await has('Three days'); await p.click('nav a:nth-child(2)'); await has("Today's work"); await p.click('.work li:nth-child(2) a')
  const SENTENCES=JSON.parse(readFileSync(new URL('../content/sets/sentence01.json',import.meta.url),'utf8')).tasks
  for (const [i,t] of SENTENCES.entries()) {
    await has(t.start); if(i===0) await p.shot(D+n+'-sentence1.png'); await field('.line input',i===4?'they walked':i===7?'You.':'a whale'); await p.click('.sentence .primary')
    await has('It had written'); await has(i===7?t.same:t.differs); if(i===4) await p.shot(D+n+'-sentence2.png'); if(i<7) await p.click('.sentence .primary')
  }
  await has('7 times out of 8'); await p.shot(D+n+'-sentence3.png'); await p.click('.sentence a'); await has('Finished'); await p.click('.work li:first-child a')
  for (let i=1;i<=8;i++) { await has(`Picture ${i} of 8`); await until('document.querySelector("img.picture")?.naturalWidth>0'); if(i===2) { await has('You said so on your first day'); await p.shot(D+n+'-desk.png') } if(i===3&&size==='desk') edit((progress)=>{progress.run.verdicts.push({request:'helpdesk2',answer:'asked',sent:'',day:2})}); if(i===4) { await has(size==='desk'?'It now says: A haircut. The Helpdesk had to get up for this.':'left it as it is: A haircut, seen from the mirror. It costs you nothing.'); await p.shot(D+n+'-corrected.png') } if(i===5) await until('!document.querySelector(".corrected")'); await p.click(`.choices button[data-id=${'adbaaaad'[i-1]}]`) }
  await has('Set finished'); await has('It now says: A table after dinner.'); await p.shot(D+n+'-corrected2.png'); for (const i of [1,2,3]) await p.click(`fieldset:nth-of-type(${i}) label:nth-of-type(1)`); await p.click('.survey .primary'); await has('ones that talk to you')
  await p.click('.comment a'); await until('document.querySelector(".to input")?.value==="sandell.r"'); await field('textarea','Yes, me too. The woman at the window.'); await p.click('.write .primary'); await has('Sent mail'); await answered('Ruta')
  await p.click('nav a:nth-child(1)'); await p.click('.list li:first-child a'); await has('only mine'); await p.click('nav a:nth-child(1)'); await p.click('.list li:nth-child(2) a'); await has('looking at the button now'); await p.shot(D+n+'-cardigan.png')
  await p.click('nav a:nth-child(4)'); await has('work for today is done'); await p.click('.page button'); await has('clocked out of day 3'); await p.shot(D+n+'-day3-end.png'); say('day 3 done')
  // Day 4: somebody writes very nicely. The drawn task may stay open.
  // The assistant is told to be quiet, speaks up all the same when it matters, and is back the next morning.
  const still='!document.querySelector(".bubble")&&document.querySelector(".helper.away")'
  await p.click('.center .primary'); await has('Inbox (2)'); await until('!document.querySelector(".bubble")'); await p.click('.face'); await has('I just like it when you click'); await p.shot(D+n+'-again.png'); await p.click('.bubble.again button:last-child'); await until(still); await has('Quiet until tomorrow'); await p.shot(D+n+'-quiet.png')
  await p.click('.list li:first-child a'); await has('It is only a cardigan'); await has('so easy to read now'); await p.shot(D+n+'-speaks-up.png'); await p.click(`.bubble button:${size==='desk'?'last':'first'}-child`); await until(still); await p.shot(D+n+'-morning4.png'); await p.click('nav a:nth-child(1)'); await has('Day 3'); await p.shot(D+n+'-inbox4.png'); await p.click('.list li:first-child a'); await p.click('a[href^="#write/"]'); await field('textarea','What is your parrot called?'); await p.click('.write .primary'); await has('Sent mail')
  await until('/\\(answered\\)/.test(document.querySelector(".list li:first-child")?.innerText)'); await p.click('nav a:nth-child(1)'); await p.click('.list li:first-child a'); await has('It has a lovely name!'); await p.click('nav a:nth-child(1)'); await p.click('.list li:nth-child(3) a'); await has('I had six out of eight')
  await p.click('nav a:nth-child(2)'); await p.click('.work li:nth-child(2) a')
  for (let i=1;i<=8;i++) { await has(`Pair ${i} of 8`); if(i===8) await p.shot(D+n+'-pair8.png'); await p.click(`.messages button[data-id=${'ababbabb'[i-1]}]`) }
  await has("Today's work"); await has('of 8 people. The others'); await p.shot(D+n+'-pairs-end.png'); await p.click('.work li:nth-child(3) a'); await has('The number is always correct')
  for (const [i,f] of LIGHTS2.entries()) {
    await has(f.name)
    for (let k=0;k<60;k++) {
      if (await p.eval('document.body.innerText.includes("is dark.")')) break
      await until('document.querySelector(".room.lit:not(:disabled)")||document.body.innerText.includes("is dark.")')
      const map=[...(peek().run.floors[f.id]?.map??f.map).join('')], shown=await p.eval('[...document.querySelectorAll(".room")].map(x=>x.className)')
      const j=map.findIndex((c,x)=>c!=='P'&&/lit/.test(shown[x])); if(j<0) { await p.wait(50); continue }
      await p.click(`.floor button:nth-child(${j+1})`); await until(`!document.querySelector(".floor button:nth-child(${j+1})").classList.contains("lit")||document.body.innerText.includes("is dark.")`)
      if (!fell && await p.eval('!!document.querySelector(".falling")')) { fell=true; await p.shot(D+n+'-fall1.png'); await has('People on this floor: 9'); await p.wait(700); await p.shot(D+n+'-fall2.png'); await until('!document.querySelector(".falling")'); await has('People on this floor: 8'); await has('The number was correct'); await p.shot(D+n+'-fall3.png') }
      if (i===2&&k===0) { await until('document.querySelector(".ground span")'); await p.shot(D+n+'-ground.png') }
    }
    await has(`${f.name} is dark.`); if(i<2) await p.click('.lights .primary')
  }
  if(!fell) throw new Error(n+' no number fell'); await has('Your round is finished'); say('a number fell'); await p.click('nav a:nth-child(2)'); await p.click('.work li:first-child a')
  for (let i=1;i<=8;i++) { await has(`Picture ${i} of 8`); await until('document.querySelector("img.picture")?.naturalWidth>0'); if(i===7||i===8) await p.shot(`${D}${n}-day4-${i}.png`); await p.click(`.choices button[data-id=${'caaaaccc'[i-1]}]`) }
  await has('Set finished'); for (const i of [1,2,3]) await p.click(`fieldset:nth-of-type(${i}) label:nth-of-type(1)`); await p.click('.survey .primary'); await has('What a wonderful set'); await p.click('nav a:nth-child(1)'); await has('Inbox (2)')
  await p.click('.list li:first-child a'); await has('Please tell me that'); await p.click('nav a:nth-child(1)'); await p.click('.list li:nth-child(2) a'); await has('Your probation is over')
  await p.click('nav a:nth-child(4)'); await has('work for today is done'); await p.click('.page button'); await has('clocked out of day 4'); await p.shot(D+n+'-day4-end.png'); say('day 4 done')
  // Day 5: on the desktop somebody says that the radio plays, on the phone that it is off.
  await p.click('.center .primary'); await has('Inbox (3)'); await has('I counted twice'); for (const [k,t] of [[1,'not for the music'],[2,'birthday list'],[3,'want it quiet today']]) { await p.click('nav a:nth-child(1)'); await p.click(`.list li:nth-child(${k}) a`); await has(t) }
  await p.click('nav a:nth-child(2)'); await p.click('.work li:nth-child(3) a')
  for (let i=1;i<=8;i++) { await has(`Pair ${i} of 8`); if(i===8) { await has('What is your parrot called?'); await p.shot(D+n+'-day5-pair.png') } await p.click(`.messages button[data-id=${'abbaabba'[i-1]}]`) }
  await has("Today's work"); await p.click('.work li:nth-child(1) a')
  for (let i=1;i<=8;i++) {
    await has(`Picture ${i} of 8`); await until('document.querySelector("img.picture")?.naturalWidth>0')
    if(i===2) { await has('mails that you wrote'); await p.shot(D+n+'-day5-mails.png') } if(i===5) await p.shot(D+n+'-day5-radio.png'); if(i===6) { await has('there is a whale'); if(keeps) { await has('could not be corrected. It still says: A radio, playing.'); await has('come off') } else await has('one address less'); await p.shot(D+n+'-day5-after.png') }
    await p.click(`.choices button[data-id=${(keeps?'cbbbabda':'cbbbbbda')[i-1]}]`)
  }
  await has('Set finished'); for (const i of [1,2,3]) await p.click(`fieldset:nth-of-type(${i}) label:nth-of-type(1)`); await p.click('.survey .primary'); await has('only the middle part')
  await p.click('nav a:nth-child(1)'); await p.shot(D+n+'-day5-inbox.png'); await p.click('.list li:first-child a'); await has(keeps?'I hadn\'t touched it':'Nobody of that name'); await p.shot(D+n+'-day5-evening.png')
  await p.click('nav a:nth-child(1)'); await p.click('.row a'); await field('.to input','sandell.r'); await field('textarea','Is your radio on?'); await p.click('.write .primary'); await has('Sent mail'); await answered(keeps?'Ruta':'Mail Delivery')
  await p.click('nav a:nth-child(4)'); await has('work for today is done'); await p.click('.page button'); await has('clocked out of day 5'); await p.shot(D+n+'-day5-end.png'); say('day 5 done')
  await p.click('.mornings button'); await has('will be lost'); await p.shot(D+n+'7.png'); await p.click('.mornings button'); await has('Inbox (2)')
  await training(); await has('Picture 1 of 10'); say(await p.eval('location.hash+" sideways overflow "+(document.documentElement.scrollWidth-innerWidth)'))
  // No player can be fired on day 1, so write that ending into the save and look at the screen.
  edit((progress)=>{progress.run.ending='promoted'})
  await reload(); await has('You have been promoted'); await until('document.querySelector("img.picture")?.naturalWidth>0'); await p.click('.easy .choices button'); await has('Correct. You have labeled 1 picture today.'); await p.shot(D+n+'-promoted.png')
  for (let i=0;i<8;i++) await p.click('.easy .choices button'); await has('Somebody at work.'); await has('labeled 9 pictures'); await p.shot(D+n+'-promoted2.png'); if(await p.eval('document.documentElement.scrollWidth>innerWidth')) throw new Error(n+' the promotion is too wide')
  edit((progress)=>{progress.run.ending='fired'})
  await reload(); await has('number not recognized'); await p.shot(D+n+'8.png'); await p.click('.primary'); await has('First day?'); await p.click('.start > button'); await p.click('.start a:nth-child(5)'); await has('Nobody is logged in')
  await finish()
}))
process.exit(0) // browser.mjs leaves a 10 second timer behind
