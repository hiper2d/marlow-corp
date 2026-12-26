// npm run build: writes the finished site to .vercel/output, in Vercel's Build Output format (version 3).
// Static files, and one function for everything under /api. Vercel uses the folder as it is.
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'

const path = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url))
const json = (p, x) => writeFileSync(path(p), JSON.stringify(x, null, 2))
const out = '.vercel/output', func = `${out}/functions/api.func`
rmSync(path(out), { recursive: true, force: true })

await build({
  root: path('client'), configFile: path('client/vite.config.ts'), logLevel: 'warn',
  build: { outDir: path(`${out}/static`), emptyOutDir: true },
})
await build({
  root: path('.'), configFile: false, logLevel: 'warn', publicDir: false,
  ssr: { noExternal: true },
  build: {
    ssr: path('server/vercel.ts'), outDir: path(`${func}/server`), target: 'node22',
    rollupOptions: { output: { entryFileNames: 'index.mjs' } },
  },
})
mkdirSync(path(func), { recursive: true })
// The server reads ../content/ at run time.
cpSync(path('content'), path(`${func}/content`), { recursive: true })
// Without this, Vercel reads the bundle's .js files as CommonJS and the function crashes on start.
json(`${func}/package.json`, { type: 'module' })
json(`${func}/.vc-config.json`, {
  runtime: 'nodejs24.x', handler: 'server/index.mjs', launcherType: 'Nodejs', shouldAddHelpers: false, maxDuration: 30,
})
json(`${out}/config.json`, {
  version: 3,
  routes: [
    {
      src: '/(.*)', continue: true,
      headers: {
        'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
      },
    },
    { src: '/assets/(.*)', continue: true, headers: { 'Cache-Control': 'public, max-age=31536000, immutable' } },
    { handle: 'filesystem' },
    { src: '/api/(.*)', dest: '/api' },
  ],
})

// Start the finished function once, without a database, so a bundle that can't load never goes online.
// It runs from a copy outside the project: there it can't find a file or a package we forgot to put in.
const copy = mkdtempSync(join(tmpdir(), 'marlow-build-'))
cpSync(path(func), copy, { recursive: true })
const env = { ...process.env, SMOKE: join(copy, 'server/index.mjs') }
for (const k of Object.keys(env)) if (/REDIS|^KV_/.test(k)) delete env[k]
// Vercel doesn't guess the module format, so neither does this test.
execFileSync(process.execPath, ['--no-experimental-detect-module', '--input-type=module', '-e', `
  import http from 'node:http'
  import { pathToFileURL } from 'node:url'
  const { default: handler } = await import(pathToFileURL(process.env.SMOKE).href)
  const server = http.createServer(handler).listen(0, '127.0.0.1', async () => {
    const res = await fetch('http://127.0.0.1:' + server.address().port + '/api/health')
    const text = await res.text()
    if (res.status !== 200 || !text.includes('"ok":true')) { console.error(res.status, text); process.exit(1) }
    process.exit(0)
  })`], { env, cwd: copy, stdio: 'inherit' })
rmSync(copy, { recursive: true, force: true })
console.log('built .vercel/output, the function starts')
