// What people do for a player they like: change a label, lift the score, lose the notices, give an address or a hint (`favors` in content/next/moods.json).
// The judge says what a mail asks for. Whether it happens is decided here, and the model only tells the player.
import type { Favors } from './content.ts'
import type { Question } from './judge.ts'
import type { createMoods } from './moods.ts'
import type { createTasks } from './tasks/index.ts'
import type { Ask, Run, SavedSent, Story, Wish } from './types.ts'

/** What Wendy adds to the score at once. */
const LIFT = 15
const NONE = 'none', REASON = 'reason'

type Needs = {
  score: (run: Run, change: number) => void
  best: (run: Run) => number
  /** Whether this person would answer a mail by now. */
  voiced: (run: Run, person: string) => boolean
  /** The day somebody else took over the address. */
  replacedOn: (run: Run, person: string) => number | undefined
}

export function createFavors(story: Story, { moodAt, rank }: ReturnType<typeof createMoods>, tasks: ReturnType<typeof createTasks>, { score, best, voiced, replacedOn }: Needs) {
  const replaced = (run: Run, person: string) => replacedOn(run, person) !== undefined
  const of = (run: Run, person: string): Favors | undefined => replaced(run, person) ? story.impostors?.[person] ?? story.impostor : story.moods?.[person]?.favors
  /** Whoever took over an address keeps no promise from before: an old mail that is still unanswered is read again, by them. */
  const wishes = (run: Run, person: string) => (run.wishes ?? []).filter((w) => w.person === person && w.day >= (replacedOn(run, person) ?? 0))
  /** What they wanted to hear a reason for today, before this mail. */
  function pending(run: Run, person: string, sent: string): string | undefined {
    const last = wishes(run, person).findLast((w) => w.day === run.day && w.outcome !== 'none' && w.sent !== sent)
    return last?.outcome === 'why' ? last.wish : undefined
  }

  /** Does it, and says what was done in words. Null: there is nothing to do. */
  function grant(run: Run, wish: Favors['wishes'][string], sent: SavedSent): string | null {
    if (wish.does === 'label') {
      const done = tasks.pictures.mend(run)
      if (done) score(run, story.rules.right - story.rules.wrong)
      return done && `"${done.before}" is now "${done.after}"`
    }
    if (wish.does === 'score') {
      if (run.quality >= best(run)) return null
      const before = run.quality
      score(run, LIFT)
      return `from ${before} to ${run.quality}`
    }
    if (wish.does === 'notices') {
      const n = run.notices
      run.notices = 0
      return n ? String(n) : null
    }
    if (wish.does === 'address') {
      const text = `${sent.subject} ${sent.body}`, here = (wish.who ?? []).filter((x) => voiced(run, x) && run.day >= (wish.later?.[x] ?? 1))
      const named = here.find((x) => story.people[x].name.split(' ').some((n) => new RegExp(`\\b${n}\\b`, 'i').test(text)))
      // Nobody may write a name, so "the one with the radio" has to do.
      const meant = here.find((x) => story.names?.known[x]?.some((w) => text.toLowerCase().includes(w)))
      // "I write with Ruta. Who else is there?" doesn't ask for Ruta.
      const who = (/\b(else|other|others|another|besides|except)\b/i.test(text) ? undefined : named ?? meant) ?? here.find((x) => !run.addresses.includes(story.people[x].address))
      return who ? `${story.people[who].name}, ${story.people[who].address}` : null
    }
    const open = tasks.currentTasks(run).find((t) => t.type === 'picture'), set = open && tasks.setOf(run, open.set)
    return open?.type === 'picture' && set?.type === 'picture' ? tasks.pictures[wish.does === 'lie' ? 'lieTo' : 'answerTo'](run, set, open.task) : null
  }

  /** `before`: how they felt before this mail. Whoever flatters and asks in one breath has to ask again, and whoever is rude has lost it at once. */
  function decide(run: Run, person: string, sent: SavedSent, said: string, before: number): void {
    // Whoever only gives the reason still means what they asked for.
    const favors = of(run, person), wish = said === REASON ? pending(run, person, sent.id) ?? NONE : said, asked = favors?.wishes[wish]
    if (!favors || wishes(run, person).some((w) => w.sent === sent.id) || wish !== NONE && !asked) return
    const open = asked?.does === 'hint' || asked?.does === 'lie' ? tasks.currentTasks(run).find((t) => t.type === 'picture') : undefined, picture = open?.type === 'picture' ? open.task.picture : undefined
    const note = (outcome: Wish['outcome'], what?: string) => { run.wishes = [...run.wishes ?? [], { person, wish, sent: sent.id, day: run.day, outcome, ...(what && { what, ...(picture && { picture }) }) }] }
    if (!asked) return note('none')
    if (replaced(run, person)) {
      // No mood, no reason, no limit. That is how one can tell.
      const what = grant(run, asked, sent)
      return note(what ? 'given' : 'nothing', what ?? undefined)
    }
    const at = Math.min(before, moodAt(run, person)), today = wishes(run, person).filter((w) => w.day === run.day), given = today.filter((w) => w.outcome === 'given')
    if (at < rank(person, asked.from ?? favors.from)) return note('cold')
    const friend = at === story.moods![person].states.length - 1
    if (friend ? asked.once && given.some((w) => w.wish === wish) : given.length) return note('spent')
    // Whoever asks for the same thing again has said why, or that they mean it.
    if (favors.why && !friend && pending(run, person, sent.id) !== wish) return note('why')
    const what = grant(run, asked, sent)
    note(what ? 'given' : 'nothing', what ?? undefined)
  }

  /** For the model that answers this mail: what became of the wish in it, or what the judge has to be asked. */
  function told(run: Run, person: string, sent: string): { news?: string; address?: string; unsure?: string; hint?: Ask['hint']; question?: Omit<Question, 'mail'> } | undefined {
    const favors = of(run, person), w = wishes(run, person).find((x) => x.sent === sent)
    if (!favors) return
    if (!w) return { unsure: favors.unsure, question: { text: favors.judge, answers: { ...Object.fromEntries(Object.entries(favors.wishes).map(([id, x]) => [id, x.means])), ...(favors.reason && pending(run, person, sent) && { [REASON]: favors.reason }), [NONE]: 'Anything else. They only talk, ask a question, or ask for something that is not on this list.' } } }
    if (w.outcome === 'none') return {}
    const wish = favors.wishes[w.wish], news = { given: wish.given.replace('{what}', () => w.what ?? ''), nothing: wish.nothing, why: favors.why, spent: favors.spent, cold: wish.cold ?? favors.cold }[w.outcome]
    const hint = w.what && w.picture ? { line: w.what, others: tasks.pictures.linesOf(run, w.picture).filter((l) => l !== w.what) } : undefined
    // Somebody who does one a day says so when they do it, and not only when the second one is refused.
    const limited = w.outcome === 'given' && favors.limit && moodAt(run, person) < story.moods![person].states.length - 1 ? `${news} ${favors.limit}` : news
    return { news: limited, hint, address: w.outcome === 'given' && wish.does === 'address' ? w.what!.split(', ')[1] : undefined }
  }
  return { decide, told }
}
