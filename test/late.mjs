// node test/late.mjs: what a player sees when no model answers. The portal has to ask three times by itself and then say that the mail is slow.
import { spawn } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { open } from '../browser.mjs'
const env = { ...process.env, PORT: '8955', CLIENT_PORT: '5355', FAKE_AI: 'down', DATA_DIR: mkdtempSync(`${tmpdir()}/late-`) }
const s = [['test/ai-server.ts'], ['node_modules/vite/bin/vite.js', 'client']].map((a) => spawn(process.execPath, a, { env, stdio: 'ignore' }))
const U = 'http://127.0.0.1:5355'
for (let i = 0; i < 80 && !await fetch(U + '/api/health').then((r) => r.ok, () => false); i++) await new Promise((r) => setTimeout(r, 100))
const p = await open(U, 390, 844)
await p.eval(`(async()=>{const j=(path,b,t)=>fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+t},body:JSON.stringify(b)}).then(r=>r.json()); const slip=await j('hire',{}), {token}=await j('login',slip); localStorage.setItem('marlow-token',token)
 await j('me/action',{type:'sendMail',key:'late-key-1',to:'teague.g',subject:'Hi',body:'How are you?'},token); location.hash='#inbox'; location.reload()})()`)
await p.wait(1500)
if (await p.eval('!!document.querySelector(".choices .primary")')) await p.click('.choices .primary')
const says = async (text) => { for (let i = 0; i < 100; i++) { if (await p.eval(`document.body.innerText.includes(${JSON.stringify(text)})`)) return true; await p.wait(50) } return false }
const inbox = await says('The mail is slow today. Not opened yet: your mail to'); await p.shot('shots/late1.png')
await p.eval("location.hash='#sent'"); const sent = await says('not opened yet'); await p.shot('shots/late2.png')
await p.close(); s.forEach((x) => x.kill())
console.log(inbox && sent ? 'ok, the player is told' : 'the player is NOT told'); process.exit(inbox && sent ? 0 : 1)
