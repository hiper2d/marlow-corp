// What people write around a mail.
const GREETING = /^(?:hi|hello|hey|dear|good (?:morning|evening|afternoon|day))(?: (?:mrs?|ms|dr)\.?)?(?: [\w'-]+){0,2}[,!.]\s+/i, CLOSING = /\n\s*[^\n.!?]{1,25}$/, TO_HER = /(?:^|(?<=[.!?"]))\s*[^.!?\n]*\b(?:you|your)\b[^.!?\n]*\?$/i
/** A mail as a text that can be quoted: without the greeting, the name under it, and a last question to whoever reads it. */
export function withoutManners(body: string): string {
  let text = body.trim().replace(GREETING, '')
  for (const end of [CLOSING, CLOSING, TO_HER, TO_HER]) text = text.replace(end, '').trim()
  return text.length < 20 ? body.trim() : text[0].toUpperCase() + text.slice(1)
}
