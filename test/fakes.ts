// Stand-ins for what we can't reach from here.
import { createServer, type Server } from 'node:http'

/** The part of Upstash's REST API that RedisStore uses. `data` is the whole database. */
export async function fakeUpstash(token = 'test-token') {
  const data = new Map<string, { value: string; until: number }>()
  const get = (k: string) => { const e = data.get(k); return e && e.until > Date.now() ? e.value : null }
  const set = (k: string, value: string, seconds: number) => data.set(k, { value, until: Date.now() + seconds * 1000 })

  function run(c: string[]): unknown {
    if (c[0] === 'GET' && c.length === 2) return get(c[1])
    if (c[0] === 'SET' && c[3] === 'EX' && c[5] === 'NX' && c.length === 6) {
      if (get(c[1]) !== null) return null
      set(c[1], c[2], Number(c[4]))
      return 'OK'
    }
    if (c[0] === 'HGETALL' && c.length === 2) return Object.entries(JSON.parse(get(c[1]) ?? '{}') as Record<string, number>).flatMap(([k, n]) => [k, String(n)])
    if (c[0] === 'EVAL' && c[2] === '1' && c[1].includes("'HINCRBY'")) {
      const all = JSON.parse(get(c[3]) ?? '{}') as Record<string, number>
      for (const k of c.slice(5)) all[k] = (all[k] ?? 0) + 1
      set(c[3], JSON.stringify(all), Number(c[4]))
      return 1
    }
    // Three scripts exist. The fake knows them by what they call, not by their text.
    if (c[0] === 'EVAL' && c[2] === '1' && c[1].includes("'INCRBY'")) {
      const n = Number(get(c[3]) ?? 0) + Number(c[5])
      data.set(c[3], { value: String(n), until: n === Number(c[5]) ? Date.now() + Number(c[4]) * 1000 : data.get(c[3])!.until })
      return n
    }
    if (c[0] === 'EVAL' && c[2] === '1' && c[1].includes("'SET'")) {
      if (get(c[3]) !== c[4]) return 0
      set(c[3], c[5], Number(c[6]))
      return 1
    }
    throw new Error(`the fake does not know ${c[0]}`)
  }

  const server: Server = createServer(async (req, res) => {
    const reply = (status: number, body: unknown) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)) }
    let text = ''
    for await (const part of req) text += part
    if (req.method !== 'POST' || req.headers.authorization !== `Bearer ${token}`) return reply(401, { error: 'Unauthorized' })
    try { reply(200, { result: run((JSON.parse(text) as unknown[]).map(String)) }) } catch (e) { reply(400, { error: String(e) }) }
  })
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok))
  const { port } = server.address() as { port: number }
  return { url: `http://127.0.0.1:${port}`, token, data, close: () => { server.closeAllConnections(); server.close() } }
}

