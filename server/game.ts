import type { Action, Mail, View } from '../shared/types.ts'

export type Save = { employee: string; password: string; day: number; clockedOut: boolean; mail: Mail[] }

export function newSave(employee: string, password: string): Save {
  return {
    employee, password, day: 1, clockedOut: false,
    mail: [{
      id: 'm1', from: 'Gordon Teague', address: 'teague.g@marlow.corp', subject: 'Welcome', read: false,
      body: `Hello,

Welcome to Marlow Corp. I'm Gordon. I'm your manager, though mostly you won't notice.

The work is simple. You get a picture and four descriptions, and you pick the one that fits. Ten pictures make a set. Go with your first thought, that's usually what we're after.

Your first set isn't quite ready. That's on our side, not yours. Have a look around the portal, it won't take long, and clock out when you're done.

We're glad somebody took the position.

Gordon Teague
Labeling`,
    }],
  }
}

const clockOutBlocked = (s: Save) => (s.mail.some((m) => !m.read) ? 'You have unread mail.' : null)

export function act(s: Save, a: Action): void {
  if (a.type === 'readMail') {
    const mail = s.mail.find((m) => m.id === a.id)
    if (mail) mail.read = true
  } else if (a.type === 'clockOut') {
    if (!clockOutBlocked(s)) s.clockedOut = true
  } else if (a.type === 'clockIn') {
    // There is no second day yet, so this returns to the same one.
    s.clockedOut = false
  }
}

export function viewOf(s: Save): View {
  return {
    employee: s.employee, day: s.day, clockedOut: s.clockedOut, clockOutBlocked: clockOutBlocked(s),
    mail: s.mail.map(({ id, from, address, subject, body, read }) => ({ id, from, address, subject, body, read })),
  }
}
