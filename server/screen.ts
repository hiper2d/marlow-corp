// The white page: the portal doesn't load, and behind it is a machine that keeps letters. Days 7 to 9 of the first version.
import { answer as machine, isWord } from './terminal.ts'
import type { Progress, Run, Story } from './types.ts'

type Needs = { isGone: (run: Run, person: string) => boolean; isReplaced: (run: Run, person: string) => boolean; signal: (p: Progress, name: string) => void }

/** What happens to a line that was typed while the portal isn't there. */
export function createScreen(story: Story, { isGone, isReplaced, signal }: Needs) {
  /** Who is kept in the machine: everybody who is gone, or somebody else by now. Bett said so herself, on day 5. */
  function kept(run: Run): [string, number][] {
    const file = (id: string) => { const [first, last] = story.people[id].name.split(' '); return `${last} ${first[0]}` }
    const lost = Object.keys(story.people).filter((id) => isGone(run, id) || isReplaced(run, id))
    return [...story.kept ?? [], ...lost].map((id): [string, number] => [file(id), 1 + run.mail.filter((m) => ('text' in m ? story.mails[m.text].from : 're' in m ? m.from : '') === id).length])
  }
  return function type(p: Progress, line: string): void {
    const { run } = p, screen = run.screen
    if (!screen) return
    // On the white page nothing answers, whatever is typed, except for one word.
    if (!screen.open) { if (/^\W*open\W*$/i.test(line)) { run.screen = { open: true, lines: ['bureau', 'Everything is where it was.', 'list, count, close'] }; signal(p, 'opened') } else { const tries = (screen.tries ?? 0) + 1; run.screen = { open: false, lines: tries < 3 ? [] : ['There is a page about this in Training, at the bottom of the list.'], tries } } return }
    // It learns from the second time, as Pike says.
    if (isWord(line)) {
      const again = run.signals.includes('typedWord')
      run.screen = { open: true, lines: [...screen.lines, `> ${line}`, again ? 'Thank you. We have it now.' : 'We do not know that word. Could you write it again, please?'].slice(-40) }
      return signal(p, again ? 'taughtWord' : 'typedWord')
    }
    const said = machine({ employee: 'YOU', kept: kept(run), answered: run.signals.includes('answeredLetter') }, line)
    if (said) run.screen = { open: true, lines: [...screen.lines, `> ${line}`, ...said].slice(-40) }
    else delete run.screen
  }
}
