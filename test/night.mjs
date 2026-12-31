// node test/night.mjs: the night round of day 7 in a real browser. The desktop leaves the last light on, the phone switches it off. Screenshots land in shots/.
import { tmpdir } from 'node:os'
import { spawn } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { join } from 'node:path'
const R = new URL('../', import.meta.url).pathname
const { open } = await import(R+'test/looks.mjs'), { next } = await import(R+'server/next.ts'), { commandOf, createEngine } = await import(R+'server/engine.ts'), { FileStore, SAVE_VERSION } = await import(R+'server/store.ts'), { HOLD } = await import(R+'server/ai.ts')
const dir=mkdtempSync(join(tmpdir(),'night-')),PORT=5433,API=8433,store=new FileStore(dir)
const SEED=createEngine(next,()=>0,Date.now,HOLD).start().run.seed
for (const n of [1,2]) { const p=createEngine(next,()=>0,Date.now,HOLD).start(); Object.assign(p.run,{training:null,sets:['night01'],heard:['hello','pictures','shape','wrong','remarks','addresses','home1','training']}); p.run.mail.forEach(m=>{m.read=true}); await store.create({version:SAVE_VERSION,employee:'80000'+n,password:'night-'+n,tokens:[],progress:p}) }
const sv=[['test/ai-server.ts'],['node_modules/vite/bin/vite.js','client']].map(a=>spawn(process.execPath,a,{cwd:R,env:{...process.env,MARLOW_NEXT:'on',DATA_DIR:dir,PORT:String(API),CLIENT_PORT:String(PORT)},stdio:['ignore','ignore','inherit']}))
process.on('exit',()=>sv.forEach(s=>s.kill()))
for(let i=0;i<100&&!await fetch(`http://127.0.0.1:${PORT}/api/health`).then(r=>r.ok,()=>false);i++) await new Promise(r=>setTimeout(r,100))
await Promise.all([['desk',1280,900,'localhost',1,'on'],['phone',390,844,'127.0.0.1',2,'off']].map(async([size,w,h,host,n,last])=>{
 const url=`http://${host}:${PORT}/?next`,p=await open(url,w,h),S=(x)=>p.shot(R+`shots/night-${x}-${size}.png`)
 const until=async(js)=>{for(let i=0;i<200;i++){if(await p.eval(`!!(${js})`).catch(()=>0))return;await p.wait(50)}await S('fail');throw new Error('never '+js)}
 const text=await fetch(`http://${host}:${API}/api/login`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({employee:'80000'+n,password:'night-'+n})}).then(r=>r.text())
 const token=JSON.parse(text).token; if(!token) throw new Error(text)
 await p.eval(`localStorage.clear(),sessionStorage.clear(),sessionStorage.setItem("marlow-on","1"),localStorage.setItem("marlow-token",${JSON.stringify(token)})`);await p.goto(url+'#labeling')
 for(let i=1;i<5;i++){await until(`document.body.innerText.includes("Light ${i} of 4")&&document.querySelector(".night .picture")?.naturalWidth>0&&!document.querySelector(".night .row button").disabled`);await S(i);await p.click(`.night [data-id=${i===4?last:'off'}]`)}
 await until('document.querySelector(".changed img")?.naturalWidth>0&&!document.querySelector(".night")');await S('end')
 // The way out in front: the desktop, and the terminal behind it.
 await p.eval('location.hash="menu",1');await until('document.querySelector(".start button")');await p.click('.start button');await until('document.querySelectorAll(".start nav button").length===2');await S('start')
 await p.eval('[...document.querySelectorAll(".start nav button")].find(b=>/terminal/.test(b.innerText)).click(),1');await until('document.querySelector(".screen.black input")')
 for(const l of ['dir','type cellar.txt','connect marlow-0000',commandOf(SEED)]){await p.eval(`(()=>{const i=document.querySelector('.screen input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,${JSON.stringify(l)});i.dispatchEvent(new Event('input',{bubbles:true}));return 1})()`);await p.wait(60);await p.click('.screen form button')}
 await until('document.body.innerText.includes("No route")');await S('terminal');await p.click('.keys button:last-child');await until('document.querySelector(".boot,.desktop")')
 console.log(size,p.logs.filter(l=>/error/i.test(l)));await p.close()
}))
process.exit(0)
