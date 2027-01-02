// What a model gets when it answers a mail: who it is, what they know today, how they feel about the player, and what has just been decided.
// Nothing here changes a run.
import { SIGNATURE, type Answer } from './answers.ts'
import { moodFacts } from './content.ts'
import type { createFavors } from './favors.ts'
import { talkOf, type createMoods } from './moods.ts'
import type { AttitudeStep } from '../shared/types.ts'
import type { Ask, Progress, Run, SavedSent, Story, Waiting } from './types.ts'

const ADDRESS = /[a-z0-9.]+@marlow\.corp/g
/** How many old answers a model sees. */
const EXAMPLES = 10
/** How many mails of the conversation the judge gets to see (Alex, 2027-01-01), and how much of each. */
const THREAD = 20, CONTEXT = 1000
/** Added to every question about a conversation. */
const ONLY_NEW = " Judge only the writer's new mail. The earlier mails only show what the writer is answering; do not judge them."
/** How many of the player's earlier mails a model sees, with the answers. Whoever makes up their own life has to see all of it, or it doesn't stay true. So does whoever takes over from them. */
const EARLIER = 8, WHOLE_LIFE = 60

type Needs = {
  /** The day somebody else took over the address. */
  replacedOn: (run: Run, person: string) => number | undefined
  fate: (run: Run, person: string) => 'here' | 'gone' | 'replaced'
  finished: (run: Run, set: string) => boolean
  /** The files with this person's scripted answers, the latest last. */
  voices: (run: Run, person: string) => string[]
  /** Puts the player's words into a mail of the story. */
  fill: (run: Run, text: string) => string
}

export function createBrief(story: Story, { requestsOf, standing, moodAt, feelings, requestFor, questionFor, slipping }: ReturnType<typeof createMoods>, favors: ReturnType<typeof createFavors>, { replacedOn, fate, finished, voices, fill }: Needs) {
  const moodNames = Object.entries(story.moods ?? {}).flatMap(([x, m]) => moodFacts(x, m)), isReplaced = (run: Run, person: string) => replacedOn(run, person) !== undefined

  /** Written from their address while somebody else had it. They are back now and never wrote that. */
  const byOther = (run: Run, person: string, m: { id: string; day?: number }) => { const b = run.back?.[person]; return !!b && (m.day ?? 0) >= b.since && Number(m.id.slice(1)) <= b.mails }

  /** For the instructions, not between the mails: there a player could write such a note, too. */
  function diary(run: Run, person: string, sent: SavedSent): string {
    const { address } = story.people[person], often = (n: number) => n === 1 ? 'one mail' : `${n} mails`
    return Array.from({ length: run.day }, (_, i) => i + 1).map((day) => {
      const first = run.mail.filter((m) => 'text' in m && m.day === day && story.mails[m.text].from === person && !byOther(run, person, m)).map((m) => `"${story.mails[(m as { text: string }).text].subject}"`)
      const theirs = run.sent.filter((s) => s.to === address && s.day === day && Number(s.id.slice(1)) <= Number(sent.id.slice(1))).length
      const you = first.length ? `you wrote first (${first.join(', ')}), and ` : ''
      return `- ${day === run.day ? 'Today' : `Day ${day}`}: ${you}${theirs ? `they wrote you ${often(theirs)}${day === sent.day ? ', with the one that you are answering now' : ''}` : day === run.day ? "they haven't written today" : "they didn't write to you"}.`
    }).join('\n')
  }

  /** For the judge: the last mails between the two, oldest first, and then the new one. "And this one?" or "A wasp sat on it." means nothing alone. Only mails that the player had read, and nothing that somebody else wrote from that address. */
  function thread(run: Run, person: string, sent: SavedSent, whole: string): string {
    const since = replacedOn(run, person) ?? 0, n = Number(sent.id.slice(1)), { address } = story.people[person], all: string[] = []
    const mine = run.sent.filter((s) => s.to === address && s.day >= since && Number(s.id.slice(1)) < n && !run.mail.some((m) => 're' in m && m.re === s.id && byOther(run, person, m)))
    const add = (who: string, body: string) => all.push(`${who}: ${body.length > CONTEXT ? `...${body.slice(-CONTEXT)}` : body}`)
    const upTo = (fits: (s: SavedSent) => boolean) => { while (mine.length && fits(mine[0])) add('The writer', mine.shift()!.body) }
    for (const m of run.mail) {
      if ('bounce' in m || !m.read || (m.day ?? 0) < since || (m.day ?? 0) > sent.day || byOther(run, person, m)) continue
      if ('text' in m) { if (story.mails[m.text].from === person) { upTo((s) => s.day < (m.day ?? 0)); add(person, fill(run, story.mails[m.text].body)) } }
      else if (m.from === person && Number(m.re.slice(1)) < n) { upTo((s) => Number(s.id.slice(1)) <= Number(m.re.slice(1))); add(person, m.body) }
    }
    upTo(() => true)
    const last = all.slice(-THREAD)
    return last.length ? `[Earlier mails between ${person} and the writer, oldest first]\n${last.join('\n---\n')}\n\n[The writer's new mail]\n${whole}` : whole
  }

  /** If this mail has moved them to another state, and nothing has moved them since. Nights are no news: the best feelings fade in every one. */
  function turned(run: Run, person: string, sent: string): string | undefined {
    const texts = story.moods?.[person]?.turned
    if (!texts) return
    const steps: AttitudeStep[] = [], at = moodAt(run, person, run.day, (s) => steps.push(s)), step = steps.findLast((s) => s.from !== s.to)
    return step?.sent === sent ? texts[step.to > step.from ? 'up' : 'down'][story.moods![person].states[at].id] : undefined
  }

  /** What the model gets. */
  return function brief(p: Progress, w: Waiting): Ask {
    const { run } = p, { from: person, re } = w.mail, sent = run.sent.find((s) => s.id === re)!, isNew = isReplaced(run, person), voice = isNew ? `${person}-new` : person
    const since = replacedOn(run, person), mood = isNew ? undefined : story.moods?.[person], open = mood && requestFor(run, person, sent), asks = mood && questionFor(run, person, sent), here = mood && requestsOf(run, person).find((r) => r.day <= sent.day && sent.day <= (r.until ?? r.day))
    // Nobody has judged this mail (yet), so what the script made of it isn't worth telling.
    const said = here && run.verdicts.findIndex((v) => v.request === here.id && v.sent === re), done = said !== undefined && said >= 0 ? { answer: run.verdicts[said].answer, times: standing(run, here!, run.verdicts.slice(0, said + 1))!.times } : undefined
    const unsure = open || done ? Object.values(here!.signals ?? {}) : [], react = done && here!.motive.answers[done.answer]?.now
    const news = done ? [Array.isArray(react) ? react[Math.min(done.times, react.length) - 1] : react, here!.now?.[done.answer]].filter(Boolean).join(' ') : ''
    // A block that moves the story is no example: a model that likes it would say it when nothing has happened.
    // How they were spoken to, and what became of what the player asked for.
    const wish = favors.told(run, person, sent.id), small = run.verdicts.find((v) => v.sent === re && v.request === talkOf(person)), tone = small && mood?.talk?.answers[small.answer]?.now, turn = mood && turned(run, person, re)
    const felt = feelings(run), inMood = (a: Answer) => a.needs.every((n) => !moodNames.includes(n.replace('-', '')) || felt.includes(n.replace('-', '')) !== n.startsWith('-'))
    const known = voices(run, person).slice(-1).flatMap((f) => story.answers[f]).filter((a) => a.kind !== 'always' && !a.signals.length && inMood(a)), all = Object.values(story.answers).flat().filter((a) => w.mail.said.includes(a.id))
    // The mail was for somebody else, who didn't get to answer it. Whoever has a life of their own gets no notes, except where the player needs certain words (Ruta's two lines for the bus stop).
    const alive = !!story.alive?.[voice], now = since && sent.day < since ? [] : all.filter((a) => inMood(a) && (!alive || a.signals.length > 0 && a.must.length > 0) && !a.signals.some((s) => unsure.includes(s) || !run.signals.includes(s)))
    // For what the character knows: signals, finished sets, and what became of people. What this mail sets off hasn't happened yet for them.
    const facts = [...felt, ...(run.routed ?? []).map((r) => `${r.person}_routed`),
      // Colm passes names on, and the next morning everybody hears about it.
      ...(run.names?.some((x) => x.to === 'colm' && x.day < run.day) || run.mail.some((m) => 'text' in m && m.text === 'everybody') ? ['notice_out'] : []), ...run.mail.flatMap((m) => 'text' in m ? [`got_${m.text}`] : []), ...run.signals.filter((x) => !now.some((a) => a.signals.includes(x))), ...Object.keys(story.sets).filter((id) => finished(run, id)).map((id) => `done_${id}`), ...run.sets.filter((id) => !finished(run, id)).map((id) => `todo_${id}`), ...Object.keys(story.people).filter((x) => fate(run, x) !== 'here').map((x) => `${x}_${fate(run, x)}`)]
    const knows = (story.knows?.[story.as?.[voice] ?? voice] ?? []).filter((f) => f.from <= run.day && run.day <= f.to && f.needs.every((n) => n.startsWith('-') ? !facts.includes(n.slice(1)) : facts.includes(n))).map((f) => fill(run, f.text))
    if (mood) for (const r of requestsOf(run, person)) knows.push(`${r.day === run.day ? 'Today' : `On day ${r.day}`} ${r.motive.line.replace('{asked}', r.text)} ${r.motive.answers[standing(run, r)?.answer ?? '']?.knows ?? r.motive.open[r.day === run.day ? 0 : 1]}`.trim())
    if (wish?.unsure) knows.push(wish.unsure)
    // The subject of a reply is somebody else's words.
    const whole = /^(re:|\(no subject\)$)/i.test(sent.subject) ? sent.body : `${sent.subject}\n\n${sent.body}`
    const evidence = story.edition && (asks || wish?.question) ? thread(run, person, sent, whole) : whole, rule = evidence === whole ? '' : ONLY_NEW
    const earlier = run.sent.filter((s) => s.to === sent.to && s.id !== re && Number(s.id.slice(1)) < Number(re.slice(1)) && !run.mail.some((m) => 're' in m && m.re === s.id && byOther(run, person, m))).slice(story.alive?.[person] ? -WHOLE_LIFE : -EARLIER)
    // Mails the story sent count as said, too.
    const letters = run.mail.filter((m) => 'text' in m && story.mails[m.text].from === person && !byOther(run, person, m) && !(since && (story.replacedWhen?.[person] || m.day! < since))).slice(-2).map((m) => fill(run, story.mails[(m as { text: string }).text].body))
    return {
      key: sent.key, turn: w.turn!, model: p.models![voice], name: story.people[person].name.split(' ')[0], voice: story.as?.[voice] ?? voice, day: run.day, met: earlier.length > 0,
      ...(story.edition && { days: diary(run, person, sent) }),
      mails: [
        ...earlier.flatMap((s) => { const back = run.mail.find((m) => 're' in m && m.re === s.id); return [{ mine: true, text: s.body }, ...(back && 'body' in back ? [{ mine: false, text: back.body }] : [])] }),
        { mine: true, text: whole },
      ],
      knows,
      // Only for the voice, so a few from all over the list are enough.
      examples: alive ? [] : [...letters, ...known.filter((_, i) => i % Math.ceil(known.length / EXAMPLES) === 0).map((a) => fill(run, a.body))],
      // What has just been decided is worth more than a guess by a few words.
      say: wish?.news ? [] : now.filter((a) => a.kind !== 'default' && a.kind !== 'always' && !a.signals.length).map((a) => fill(run, a.body.replace(SIGNATURE, ''))),
      moves: [...(news ? [news] : now.filter((a) => a.signals.length > 0).map((a) => a.body.replace(SIGNATURE, ''))), ...(tone && !alive ? [tone] : []), ...(wish?.news ? [wish.news] : [])],
      ...(mood && { mood: [mood.states[moodAt(run, person)].tells, ...(slipping(run, person) ? [mood.fear!.tells] : [])].join('\n\n') }),
      ...(turn && { turned: turn }),
      ...(asks && { question: { mail: evidence, ...asks, text: asks.text + rule } }),
      ...(wish?.question && { wish: { mail: evidence, ...wish.question, text: wish.question.text + rule, ...(story.edition && { second: true as const }) } }),
      must: [...now.flatMap((a) => a.must.map((m) => fill(run, m))), ...(wish?.address ? [wish.address] : [])],
      ...(wish?.hint && { hint: wish.hint }),
      ...(alive && { alive: { letters, ...(tone && { lands: tone }), still: earlier.length % 3 === 2 && !now.length } }),
      // The new boss never has enough.
      last: !mood?.talk && !(isNew && story.impostors?.[person]) && now.some((a) => a.kind === 'always'),
      addresses: [...run.addresses, ...knows.flatMap((k) => k.match(ADDRESS) ?? []), ...now.flatMap((a) => a.must.filter((m) => m.includes('@'))), ...(wish?.address ? [wish.address] : [])],
    }
  }
}
