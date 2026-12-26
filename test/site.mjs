// Serves .vercel/output on localhost by the rules in its config.json, as far as we use them. For npm run play:built.
import { createServer } from 'node:http'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { extname } from 'node:path'
import handler from '../.vercel/output/functions/api.func/server/index.mjs'
const out = new URL('../.vercel/output/', import.meta.url)
const { routes } = JSON.parse(readFileSync(new URL('config.json', out), 'utf8'))
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' }

createServer((req, res) => {
  // Vercel fills this in. The two players use two addresses, so they are two visitors for the limits.
  req.headers['x-real-ip'] = req.headers.host; req.rawHeaders.push('X-Real-IP', req.headers.host)
  const path = new URL(req.url, 'http://x').pathname
  for (const r of routes) {
    if (r.handle === 'filesystem') {
      const file = new URL(`static${path === '/' ? '/index.html' : path}`, out)
      if (existsSync(file) && statSync(file).isFile()) {
        res.setHeader('Content-Type', TYPES[extname(file.pathname)] ?? 'application/octet-stream')
        return res.end(readFileSync(file))
      }
    } else if (new RegExp(`^${r.src}$`).test(path)) {
      for (const [k, v] of Object.entries(r.headers ?? {})) res.setHeader(k, v)
      if (r.dest === '/api') return handler(req, res)
    }
  }
  res.writeHead(404).end()
}).listen(Number(process.env.CLIENT_PORT))
