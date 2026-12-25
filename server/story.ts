// What happens, day by day. Spoilers. Only the server reads this.
import { loadContent } from './content.ts'
import type { Story } from './engine.ts'

export const story: Story = {
  ...loadContent(),
  days: { 1: 'day1' },
  states: {
    day1: {
      day: 1,
      enter: [{ mail: 'forms' }, { mail: 'welcome' }, { train: 'welcome' }, { assign: 'set01' }],
      next: [{ when: { setDone: 'set01' }, to: 'day1done' }],
      clockOut: [],
      blocked: 'Your set is not finished.',
    },
    day1done: {
      day: 1,
      enter: [{ mail: 'firstset' }],
      clockOut: [{ all: [{ read: 'welcome' }, { read: 'forms' }, { read: 'firstset' }] }],
      blocked: 'You have unread mail.',
    },
  },
  notices: ['warning1', 'warning2'],
  voices: { 1: { gordon: 'gordon-1', wendy: 'wendy-1', bett: 'bett-1' } },
  // Ten wrong answers in a row cost half the score, and one good set wins most of it back.
  rules: { right: 2, wrong: -5, mail: 1, startled: -3, noticeBelow: 70, promotedAt: 70 },
  pool: ['lights'],
}
