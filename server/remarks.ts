// The assistant says something of its own: a model finds the line. What it is for: content/drafts/assistant.md.
// It only gets what the player has seen or written, so it can't give anything away. Nothing ever waits for it.
import type { Action } from '../shared/types.ts'
import type { Remark, Run, SavedSent, Story } from './types.ts'

/** What a model gets. */
export type RemarkAsk = { key: string; model: string; day: number; /** The name of a prompt. */ stage: string; now: string; seen: string[]; said: string[] }

const PER_DAY = 3, TRIES = 5
/** After so many more pictures nobody knows anymore what it was about. */
const FRESH = 3
/** Two of its own in a row only after so much more work. */
const APART = 5
const CLIP = 500
/** A glad line under such a mail would be the worst thing in the whole game. The prompt says so, too. Better one line too few. */
const TROUBLE = /suicid|(kill|hurt|harm|cutt?)(ing)? my ?self|end(ing)? (my life|it all)|(want|wants|wish|going) to (die|be dead)|wish i (was|were) dead|(better off|rather be) dead|(don't|do not|dont) want to (live|be here|wake up)|no (point|reason) (in|to) (living|live)|self.?harm|\b(died|dying|passed away|(is|are|was|be) dead|funeral|cancer|tumou?r|abus|assault|rape|overdose|hospital|miscarr|depress|griev|grief|hopeless|stroke)/i

type Needs = { isRight: (run: Run, pick: Run['picks'][number]) => boolean; picked: (run: Run, picture: string) => string; /** Whether the script has something to say. */ scripted: (run: Run) => boolean; hold: number; clock: () => number }

export function createRemarks(story: Story, { isRight, picked, scripted, hold, clock }: Needs) {
  const today = (run: Run) => (run.remarks ?? []).filter((r) => r.day === run.day)
  const isFresh = (run: Run, r: Remark) => r.day === run.day && run.steps <= r.step + FRESH
  const waiting = (run: Run) => run.remarks?.find((r) => !r.text && !r.failed && !r.asked && isFresh(run, r))
  /** What it has to say now. The script comes first. */
  const open = (run: Run) => run.remarks?.find((r) => r.text && isFresh(run, r) && !run.heard.includes(r.id))
  const recent = (run: Run, id: string) => run.remarks?.find((r) => r.id === id && isFresh(run, r))
  const nameOf = (address: string) => Object.values(story.people).find((p) => p.address === address)?.name ?? 'somebody'
  const clip = (s: string) => s.length > CLIP ? `${s.slice(0, CLIP)}...` : s
  const arrived = (run: Run, s: SavedSent) => !run.mail.some((m) => 'bounce' in m && m.bounce === s.id)
  const answers = (run: Run) => run.mail.flatMap((m) => 're' in m ? [m] : [])

  /** What the player has just done, if it is something to talk about. */
  function occasion(run: Run, a: Action): Pick<Remark, 'about' | 'ref'> | null {
    if (a.type === 'sendMail') {
      const s = run.sent.at(-1)
      return s?.key === a.key && arrived(run, s) && !TROUBLE.test(`${s.subject} ${s.body}`) ? { about: 'mail', ref: s.id } : null
    }
    if (a.type === 'readMail') {
      const m = answers(run).find((x) => x.id === a.id), s = run.sent.find((x) => x.id === m?.re)
      return m && s && !TROUBLE.test(`${s.subject} ${s.body} ${m.body}`) ? { about: 'answer', ref: m.id } : null
    }
    const p = a.type === 'pick' ? run.picks.at(-1) : undefined
    return p && a.type === 'pick' && p.picture === a.picture && story.sets[p.set].type === 'picture' && isRight(run, p) ? { about: 'label', ref: p.picture } : null
  }
  /** Called after every action that has changed something. */
  function notice(run: Run, a: Action): void {
    if (!hold || !story.remarks || run.day < story.remarks.from || run.ending || run.clockedOut || run.training || run.screen) return
    // Nobody has asked for the last one yet, because it was told to be quiet. Called back, it talks about what is going on then.
    const unasked = waiting(run), newer = unasked && occasion(run, a)
    if (newer) { Object.assign(unasked, newer, { step: run.steps }); return }
    const all = today(run), last = all.at(-1)
    if (all.filter((r) => r.text).length >= PER_DAY || all.length >= TRIES || unasked || open(run) || scripted(run)) return
    // Somebody is asking a model right now.
    if (last?.asked && !last.text && !last.failed && clock() < last.asked + hold) return
    if (last?.text && run.heard.at(-1) === last.id && run.steps < last.step + APART) return
    const now = occasion(run, a)
    if (!now || now.about === last?.about) return
    const n = (run.remarks?.length ?? 0) + 1
    // The key is another one after going back to a morning, so an old answer can't land in the new day.
    run.remarks = [...run.remarks ?? [], { id: `own${n}`, key: `${n}-${clock()}`, day: run.day, step: run.steps, ...now }]
  }

  /** Handed out once. If nobody comes back with a line, there is none. */
  function ask(run: Run, models: Record<string, string>, band: string[], random: () => number): RemarkAsk | null {
    const r = run.ending || run.clockedOut ? undefined : waiting(run), before = run.remarks?.findLast((x) => x.asked)
    if (!r || !band.length) return null
    // The one that has its voice, unless it has just failed.
    const other = band.filter((m) => m !== (before && !before.text ? models.assistant : undefined)), able = other.length ? other : band
    if (!able.includes(models.assistant)) models.assistant = able[Math.floor(random() * able.length)]
    r.asked = clock()
    const mail = (s: SavedSent) => `The player wrote to ${nameOf(s.to)}:\n${clip(s.body)}`
    const answer = (m: ReturnType<typeof answers>[number]) => `${story.people[m.from].name} answered the player:\n${clip(m.body)}`
    const label = (picture: string) => `The player said about a picture: "${picked(run, picture)}"`
    const troubled = (s: SavedSent) => TROUBLE.test(`${s.subject} ${s.body}`)
    const sent = run.sent.filter((s) => arrived(run, s) && !troubled(s)), read = answers(run).filter((m) => m.read && !TROUBLE.test(m.body) && sent.some((s) => s.id === m.re))
    const now = r.about === 'mail' ? mail(run.sent.find((s) => s.id === r.ref)!) : r.about === 'answer' ? answer(read.find((m) => m.id === r.ref)!) : label(r.ref)
    const seen = [
      ...run.picks.filter((p) => p.picture !== r.ref && story.sets[p.set].type === 'picture').slice(-6).map((p) => label(p.picture)),
      ...sent.filter((s) => s.id !== r.ref).slice(-3).map(mail), ...read.filter((m) => m.id !== r.ref).slice(-2).map(answer),
    ]
    return { key: r.key, model: models.assistant, day: run.day, stage: `assistant-${run.day < 4 ? 'early' : run.day < 6 ? 'middle' : 'late'}`, now, seen, said: run.heard.slice(-8).flatMap((id) => textOf(run, id) ?? []) }
  }
  const textOf = (run: Run, id: string) => run.remarks?.find((r) => r.id === id)?.text ?? story.helper.lines.find((l) => l.id === id)?.text
  /** `text` is null if there is no line. */
  function said(run: Run, key: string, text: string | null): void {
    const r = run.remarks?.find((x) => x.key === key)
    if (!r || r.text || r.failed) return
    if (text && isFresh(run, r) && !run.clockedOut && !run.ending) r.text = text
    else r.failed = true
  }

  return { notice, waiting, open, recent, ask, said }
}

/** What the model is told: who it is, then what has happened. */
export function remarkPrompt(prompts: Record<string, string>, { stage, day, now, seen, said }: RemarkAsk): { system: string; message: string } {
  return {
    system: [prompts.assistant, prompts[stage]].join('\n\n'),
    message: [
      `It is workday number ${day}.`,
      ...(seen.length ? [`What you remember, the oldest of each kind first:\n\n${seen.join('\n---\n')}`] : []),
      ...(said.length ? [`What you have said lately:\n\n${said.map((s) => `- ${s}`).join('\n')}`] : []),
      `This has just happened:\n\n${now}`,
      'Say your line, and nothing else.',
    ].join('\n\n'),
  }
}

/** Help, rules, and everything else that belongs to the script. */
const NOT_ITS_JOB = /\b(scores?|points?|correct\w*|(right|wrong|best) (line|answer|one|label)|notices?|trainings?|rules?|fired|passwords?|passphrase|commands?|terminal|connect|clock(ed)? out|click|press|(take|pick|choose|try) (the|that|this)|you (should|must|have to|need to)|be careful|watch out|don't (trust|write|tell))\b/i
const SOMEBODY_ELSE = /\b(this is|it's|i'm|i am) (nev|bett|ruta|colm|wendy|gordon|dunstan|marlow)\b|\bnev (again|here)\b/i

/** Tidies a line. Null if it can't be said. `tidy` and `isStrange` are the same ones as for the mails. */
export function checkRemark(raw: string, { said }: Pick<RemarkAsk, 'said'>, tidy: (s: string) => string, isStrange: (s: string) => boolean): string | null {
  const text = tidy(raw).replace(/\s+/g, ' ').replace(/^"(.*)"$/, '$1').trim(), flat = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
  if (text.length < 8 || text.length > 160 || /[^\x20-\x7e]/.test(text) || isStrange(text)) return null
  if (/@|https?:|www\.|\d{4}/i.test(text) || NOT_ITS_JOB.test(text) || SOMEBODY_ELSE.test(text)) return null
  return said.some((s) => flat(s) === flat(text)) ? null : text
}
