// Local mode, only for `npm run dev`: turns the AI on if this Mac has a file with keys.
// The file lives outside this folder, and no key belongs in here. Without the file everything is scripted.
// Settings that are already there win: `MARLOW_AI=off npm run dev` plays without a model.
import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'

const FILE = `${homedir()}/.config/marlow-corp/totallynotkeys`
// The full names work, too.
const NAMES = {
  OA_K: 'OPENAI_API_KEY', A_K: 'ANTHROPIC_API_KEY', G_K: 'GOOGLE_API_KEY', MIN_K: 'MINIMAX_API_KEY',
  M_K: 'MISTRAL_API_KEY', Q_K: 'QWEN_API_KEY', D_K: 'DEEPSEEK_API_KEY', ZA_K: 'Z_AI_API_KEY', J_K: 'TYPESAFE_API_KEY',
}

let text = ''
try { text = readFileSync(FILE, 'utf8') } catch { /* no file, or not allowed to read it */ }
let keys = 0
for (const line of text.split('\n')) {
  const at = line.indexOf('='), said = line.slice(0, at).trim(), name = NAMES[said] ?? Object.values(NAMES).find((n) => n === said), value = line.slice(at + 1).trim()
  if (at > 0 && name && value) { process.env[name] ??= value; keys++ }
}
if (keys) process.env.MARLOW_AI ??= 'on'
console.log(keys && process.env.MARLOW_AI === 'on' ? `AI on, ${keys} keys` : 'AI off, all mails are scripted')
