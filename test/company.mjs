// node test/company.mjs: a guest reads the company's page, comes back the same day and then another day, on desktop and phone. Screenshots land in shots/.
import { spawn } from 'node:child_process'
import { open } from './looks.mjs'
const PORT = Number(process.env.CLIENT_PORT ?? 5497), D = new URL('../shots/', import.meta.url).pathname
const vite = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'client'], { cwd: new URL('..', import.meta.url).pathname, env: { ...process.env, CLIENT_PORT: String(PORT) }, stdio: ['ignore', 'ignore', 'inherit'] })
process.on('exit', () => vite.kill())
for (let i = 0; !await fetch(`http://127.0.0.1:${PORT}/`).then((r) => r.ok, () => false); i++) { if (i > 100) throw new Error('the server did not start'); await new Promise((r) => setTimeout(r, 100)) }
await Promise.all([['desk', 1280, 900, 'localhost'], ['phone', 390, 844, '127.0.0.1']].map(async ([size, w, h, host]) => {
  const url = `http://${host}:${PORT}/`, p = await open(url, w, h)
  const until = async (js) => { for (let i = 0; i < 200; i++) { if (await p.eval(`!!(${js})`).catch(() => false)) return; await p.wait(50) } await p.shot(`${D}company-fail-${size}.png`); throw new Error(`${size}: never ${js}`) }
  const menu = async () => { await p.goto(`${url}?${Math.random()}#menu`); await until('document.querySelector(".icons")') }
  const photo = async (file) => { await p.click('.icons [href="#company"]'); await until(`document.querySelector(".company img[src$='${file}.jpg']")?.naturalWidth`) }
  await p.eval('localStorage.clear(), sessionStorage.setItem("marlow-on", "1")')
  await menu(); await p.shot(`${D}company-menu-${size}.png`); await photo('w01'); await p.shot(`${D}company-first-${size}.png`)
  if (await p.eval('document.documentElement.scrollWidth > innerWidth')) throw new Error(`${size}: too wide`)
  await menu(); await photo('w01')
  await p.eval('localStorage.setItem("marlow-company", JSON.stringify({ day: "yesterday", tests: 0 }))'); await menu(); await photo('w02')
  await p.eval('document.querySelector(".company img").scrollIntoView({ block: "center" })'); await p.wait(200); await p.shot(`${D}company-again-${size}.png`)
  await menu(); await photo('w02')
  // Whoever has a game has five icons.
  await p.eval('localStorage.setItem("marlow-token", "123456.x")'); await menu(); await until('document.querySelectorAll(".icons a").length === 5')
  if (await p.eval('document.documentElement.scrollWidth > innerWidth')) throw new Error(`${size}: five icons are too wide`)
  await p.shot(`${D}company-five-${size}.png`); await p.eval('localStorage.removeItem("marlow-token")'); await photo('w02')
  await p.click('.company .choices .primary'); await until('document.body.innerText.includes("It has ten questions")')
  console.log(size, p.logs.filter((l) => /error/i.test(l))); await p.close()
}))
process.exit(0)
