import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import {
  ScrollText,
  ShieldCheck,
  SlidersHorizontal,
  LockKeyhole,
  History,
  LayoutDashboard,
  Printer,
  Mail,
  ChevronRight,
} from 'lucide-react'
import { Button } from '../../ui'
import { lastEmail, rememberEmail } from '../auth/simulation'
import { allChoices, readChoices, requiredOnly, saveChoices, type Choices } from './preferences'
import './legal.css'

const pages = {
  terms: { title: 'Terms of use', icon: ScrollText },
  privacy: { title: 'Privacy notice', icon: ShieldCheck },
  cookies: { title: 'Cookie settings', icon: SlidersHorizontal },
}
export const documents = Object.keys(pages) as (keyof typeof pages)[]
type DocumentKey = (typeof documents)[number]

const content = {
  terms: [
    [
      'Use fictional information',
      'Use Orbit to practice common web app tasks. Choose sample accounts or create one with an address ending in @example.test. Keep real passwords, payment information and confidential files out of the demo.',
    ],
    [
      'Work in the sample workspace',
      'Use the account that matches the role you want to try. Administrators can review requests, reply to tickets and change settings. Changes can affect other demo accounts in the same tab.',
    ],
    [
      'Simulated services',
      'Submitting a ticket, inviting a user or starting a subscription changes the demo only. Orbit sends no support messages or invitations to outside services and makes no charges. Sample invoices are for practice.',
    ],
    [
      'Resetting and exporting',
      'Reloading restores the sample accounts and tickets. Some workspace data can remain in this tab. Download anything you want to keep before closing it. Files you download stay on your device until you remove them.',
    ],
  ],
  privacy: [
    [
      'What you enter',
      'This demo handles fictional profiles, applications, support conversations and workspace records in your browser. Use sample information only.',
    ],
    [
      'Who can see it',
      'The selected account controls which screens you see. Demo admins can view applications, support tickets and audit events. Records are shared across demo accounts in this tab. Switching accounts does not clear them.',
    ],
    [
      'What stays in your browser',
      'Profiles, tickets and billing history reset on reload. Tab storage can retain records, drafts, uploaded files and your storage choices across reloads. If enabled, it also keeps recent searches and widget layouts.',
    ],
    [
      'Remembered email',
      'Selecting Remember email at sign-in saves the fictional address in local storage after successful verification. It can remain after the tab closes. Clear it in Cookie settings or uncheck Remember email at sign-in.',
    ],
    [
      'Removing data',
      'Use Cookie settings to clear optional data. Close the tab to end the demo session, or clear site data in your browser to remove stored workspace data. Downloaded files are separate.',
    ],
  ],
}

function Preferences() {
  const [saved, setSaved] = useState(readChoices)
  const [draft, setDraft] = useState(saved)
  const [email, setEmail] = useState(() => !!lastEmail())
  const [notice, say] = useState('')
  const [error, warn] = useState('')
  const dirty = draft.searches !== saved.searches || draft.layouts !== saved.layouts
  function commit(next: Choices) {
    const ok = saveChoices(next)
    const actual = readChoices()
    setSaved(actual)
    setDraft(actual)
    warn(
      ok
        ? ''
        : 'Browser storage is unavailable. Choices could not be saved. Check your browser settings.'
    )
    say(
      ok
        ? next.searches || next.layouts
          ? 'Preferences saved for this tab.'
          : 'Recent searches and dashboard layouts are off for this tab.'
        : ''
    )
  }
  function forget() {
    const remaining = !rememberEmail('')
    setEmail(remaining)
    warn(remaining ? 'The saved address could not be cleared.' : '')
    say(remaining ? '' : 'Remembered email cleared.')
  }
  return (
    <>
      <p className="lg-intro">
        Orbit uses browser storage for this demo. It sets no tracking cookies. Choose what to keep
        for all demo accounts in this tab.
      </p>
      <div className="lg-row">
        <span className="lg-icon">
          <LockKeyhole />
        </span>
        <div>
          <h2>Required storage</h2>
          <p>Keeps workspace records, drafts, files and these settings available across reloads.</p>
        </div>
        <span className="lg-fixed">Always on</span>
      </div>
      {(['searches', 'layouts'] as const).map((key) => {
        const history = key === 'searches'
        const title = history ? 'Recent searches' : 'Dashboard layouts'
        return (
          <div key={key} className="lg-row">
            <span className="lg-icon">{history ? <History /> : <LayoutDashboard />}</span>
            <div>
              <h2 id={'lg-' + key}>{title}</h2>
              <p id={'lg-help-' + key}>
                {history
                  ? 'Keep up to five search terms per account when you open a result.'
                  : 'Keep your widget selection and chart visibility on Home and Dashboard.'}
              </p>
            </div>
            <button
              type="button"
              className="lg-switch"
              role="switch"
              aria-checked={draft[key]}
              aria-labelledby={'lg-' + key}
              aria-describedby={'lg-help-' + key}
              onClick={() => {
                setDraft({ ...draft, [key]: !draft[key] })
                say('')
                warn('')
              }}
            >
              <span />
            </button>
          </div>
        )
      })}
      <p className="lg-hint">Turn off a category and save to clear its data from this tab.</p>
      <div className="lg-buttons">
        <Button onClick={() => commit(draft)} disabled={!dirty}>
          Save choices
        </Button>
        <Button variant="secondary" onClick={() => commit(requiredOnly)}>
          Reject optional
        </Button>
        <Button variant="secondary" onClick={() => commit(allChoices)}>
          Allow all
        </Button>
      </div>
      <div className="lg-status" role="status">
        {notice}
      </div>
      {error && <div role="alert">{error}</div>}
      <div className="lg-row lg-email">
        <span className="lg-icon">
          <Mail />
        </span>
        <div>
          <h2>Remembered email</h2>
          <p>
            {email
              ? 'A demo email is saved on this browser.'
              : 'No email is saved. You can opt in separately at sign-in.'}
          </p>
        </div>
        {email && (
          <Button variant="secondary" onClick={forget}>
            Forget email
          </Button>
        )}
      </div>
    </>
  )
}

export function Legal({ page }: { page: DocumentKey }) {
  return (
    <div className="lg">
      <div className="lg-crumb">
        <Link to="/">Orbit</Link>
        <ChevronRight />
        Legal &amp; privacy
      </div>
      <div className="lg-layout">
        <div className="lg-menu" role="navigation" aria-label="Legal and privacy">
          {documents.map((key) => {
            const Icon = pages[key].icon
            return (
              <NavLink key={key} to={'/legal/' + key}>
                <Icon />
                {pages[key].title}
              </NavLink>
            )
          })}
        </div>
        <section className="lg-content" aria-labelledby="lg-title">
          <div className="lg-heading">
            <h1 id="lg-title">{pages[page].title}</h1>
            {page !== 'cookies' && (
              <Button variant="secondary" onClick={() => window.print()}>
                <Printer />
                Print
              </Button>
            )}
          </div>
          {page === 'cookies' ? (
            <Preferences />
          ) : (
            <>
              <p className="lg-revision">Demo document · December 30, 2026</p>
              {content[page].map(([title, body]) => (
                <div key={title} className="lg-section">
                  <h2>{title}</h2>
                  <p>{body}</p>
                </div>
              ))}
              <Link className="lg-next" to={page === 'terms' ? '/legal/privacy' : '/legal/cookies'}>
                {page === 'terms' ? 'Read the privacy notice' : 'Manage cookie settings'}
                <ChevronRight />
              </Link>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
