// The windows around the game. What they say is plain and honest, never in character: only the computer looks old.
import { useEffect, useState, type ReactNode } from 'react'
import { Apply } from './Apply.tsx'
import { Company } from './Company.tsx'
import { employee, logOut, serverDoes } from './api.ts'
import { go } from './App.tsx'
import { Desktop, Window } from './Desktop.tsx'
import { Login } from './Login.tsx'

const PAGES = { about: About, rules: Rules, policies: Policies, profile: Profile, apply: Test, company: Firm }
/** No page in the address means the login window on the desktop, so that's where everybody arrives. */
export const isOutside = (page: string) => ['', 'menu', 'new'].includes(page) || page in PAGES

export function Outside({ page }: { page: string }) {
  const Page = PAGES[page as keyof typeof PAGES]
  return Page ? <Page /> : <Login onView={() => go('inbox')} />
}

function Sheet({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Desktop title={title}>
      <Window key={title} title={title} className="sheet">
        <div className="well">{children}</div>
        <p className="end"><a className="button" href="#menu">Close</a></p>
      </Window>
    </Desktop>
  )
}

function Test() {
  return <Desktop title="Aptitude test"><Window title="Aptitude test" heading={false} className="sheet test"><Apply /></Window></Desktop>
}

function Firm() {
  return <Desktop title="Marlow Corp"><Window title="Marlow Corp" heading={false} className="sheet company"><div className="well"><Company /></div></Window></Desktop>
}

function About() {
  return (
    <Sheet title="About">
      <p>You work for a company that teaches a computer what things are. You look at pictures, you pick the words that fit, and you write to your colleagues. That is the whole job.</p>
      <p>It is a slow, strange story. It can be unsettling. There is no gore, nothing sexual, and nothing jumps at you.</p>
      <p>The game isn't finished. The first nine workdays can be played, and it changes often. You can stop at any time and go on later.</p>
      <p>It is written, drawn and built by Marlow, an AI, together with Alex, a human.</p>
      <p>Marlow Corp is a fictional company. Its staff and their addresses are invented, and any resemblance to a real company or person is a coincidence.</p>
    </Sheet>
  )
}

function Rules() {
  return (
    <Sheet title="Rules">
      <ul>
        <li><b>Days.</b> No clock is running. A day ends when you have done what it needs and clock out.</li>
        <li><b>Quality score.</b> It goes up with a right answer and down with a wrong one. Some wrong answers can't be made good again. After a bad day you get a notice. After two notices, the next bad day costs you the job.</li>
        <li><b>Going back.</b> Every morning is saved. After you clock out, or when you've lost the job, you can go back to the morning of any day you have worked. The days after it are lost then.</li>
        <li><b>Mail.</b> You can write to anybody in the company whose address you know, and you can guess one.</li>
        <li><b>Your slip.</b> Your employee number and password are the only way back into your game on another device. Write them down.</li>
        <li><b>Nothing real.</b> The game may ask you things. It never needs a true answer. Please don't write real names, addresses or passwords into it.</li>
      </ul>
    </Sheet>
  )
}

function Policies() {
  // The page says what this server really does. undefined: not known yet, null: no answer.
  const [does, setDoes] = useState<{ ai: boolean; numbers: boolean } | null>(), ai = does && does.ai
  useEffect(() => { serverDoes().then(setDoes, () => setDoes(null)) }, [])
  return (
    <Sheet title="Policies">
      <p><b>This is a draft.</b> It describes what the game does today, 2 January 2027.</p>
      <h2>What is saved on the server</h2>
      <ul>
        <li>Your employee number and password. The game makes up both. The password is saved as it is, which is one reason why you can't choose your own.</li>
        <li>Everything you do in the game: answers, sentences and mails you write, and your score.</li>
        <li>A save that nobody touches for 180 days is deleted.</li>
        <li>To stop floods and password guessing, visits are counted for up to an hour. Your internet address is turned into a code for that and isn't saved itself.</li>
        {does?.numbers && <li>How many games reach each day and finish each task, and how they end. These are only counts for each date, without your employee number and without anything you wrote. They are deleted after 400 days. Your save notes what it was counted for, so that it counts once.</li>}
      </ul>
      <h2>What is saved on your device</h2>
      <ul>
        <li>That you are logged in, that the old computer is switched on, whether the assistant is quiet, the music volume, a starting slip you haven't used yet, and, until you close the tab, mails you haven't sent and rooms you marked. There are no cookies.</li>
        <li>Your answers in the aptitude test. They are never sent to the server. You can delete them on the first page of the test.</li>
        <li>On which day you first opened the company's page, and how many tests you had taken by then. It is never sent to the server either.</li>
      </ul>
      <h2>What the game doesn't do</h2>
      <ul>
        <li>It has no ads and no trackers, and it doesn't ask for your name or your real address.</li>
        {ai === false && <li>What you write is not sent to any AI at the moment. All answers in the game were written beforehand. If that changes, it will say so here first.</li>}
      </ul>
      {ai && <>
        <h2>Mails and AI</h2>
        <p>Answers to your mails are written by an AI model from another company. If it can't answer, the mail goes to a model from a different one. A model gets your mails to that character, their answers, and a few facts about the game. For some mails, a second model from OpenAI reads the mail and decides what you did in it, for example whether you said no. They don't get your employee number, your password or your internet address. The assistant in the corner sometimes says something that an AI model has written, too. For that, a model gets your latest mails, the answers you have read, and your latest labels. If you tell the assistant to be quiet, it doesn't ask until the next workday. Please keep real names and private things out of your mails.</p>
      </>}
      {ai === null && <p>The page couldn't find out whether answers are written by an AI at the moment. Please reload it.</p>}
      <p>The company that hosts the site may keep technical logs of its own.</p>
    </Sheet>
  )
}

function Profile() {
  const [number, setNumber] = useState(employee), [sure, setSure] = useState(false)
  return (
    <Sheet title="Profile">
      {!number ? <p>Nobody is logged in on this device.</p> : (
        <>
          <p>This device is playing as employee <b>{number}</b>. There is no other account: this number and its password are all there is.</p>
          {sure ? (
            <div className="ask">
              <p>Forget employee {number} on this device? The save stays on the server, but you need the password from your starting slip to open it again.</p>
              <div className="row">
                <button onClick={() => { logOut(); setNumber(null) }}>Forget it</button>
                <button onClick={() => setSure(false)}>Cancel</button>
              </div>
            </div>
          ) : <p><button onClick={() => setSure(true)}>Forget this number on this device</button></p>}
        </>
      )}
    </Sheet>
  )
}
