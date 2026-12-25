// What comes back when nobody has that address. Written here and not in content/, because it quotes the address.
export const MAILER = { name: 'Mail Delivery', address: 'mailer@marlow.corp' }

export const bounce = (from: string, to: string, day: number) => ({
  subject: 'Not delivered',
  body: `Your message could not be delivered.

To: ${to}
Reason: there is nobody at this address${to === from ? ' yet' : ''}.

Please check the spelling. This is an automatic message and nobody will read your answer.`,
  // The second host is a clue. So is the last line.
  headers: `From: ${from}
To: ${to}
Received: from portal.marlow.corp by post.marlow.corp, day ${day}
Received: from post.marlow.corp by bureau.marlow.corp, day ${day}
X-Status: undeliverable
X-Kept: yes`,
})
