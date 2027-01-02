// server/main.ts with a fake writer, for `node test/play.mjs --ai`. No model is ever asked.
// It says what the script would say and fails every third time. FAKE_AI=down always fails.
import { serve } from '@hono/node-server'
import { HOLD } from '../server/ai.ts'
import { createApp } from '../server/app.ts'
import { createEngine } from '../server/engine.ts'
import { FileStore } from '../server/store.ts'
import { next } from '../server/next.ts'
import { story } from '../server/story.ts'
import { check, tidyRemark, type Writer } from '../server/writer.ts'

/** So that a refusal doesn't get a thank you: a test player takes that for a bug. */
const wendy = (moves: string) => /keeps refusing/.test(moves) ? 'You know what you want, and I love that! There is a whole page of it in your file now.' : /second time/.test(moves) ? "How clear you are! There's a form for that, and I've filled it in for you. Would you like to write it after all?"
  : /refused/.test(moves) ? "That's absolutely fine! I've put something down for you." : /made fun|makes fun/.test(moves) ? "Thank you for your feedback! I hope you'll still find a minute for it." : "Thank you! It's in your file. We'll find you a chair!"
let n = 0
/** By a few words, which is often wrong. For test plays: FAKE_JUDGE=refused,asked always takes the first of these that is on the list. */
const wishes: [string, RegExp][] = [['hint', /hint|stuck|which (one|line)|help me/i], ['address', /address|who else|who works/i], ['label', /label|mistake/i], ['score', /score|points/i], ['notice', /notice|warning/i]]
const talk = (mail: string, answers: Record<string, string>) => 'bold' in answers && /sexy|hot|baby|gorgeous/i.test(mail) ? 'bold' : 'company' in answers && /your night|tomato|sock|like your mail/i.test(mail) ? 'company' : 'against' in answers && /company is|quit|they only use/i.test(mail) ? 'against' : 'fond' in answers && /like it here|glad to work|love this job|good company/i.test(mail) ? 'fond' : 'scolds' in answers ? (/stupid|unfair|rubbish/i.test(mail) ? 'scolds' : /funny|laugh|joke|haha/i.test(mail) ? 'laughs' : 'chat') : 'chat' in answers ? (/imagin|crazy|nonsense|spelling|everything is fine/i.test(mail) ? 'doubts' : /believe|five|i hear|heard|saw|too many|wrong with|no ai|theory|hiding/i.test(mail) ? Object.keys(answers)[0] : 'chat') : /stupid|useless|shut up|idiot/i.test(mail) ? ('boss' in answers ? 'boss' : 'unkind') : 'friend' in answers ? (/beer|game|anime|play|how are you|your name|hate|job|brew/i.test(mail) ? 'friend' : 'work') : /how (are|was)|lovely|nice|dinner|like you|sorry to hear/i.test(mail) ? 'warm' : 'polite'
const judge: Writer['judge'] = async (whole) => {
  // Only the new mail, without the conversation before it.
  const q = { ...whole, mail: whole.mail.split("[The writer's new mail]\n").at(-1)! }
  if (process.env.FAKE_AI === 'down') return null
  if ('none' in q.answers) return wishes.find(([id, words]) => id in q.answers && words.test(q.mail))?.[0] ?? 'none'
  if ('chat' in q.answers) return talk(q.mail, q.answers)
  if (!('polite' in q.answers) && !('friend' in q.answers)) return old(q)
  const said = 'other' in q.answers || !('did' in q.answers || 'asked' in q.answers) ? 'other' : await old({ ...q, answers: { ...q.answers, other: '' } }), small = talk(q.mail, q.answers)
  return said === null || said === 'other' || small === 'warm' || small === 'friend' ? small : said
}
const old: Writer['judge'] = async ({ mail, answers }) => process.env.FAKE_AI === 'down' ? null : process.env.FAKE_JUDGE?.split(',').find((a) => a in answers) ?? (answers.asked ? /\b(whatever|never mind|fine|don't care)\b/i.test(mail) ? 'whatever' : /\b(request|approved|rejected|it was|what was)\b/i.test(mail) ? 'asked' : 'other' : /^\W*(no\b|i won't|i refuse)|rather not|private/i.test(mail) ? 'refused' : mail.length < 40 || /\?\s*$/.test(mail) ? 'other' : 'did')
const writer: Writer = {
  judge,
  band: ['fake-a', 'fake-b', 'fake-c', 'fake-d'],
  // Not what a model would say, but it is about the right thing.
  async remark({ now, stage }) {
    await new Promise((ok) => setTimeout(ok, 300))
    if (process.env.FAKE_AI === 'down') return null
    const text = now.slice(now.indexOf(now.startsWith('The player said') ? '"' : '\n') + 1).replace(/\n\n\S+( \S+)?$/, ''), word = text.match(/[a-z]{4,}/gi)?.sort((a, b) => b.length - a.length)[0]?.toLowerCase()
    const all = now.startsWith('The player said') ? [`So that's what it is! I was hoping for "${word}".`, `"${word}"! I've put it next to the other things you told me.`, `We always end up at "${word}"! I don't mind.`]
      : now.startsWith('The player wrote') ? [`You wrote "${word}"! I read it twice. It was even nicer the second time.`, `"${word}" again! You do like that one.`, `We wrote a lovely mail! I knew "${word}" would be in it.`]
        : [`Somebody answered you! I liked the part with "${word}".`, `They wrote "${word}"! It sounds like something you said.`, `"${word}"! That's what we thought, isn't it?`]
    return word ? tidyRemark(all[['assistant-early', 'assistant-middle', 'assistant-late'].indexOf(stage)], { said: [] }) : null
  },
  async write(ask) {
    await new Promise((ok) => setTimeout(ok, 50))
    if (process.env.FAKE_AI === 'down' || ++n % 3 === 0) return null
    // The second version. Not a mail anybody would write, but it says what happened.
    if (ask.days && ['nev', 'wendy2', 'bett2', 'ruta2', 'colm2', 'bett-new', 'pike', 'gordon2-new'].includes(ask.voice)) {
      const you = { nev: 'Nev', wendy2: 'Wendy Aldous', bett2: 'Bett', ruta2: 'Ruta', colm2: 'Colm', 'bett-new': 'Bett', 'gordon2-new': 'Gordon Teague', pike: 'D. Pike' }[ask.voice]!, news = ask.moves.at(-1) ?? '', what = /: (?:"([^"]+)"\. (?:Give|Tell)|(".+" is now ".+"), and)/.exec(news), to = ask.must.find((m) => m.includes('@')), words = ask.must.filter((m) => !m.includes('@')), score = /from \d+ to \d+/.exec(news)
      const lie = /would take there is: "([^"]+)"/.exec(news)?.[1]
      const text = lie ? `Lovely to hear from you! It is "${lie}". You can ask me about the next one, too!` : words.length && what ? `It's "${what[1] ?? what[2]}". And mine? ${words.map((w) => `"${w}"`).join(' or ')}?` : words.length ? `Can I ask you about one? It's ${words.map((w) => `"${w}"`).join(' or ')}. Which would you take?` : to ? `${to}. That's all I know.` : what ? `I'd say it's "${what[1] ?? what[2]}".` : score ? `Your score went ${score[0]}. Good posture!` : /changed the player's last/.test(news) ? "I've changed it. It was always like that!" : /need a reason/.test(news) ? "I'd need a reason for the form. Any reason!" : /one more favor/.test(news) || /another picture/.test(news) ? 'Not twice on one day. Tomorrow.' : /isn't the job|just anybody|You don't tell them the answer/.test(news) ? "I can't do that for just anybody." : /no picture open|have none open|no wrong one|can't get any better|none in it/.test(news) ? "There's nothing I could do there." : /thanked them|for their feedback|upstairs/.test(news) ? 'Thank you for your feedback.' : ask.moves.length ? ask.voice === 'nev' ? 'That was a nice mail to get. Batch seven tastes like a coin.' : 'That was a nice mail to get.' : 'Noted.'
      return check(`${text}\n\n${you}`, ask)
    }
    // After a verdict the notes are about the player, and nobody would send those.
    if (ask.moves.some((m) => /the player/i.test(m))) return check(ask.voice === 'helpdesk' ? (ask.moves.join().includes('in progress') ? "I've passed that on to Wendy. It's in progress now." : "It was the one you made. It's closed.") : [wendy(ask.moves.join(' ')), ...ask.say].join('\n\n'), ask)
    return check([...ask.moves, ...ask.say].join('\n\n') || 'I read your mail twice.', ask)
  },
}
const app = createApp(createEngine(story, Math.random, Date.now, HOLD), new FileStore(process.env.DATA_DIR!), { writer, next: { engine: createEngine(next, Math.random, Date.now, HOLD), open: true }, debug: process.env.MARLOW_DEBUG === 'on', visitor: (c) => c.req.header('host') ?? 'local' })
serve({ fetch: app.fetch, port: Number(process.env.PORT) })
