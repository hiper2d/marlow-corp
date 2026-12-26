// Drive the headless Chrome that runs next to your session (set up by Simona).
//   node browser.mjs shot http://localhost:8123 shot.png [width height]
// Or import it for a longer play-through:
//   import { open } from './browser.mjs'
//   const p = await open('http://localhost:8123', 1280, 900)
//   await p.click('#login'); await p.type('hello'); await p.eval('document.title'); await p.shot('a.png'); await p.close()
import { writeFileSync } from 'node:fs'
const BASE = 'http://127.0.0.1:9444'

export async function open(url, width = 1280, height = 900) {
  const tab = await (await fetch(`${BASE}/json/new?about:blank`, { method: 'PUT' })).json()
  const ws = new WebSocket(tab.webSocketDebuggerUrl)
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('browser refused the connection')) })
  let id = 0
  const waiting = new Map(), events = []
  const logs = []            // console output and page errors, worth reading after a play-through
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data)
    if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); m.error ? w.no(new Error(m.error.message)) : w.ok(m.result); return }
    if (m.method === 'Runtime.exceptionThrown') logs.push('ERROR ' + (m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text))
    if (m.method === 'Runtime.consoleAPICalled') logs.push(m.params.type + ' ' + m.params.args.map((a) => a.value ?? a.description).join(' '))
    for (const ev of [...events]) if (ev.name === m.method) { events.splice(events.indexOf(ev), 1); ev.ok() }
  }
  const cmd = (method, params = {}) => new Promise((ok, no) => { waiting.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params })) })
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  const page = {
    logs, cmd, wait,
    async goto(to) { const loaded = new Promise((ok) => events.push({ name: 'Page.loadEventFired', ok })); const r = await cmd('Page.navigate', { url: to }); if (r.errorText) throw new Error(r.errorText); await Promise.race([loaded, wait(10000)]) },
    async eval(js) { const r = await cmd('Runtime.evaluate', { expression: js, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value },
    async click(sel) {
      const at = await page.eval(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } })()`)
      if (!at) throw new Error('nothing matches ' + sel)
      for (const type of ['mousePressed', 'mouseReleased']) await cmd('Input.dispatchMouseEvent', { type, ...at, button: 'left', clickCount: 1 })
      await wait(150)
    },
    type: (text) => cmd('Input.insertText', { text }),
    async shot(file) { const r = await cmd('Page.captureScreenshot', { format: 'png' }); writeFileSync(file, Buffer.from(r.data, 'base64')) },
    /** The tab can be gone before it has answered. */
    async close() { await Promise.race([cmd('Page.close').catch(() => {}), wait(1000)]); ws.close() },
  }
  await cmd('Page.enable'); await cmd('Runtime.enable')
  await cmd('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false })
  await page.goto(url)
  return page
}

if (process.argv[2] === 'shot') {
  const [, , , url, file, w, h] = process.argv
  const p = await open(url, Number(w) || 1280, Number(h) || 900)
  await p.shot(file); if (p.logs.length) console.log(p.logs.join('\n')); await p.close()
}
