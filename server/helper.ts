// The assistant in the corner: when it may speak, and what it says.
import type { View } from '../shared/types.ts'
import type { LightsSet } from './content.ts'
import type { createMoods } from './moods.ts'
import type { createTasks } from './tasks/index.ts'
import { lying } from './tasks/lights.ts'
import type { Remark, Run, SavedSent, Story } from './types.ts'

type Rest = {
  finished: (run: Run, id: string) => boolean
  /** How much is finished today. */
  worked: (run: Run) => number
  canClockOut: (run: Run) => boolean
  replacedOn: (run: Run, person: string) => number | undefined
  isGone: (run: Run, person: string) => boolean
  /** The line of its own that it has to say now. */
  remark: (run: Run) => Remark | undefined
  /** One that the player has read, as long as they still know what it was about. */
  recent: (run: Run, id: string) => Remark | undefined
}

export function createHelper(story: Story, { feelsLike }: ReturnType<typeof createMoods>, tasks: ReturnType<typeof createTasks>, { finished, worked, canClockOut, replacedOn, isGone, remark, recent }: Rest) {
  const { setOf, doneIn, currentTasks } = tasks, { isRight, corrected } = tasks.pictures
  const isReplaced = (run: Run, person: string) => replacedOn(run, person) !== undefined

  /** The moments the assistant can speak at. */
  function moments(run: Run): Record<string, boolean> {
    const pick = run.picks.at(-1), set = pick && story.sets[pick.set], open = currentTasks(run)
    const labels = run.sets.map((id) => story.sets[id]).map((s) => s.type === 'picture' ? corrected(run, s) : null)
    // It has no address, but it reads what comes back.
    const toIt = (s: SavedSent) => /^(assistant|helper|parrot)@/.test(s.to)
    const seen = (type: string) => open.some((t) => t.type === type && doneIn(run, setOf(run, t.set)) === 0)
    return {
      // Until the player has done something today.
      start: worked(run) === 0 && !run.mail.some((m) => m.read && run.day === 1),
      training: !!run.training, firstPicture: !run.training && !run.picks.length, shaped: pick?.picture === story.helper.shapedBy,
      wrong: !!pick && pick.day === run.day && set?.type === 'picture' && !isRight(run, pick) && run.spared !== pick.picture,
      waiting: run.waiting.length > 0 && open.length > 0, bounced: run.mail.some((m) => 'bounce' in m && m.day === run.day && !run.sent.some((s) => s.id === m.bounce && toIt(s))), setDone: run.sets.some((id) => finished(run, id)), addresses: run.addresses.length >= 3,
      canLeave: canClockOut(run), notice: run.notices > 0, lights: open.some((t) => t.type === 'lights' && !!run.floors[t.task.id]), sentence: seen('sentence') && !open.some((t) => t.type !== 'sentence' && doneIn(run, setOf(run, t.set)) > 0),
      wroteToIt: run.sent.some(toIt), neverWrote: !run.sent.length, wrote: run.sent.length > 0 && !run.sent.some(toIt), newBett: Object.keys(story.people).some((p) => isReplaced(run, p) && run.mail.some((m) => m.read && (m.day ?? 0) >= replacedOn(run, p)! && 'text' in m && story.mails[m.text].from === p)),
      stuck: labels.some((l) => l?.stuck), full: labels.some((l) => l?.full), opened: run.signals.includes('opened') && !run.screen,
      // The only signs there are that writing teaches it.
      known: run.sent.length > 0 && run.closeness >= story.rules.promotedAt * .55, nearlyKnown: run.closeness >= story.rules.promotedAt * .8, gone: Object.keys(story.gone).some((x) => run.addresses.includes(story.people[x].address) && isGone(run, x)),
      fell: open.some((t) => t.type === 'lights' && lying(run, setOf(run, t.set) as LightsSet, t.task) !== null),
    }
  }
  /** Somebody uses the assistant to say which line to take. */
  function whisper(run: Run, heard = false) {
    for (const t of run.training ? [] : currentTasks(run)) {
      const w = t.type === 'picture' && story.whispers?.find((x) => x.picture === t.task.picture && run.heard.includes(x.id) === heard && (!x.person || !isReplaced(run, x.person) && feelsLike(run, x.person, x.from!))), set = setOf(run, t.set)
      if (w && t.type === 'picture' && set.type === 'picture') return { id: w.id, text: (w.first && !story.whispers!.some((x) => x !== w && run.heard.includes(x.id)) ? w.first : w.text).replace('{line}', () => tasks.pictures[w.lie ? 'lieTo' : 'answerTo'](run, set, t.task)), important: true as const }
    }
  }
  /** What was written for this moment. */
  function scripted(run: Run, now = moments(run)) {
    const lines = story.helper.lines.filter((l) => (l.day ?? run.day) === run.day && now[l.when] && !run.heard.includes(l.id))
    // What matters doesn't wait behind small talk, or a player who has told it to be quiet would never get to hear it.
    return whisper(run) ?? lines.find((l) => l.important) ?? lines[0]
  }
  function helper(run: Run): View['helper'] {
    const now = moments(run), n = run.sent.length, line: { id: string; text?: string; important?: true } | undefined = scripted(run, now) ?? remark(run)
    const say = (text: string) => text.replace('{mails}', n === 1 ? 'one mail' : `${n} mails`)
    // A line for the open picture first. Of the others only today's: a good morning from yesterday helps nobody. The one of day 1 only says that the score went down, the later ones say what is wanted.
    const last = whisper(run, true)?.text ?? run.heard.map((id) => recent(run, id) ?? story.helper.lines.find((l) => l.id === id && l.day === run.day && (l.id !== 'wrong' || now.wrong))).findLast((l) => l)?.text ?? story.helper.idle
    return {
      again: say(last),
      shape: run.picks.find((p) => p.picture === story.helper.shapedBy)?.description ?? null,
      line: line ? { id: line.id, text: say(line.text!), important: !!line.important } : null,
    }
  }

  return { moments, helper, scripted }
}
