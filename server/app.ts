import { randomInt, randomUUID } from 'node:crypto'
import { Hono, type Context } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { cors } from 'hono/cors'
import { ENDING_LIMIT, LINE_LIMIT, MAIL_LIMITS, type Action, type Slip } from '../shared/types.ts'
import { Counter } from './counter.ts'
import type { Engine } from './engine.ts'
import { news, tally } from './numbers.ts'
import { SAVE_VERSION, type Save, type Store } from './store.ts'
import { WORDS } from './words.ts'
import type { Writer } from './writer.ts'

const MAX_LOGINS = 5
/** How often something may happen, and in how many seconds. */
const LIMITS = {
  requests: [300, 60], // per visitor
  slips: [20, 3600], // per visitor
  allSlips: [3000, 86400], // everyone together, so nobody can fill the database
  loginsFrom: [40, 900], // per visitor
  loginsTo: [15, 900], // per employee number, whoever tries
} as const
/** In a game about a strange portal, a real failure has to say that it is one. */
const BROKEN = 'The game has a technical problem. This is not part of the story. Please try again in a few minutes.'
const SLOW = 'The portal is busy. Please wait a few minutes and try again.'

export type Options = {
  /** Other sites that may use the API, for a wrapped phone app. The portal's own site always may. */
  origins?: string[]
  /** Tells visitors apart, for the limits. */
  visitor?: (c: Context) => string
  /** Writes the characters' mails. Without one they are all scripted. */
  writer?: Writer
  /** The second version of the game. A game that began in it goes on in it. `open`: whoever asks for it can begin one. */
  next?: { engine: Engine; open: boolean }
  /** Count how far games get, see numbers.ts. */
  numbers?: boolean
  /** Show how people feel about the player, and why. Only for a computer at home: it gives the story away. */
  debug?: boolean
}

/** People type a slip in many ways: capitals, spaces for hyphens. */
const tidy = (password: unknown) => String(password ?? '').trim().toLowerCase().replace(/[\s-]+/g, '-')

/** Checks what the client sent and keeps only the fields we know. */
export function parseAction(x: unknown): Action | null {
  if (typeof x !== 'object' || x === null) return null
  const a = x as Record<string, unknown>
  const short = (v: unknown): v is string => typeof v === 'string' && v.length > 0 && v.length <= 20
  switch (a.type) {
    case 'clockIn': case 'clockOut': case 'look': return { type: a.type }
    case 'readMail': return short(a.id) ? { type: 'readMail', id: a.id } : null
    case 'sendMail': {
      const text = (v: unknown, max: number) => typeof v === 'string' && v.trim().length <= max ? v.replace(/\r/g, '').trim() : null
      const to = text(a.to, MAIL_LIMITS.address)?.toLowerCase(), subject = text(a.subject, MAIL_LIMITS.subject), body = text(a.body, MAIL_LIMITS.body)
      if (typeof a.key !== 'string' || !/^[\w-]{8,40}$/.test(a.key) || !to || !/^[a-z0-9._-]+$/.test(to) || subject === null || !body) return null
      return { type: 'sendMail', key: a.key, to, subject: subject.replace(/\s+/g, ' ') || '(no subject)', body }
    }
    case 'pick':
      return short(a.picture) && short(a.description) ? { type: 'pick', picture: a.picture, description: a.description } : null
    case 'train':
      return Number.isSafeInteger(a.number) && short(a.option) ? { type: 'train', number: a.number as number, option: a.option } : null
    case 'survey':
      return Number.isSafeInteger(a.work) && Array.isArray(a.answers) && a.answers.length <= 10 && a.answers.every(short) ? { type: 'survey', work: a.work as number, answers: a.answers } : null
    case 'mark':
      return short(a.call) && Array.isArray(a.marks) && a.marks.length <= 40 && a.marks.every((m) => m === 1 || m === 2) ? { type: 'mark', call: a.call, marks: a.marks } : null
    case 'sort':
      return short(a.item) && short(a.box) ? { type: 'sort', item: a.item, box: a.box } : null
    case 'route':
      return short(a.train) && short(a.track) ? { type: 'route', train: a.train, track: a.track } : null
    case 'choose':
      return short(a.pair) && short(a.option) ? { type: 'choose', pair: a.pair, option: a.option } : null
    case 'finish': {
      const ending = typeof a.ending === 'string' ? a.ending.replace(/\s+/g, ' ').trim() : ''
      return short(a.sentence) && ending && ending.length <= ENDING_LIMIT ? { type: 'finish', sentence: a.sentence, ending } : null
    }
    case 'switch':
      return short(a.floor) && Number.isSafeInteger(a.room) ? { type: 'switch', floor: a.floor, room: a.room as number } : null
    case 'hint': return short(a.floor) ? { type: 'hint', floor: a.floor } : null
    case 'heard': return short(a.line) ? { type: 'heard', line: a.line } : null
    case 'reload': return { type: 'reload' }
    case 'type': return typeof a.line === 'string' && a.line.length <= LINE_LIMIT ? { type: 'type', line: a.line } : null
    case 'goBack': return Number.isSafeInteger(a.day) ? { type: 'goBack', day: a.day as number } : null
    default: return null
  }
}

export function createApp(engine: Engine, store: Store, { origins = [], visitor = () => 'local', writer, next: second, numbers = false, debug = false }: Options = {}) {
  const engineOf = (save: Save) => save.progress.edition === 2 && second ? second.engine : engine
  const viewOf = (save: Save) => { const engine = engineOf(save); return { ...engine.view(save.employee, save.progress), ...(debug && { attitudes: engine.attitudes(save.progress.run), edition: save.progress.edition ?? 1 as const }) } }
  /** `npm run dev:next`: every new game is the second version, also without ?next. */
  const always = debug && !!second?.open
  const app = new Hono<{ Variables: { employee: string } }>()
  const requests = new Counter()
  const tooMany = async (what: keyof typeof LIMITS, who: string) => await store.count(`${what}:${who}`, LIMITS[what][1]) > LIMITS[what][0]

  app.use('/api/*', cors({ origin: origins }))
  app.use('/api/*', async (c, next) => {
    c.header('Cache-Control', 'no-store')
    // Counted in memory, so it costs nothing. The limits that matter are counted in the store.
    if (requests.count(visitor(c), LIMITS.requests[1]) > LIMITS.requests[0]) return c.json({ error: SLOW }, 429)
    // Browsers always say which site a POST comes from.
    const origin = c.req.header('Origin')
    if (origin && !origins.includes(origin)) {
      const host = c.req.header('X-Forwarded-Host') ?? c.req.header('Host')
      if (!URL.canParse(origin) || new URL(origin).host !== host) return c.json({ error: 'Please use the portal.' }, 403)
    }
    await next()
  })
  app.use('/api/*', bodyLimit({
    maxSize: 32 * 1024,
    onError: (c) => c.json({ error: 'That is too long for the portal.' }, 413),
  }))
  app.onError((e, c) => {
    console.error(e)
    return c.json({ error: BROKEN }, 500)
  })

  app.get('/api/health', (c) => c.json({ ok: true, database: true, ai: !!writer, numbers, ...(always && { next: true }) }))

  /** The starting slip. The portal makes up the login so nobody types a real password. */
  app.post('/api/hire', async (c) => {
    if (await tooMany('slips', visitor(c)) || await tooMany('allSlips', 'today')) return c.json({ error: SLOW }, 429)
    const wanted = await c.req.json().catch(() => null) as { next?: unknown } | null, first = second?.open && (always || wanted?.next === true) ? second.engine : engine
    const password = Array.from({ length: 4 }, () => WORDS[randomInt(WORDS.length)]).join('-')
    for (;;) {
      const slip: Slip = { employee: String(randomInt(100000, 1000000)), password }
      if (await store.create({ version: SAVE_VERSION, ...slip, tokens: [], progress: first.start() })) { if (numbers && first === engine) await tally(store, ['hired']); return c.json(slip) }
    }
  })

  app.post('/api/login', async (c) => {
    const sent = await c.req.json().catch(() => null) as Partial<Slip> | null
    const employee = String(sent?.employee ?? '').trim(), password = tidy(sent?.password)
    if (await tooMany('loginsFrom', visitor(c)) || (/^\d{6}$/.test(employee) && await tooMany('loginsTo', employee))) return c.json({ error: SLOW }, 429)
    // The number is part of the token, so a token leads straight to its save.
    const token = `${employee}.${randomUUID()}`
    const ok = await store.update(employee, (save) => {
      if (save.password !== password) return false
      save.tokens = [...save.tokens, token].slice(-MAX_LOGINS)
      return true
    })
    return ok ? c.json({ token }) : c.json({ error: 'Employee number or password not recognized.' }, 401)
  })

  app.use('/api/me/*', async (c, next) => {
    const token = c.req.header('Authorization')?.replace(/^Bearer /, '') ?? ''
    const save = await store.read(token.split('.')[0])
    if (!save?.tokens.includes(token)) return c.json({ error: 'Please log in again.' }, 401)
    c.set('employee', save.employee)
    await next()
  })

  app.get('/api/me/view', async (c) => {
    const save = await store.read(c.get('employee'))
    return c.json(viewOf(save!))
  })

  app.post('/api/me/action', async (c) => {
    const action = parseAction(await c.req.json().catch(() => null))
    if (!action) return c.json({ error: 'The portal did not understand that.' }, 400)
    const done = await store.update(c.get('employee'), (save) => {
      engineOf(save).act(save.progress, action)
      const view = viewOf(save)
      return { view, found: numbers && !save.progress.edition ? news(save, view) : [] }
    })
    // Counted after the save, because an update may run twice.
    if (done) await tally(store, done.found)
    return c.json(done?.view ?? null)
  })

  /**
   * The player's mail is already saved, so nothing is lost if this breaks off: after a while it is handed out again.
   * The model is asked outside of store.update, because updates wait for each other and may run twice.
   */
  app.post('/api/me/answer', async (c) => {
    const employee = c.get('employee')
    let ask = writer && await store.update(employee, (save) => engineOf(save).ask(save.progress, writer.band))
    // First what the player did, so that the character can already react to it. Without a verdict the mail is written all the same.
    const first = ask, [verdict, wish] = await Promise.all([ask?.question, ask?.wish].map((q) => q ? writer!.judge(q) : null))
    if (first && (verdict || wish)) ask = await store.update(employee, (save) => engineOf(save).judged(save.progress, first, verdict, wish))
    const text = ask ? await writer!.write(ask) : null
    return c.json(await store.update(employee, (save) => {
      if (ask) engineOf(save).answered(save.progress, ask, text)
      return viewOf(save)
    }))
  })

  /** The assistant says something of its own. The portal asks for it only if the player lets it talk. */
  app.post('/api/me/remark', async (c) => {
    const employee = c.get('employee'), ask = writer && await store.update(employee, (save) => engineOf(save).askRemark(save.progress, writer.band))
    const text = ask ? await writer!.remark(ask) : null
    return c.json(await store.update(employee, (save) => {
      if (ask) engineOf(save).remarked(save.progress, ask.key, text)
      return viewOf(save)
    }))
  })

  return app
}
