// What happens, day by day. Spoilers. Only the server reads this.
import { loadContent } from './content.ts'
import type { Story } from './engine.ts'

export const story: Story = {
  ...loadContent(),
  days: { 1: 'day1' },
  states: {
    day1: {
      day: 1,
      enter: [{ mail: 'welcome' }],
      clockOut: [{ read: 'welcome' }],
      blocked: 'You have unread mail.',
    },
  },
  notices: ['warning1', 'warning2'],
  // Ten wrong answers in a row cost half the score, and one good set wins most of it back.
  rules: { right: 2, wrong: -5, noticeBelow: 70, promotedAt: 70 },
}
