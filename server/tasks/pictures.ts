// Pictures: one of four lines fits. Some labels can't be corrected, and that is what holds people.
import type { Work } from '../../shared/types.ts'
import type { createMoods } from '../moods.ts'
import { saidIn, type Pick, type Run } from '../types.ts'
import { options } from './draw.ts'
import { marked, type Kind, type SetOf, type TaskOf, type Tools } from './kind.ts'
import { ownAll } from './own.ts'

type PictureSet = SetOf<'picture'>
type SetTask = TaskOf<'picture'>

export function createPictures({ story, holds }: Tools, { moodAt, rank, feelsLike }: ReturnType<typeof createMoods>) {
  const pictureSets = Object.values(story.sets).filter((s) => s.type === 'picture')
  const imageTasks = Object.values(story.sets).flatMap((s) => s.type === 'image' ? s.tasks : [])
  const picksIn = (run: Run, set: PictureSet) => run.picks.filter((p) => p.set === set.id)
  const taskOf = (set: PictureSet, picture: string | undefined) => set.tasks.find((t) => t.picture === picture)

  /** Whether the label the player gave can't be corrected. In a `single` set only the first one of those holds. */
  function isHeld(run: Run, picture: string): boolean {
    const set = story.sets[run.picks.find((p) => p.picture === picture)?.set ?? '']
    if (set?.type !== 'picture') return false
    const stuck = picksIn(run, set).filter((p) => taskOf(set, p.picture)?.stays?.includes(p.description)).map((p) => p.picture)
    return set.single ? stuck[0] === picture : stuck.includes(picture)
  }
  /** How many times the player has said somebody's name where it counts. */
  const named = (run: Run, person: string) => run.picks.filter((p) => { const set = story.sets[p.set]; return set?.type === 'picture' && taskOf(set, p.picture)?.names?.[saidIn(p)] === person }).length
    + imageTasks.filter((t) => t.names?.[run.choices[t.id]] === person).length
  /** After somebody's name was said: what it did to them, by how often it was said until now. */
  function stirred(run: Run, person: string | undefined): { moved?: string } {
    const all = person && story.stirs?.[person]
    return all ? { moved: all[Math.min(named(run, person), all.length) - 1] } : {}
  }
  /** It goes by what was done before the picture, so it doesn't change under the player's own label. */
  function lookOf(run: Run, t: SetTask) {
    if (!t.looks) return undefined
    const at = run.picks.findIndex((p) => p.picture === t.picture), before = at < 0 ? run : { ...run, picks: run.picks.slice(0, at) }
    return t.looks.find((l) => holds(before, l.when))
  }
  /** The descriptions of a picture. One that came back remembers what the player said about it. */
  function texts(run: Run, t: SetTask): Record<string, string> {
    // Asked again: the lines as they were the first time.
    const old = t.from && !t.echo && pictureSets.flatMap((s) => s.tasks).find((o) => o.picture === t.from)
    if (old) return texts(run, old)
    const before = t.from && run.picks.find((p) => p.picture === t.from)?.description, echo = before && t.echo?.[before]
    const other = t.instead?.find((x) => holds(run, 'held' in x ? { held: x.held } : { picked: x.picked, as: x.as }))
    const look = lookOf(run, t)
    if (look?.descriptions) return ownAll(run, look.descriptions)
    return ownAll(run, other ? other.descriptions : echo ? { ...t.descriptions, [t.right[0]]: echo } : t.descriptions)
  }
  /** Which line the player would take, by what they have taken so far. Whoever stays the same is known after two pictures, whoever changes every time is not. */
  function habitOf(run: Run, set: PictureSet, picture: string): string {
    const old = run.picks.filter((p) => p.set !== set.id), good = (from: number, to: number) => old.filter((p) => p.day >= from && p.day <= to).map((p) => isRight(run, p))
    const share = (all: boolean[]) => all.filter(Boolean).length / (all.length || 1)
    const first = old.filter((p) => isHeld(run, p.picture)).length > 1 ? 'c' : share(good(5, 7)) >= .8 ? 'd' : share(good(1, 2)) < .8 ? 'b' : 'a'
    const at = run.picks.findIndex((p) => p.set === set.id && p.picture === picture), today = (at < 0 ? run.picks : run.picks.slice(0, at)).filter((p) => p.set === set.id)
    const weight: Record<string, number> = { [first]: 1.5 }
    today.forEach((p, i) => { weight[p.description] = (weight[p.description] ?? 0) + (i === today.length - 1 ? 1.6 : 1) })
    return Object.keys(weight).sort((a, b) => weight[b] - weight[a])[0]
  }
  const wanted = (run: Run, set: PictureSet, t: SetTask): string[] => set.guesses ? [habitOf(run, set, t.picture)] : set.recalls ? [run.picks.find((p) => p.picture === t.from)?.description ?? 'a'] : t.right
  function isRight(run: Run, p: Pick): boolean {
    const set = story.sets[p.set], task = set?.type === 'picture' && taskOf(set, p.picture)
    return !!task && wanted(run, set, task).includes(p.description)
  }
  /** What it had written down about the last picture, on level 4. */
  function guessed(run: Run, set: PictureSet): Work['guessed'] {
    const picks = picksIn(run, set), last = picks.at(-1)
    if (!set.guesses || !last) return null
    const id = habitOf(run, set, last.picture)
    return { text: texts(run, taskOf(set, last.picture)!)[id], same: id === last.description, why: set.guesses[id], known: picks.filter((p) => isRight(run, p)).length }
  }
  /** From day 3 on a wrong label is put right in front of the player, so that they can learn what is wanted. */
  function corrected(run: Run, set: PictureSet): Work['corrected'] {
    if (!set.corrects) return null
    const pick = picksIn(run, set).at(-1), task = taskOf(set, pick?.picture)
    if (!pick || !task) return null
    const said = texts(run, task)
    if (run.spared === pick.picture) return { text: said[pick.description], stuck: false, full: false, left: true }
    if (isRight(run, pick)) return null
    if (isHeld(run, pick.picture)) return { text: said[pick.description], stuck: true, full: false }
    const { mercy } = story, minds = mercy?.day === run.day && moodAt(run, mercy.person) <= rank(mercy.person, mercy.grudge)
    return { text: said[wanted(run, set, task)[0]], stuck: false, full: !!task.stays?.includes(pick.description), ...(minds && { sigh: picksIn(run, set).filter((p) => !isRight(run, p)).length > 1 ? 2 as const : 1 as const }), ...stirred(run, task.names?.[pick.description]) }
  }
  /** The same for the whole set, for the squares above the picture. At 100% it is the only sign that a label was right. */
  const marks = (run: Run, set: PictureSet): Work['marks'] => set.corrects ? picksIn(run, set).map((p) => isRight(run, p) || run.spared === p.picture ? 'kept' : isHeld(run, p.picture) ? 'stuck' : 'changed') : null
  /** The line the player gave to a picture, in words. */
  function picked(run: Run, picture: string): string {
    const pick = run.picks.find((p) => p.picture === picture), set = pick && story.sets[pick.set]
    return set?.type === 'picture' ? texts(run, taskOf(set, picture)!)[pick!.description] : ''
  }

  /** The line that is wanted for a picture of an open set, in words. */
  const answerTo = (run: Run, set: PictureSet, t: SetTask) => texts(run, t)[wanted(run, set, t)[0]]
  /** All lines of a picture, in words. */
  function linesOf(run: Run, picture: string): string[] {
    const set = pictureSets.find((s) => taskOf(s, picture))
    return set ? Object.values(texts(run, taskOf(set, picture)!)) : []
  }
  /** What suits whoever has taken over, said with the same certainty. */
  function lieTo(run: Run, set: PictureSet, t: SetTask): string {
    const said = texts(run, t), right = wanted(run, set, t)
    return said[t.lie ?? Object.keys(said).find((d) => !right.includes(d))!]
  }
  /** Puts today's last wrong label right, on paper and for the score. Null if there is none. */
  function mend(run: Run): { before: string; after: string } | null {
    const pick = run.picks.findLast((p) => p.day === run.day && !isRight(run, p) && !isHeld(run, p.picture) && run.spared !== p.picture), set = pick && story.sets[pick.set]
    if (!pick || set?.type !== 'picture') return null
    const t = taskOf(set, pick.picture)!, before = texts(run, t)[pick.description]
    pick.was = pick.description
    pick.description = wanted(run, set, t)[0]
    return { before, after: texts(run, t)[pick.description] }
  }

  const kind: Kind<'picture'> = {
    inGame: (_, set) => set,
    isDone: (run, set, t) => run.picks.some((p) => p.set === set.id && p.picture === t.picture),
    show: (run, set, t, employee) => ({ type: 'picture', picture: t.picture, ...((lookOf(run, t) ?? t).photo && { photo: (lookOf(run, t) ?? t).photo }), again: !!set.recalls, alt: lookOf(run, t)?.alt ?? t.alt ?? story.pictures[t.picture], options: options(employee + t.picture, texts(run, t)) }),
    act(run, a, find) {
      const now = a.type === 'pick' && find(a.picture)
      if (!now || !Object.hasOwn(now.task.descriptions, a.description)) return null
      const pick: Pick = { day: run.day, set: now.set.id, picture: a.picture, description: a.description }, { mercy } = story
      run.picks.push(pick)
      const right = isRight(run, pick)
      if (!right && mercy?.day === run.day && !run.spared && !isHeld(run, pick.picture) && feelsLike(run, mercy.person, mercy.from)) { run.spared = pick.picture; return { points: 0, learned: 0 } }
      return marked(story, right)
    },
    after: (run, set) => ({ corrected: corrected(run, set), marks: marks(run, set), guessed: guessed(run, set) }),
  }
  return { kind, named, stirred, isHeld, isRight, picked, corrected, answerTo, lieTo, linesOf, mend }
}
