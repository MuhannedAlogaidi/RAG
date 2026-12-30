import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, ArrowLeftRight, History, Inbox, UserRound, ClipboardCheck } from 'lucide-react'
import { useWorkspace, type Submission } from '../store'
import { Timeline, StageControls, EventIcon } from './Activity'
import { Notifications } from './Notifications'
import { available, type Activity } from './model'

const illustration: Activity[] = [
  {
    id: 'start',
    name: 'Alex Kim',
    actor: 'alex',
    stage: 'Submitted',
    at: '2025-12-02T14:00:00Z',
    note: '',
  },
  {
    id: 'review',
    name: 'Jo Taylor',
    actor: 'jo',
    stage: 'In review',
    at: '2025-12-03T15:45:00Z',
    note: '',
  },
  {
    id: 'question',
    name: 'Jo Taylor',
    actor: 'jo',
    stage: 'Action required',
    at: '2025-12-04T17:00:00Z',
    note: 'Which session would you like to attend?',
  },
  {
    id: 'reply',
    name: 'Alex Kim',
    actor: 'alex',
    stage: 'Submitted',
    at: '2025-12-05T13:30:00Z',
    note: 'Friday afternoon works for me.',
  },
]
function Start({ login }: { login: string }) {
  return (
    <div className="flow-start">
      <div>
        <span className="flow-tag">DEMO ACCOUNTS</span>
        <h2>Choose a role</h2>
        <p>
          Start with a sample account. Use the code shown at sign-in, then switch roles to see the
          other side of a review.
        </p>
        <Link to={login + '&sample=reviewer'}>
          <span>
            <ClipboardCheck />
          </span>
          <div>
            <strong>Sam Rivera · Reviewer</strong>
            <small>Review requests and make decisions</small>
          </div>
          <ArrowRight />
        </Link>
        <Link to={login + '&sample=applicant'}>
          <span>
            <UserRound />
          </span>
          <div>
            <strong>Maya Chen · Applicant</strong>
            <small>Reply to feedback and track progress</small>
          </div>
          <ArrowRight />
        </Link>
        <small>Use fictional data only. Reloading resets this demo.</small>
      </div>
      <div className="flow-panel flow-example">
        <span className="flow-tag">EXAMPLE TIMELINE</span>
        <h2>Workshop registration</h2>
        <Timeline events={illustration} />
      </div>
    </div>
  )
}
function Detail({ a, me }: { a: Submission; me: { id: string; admin: boolean } }) {
  const options = available(a, me)
  const waiting =
    a.stage === 'Action required' ? 'Waiting for an applicant response.' : 'Waiting for a reviewer.'
  return (
    <section className="flow-panel flow-detail">
      <div>
        <span className="flow-tag">
          {a.id} · {a.stage}
        </span>
        <h2>{a.opportunity}</h2>
        <p>{a.contact}</p>
        <div>{a.note}</div>
        {a.preferences?.map((line) => (
          <div key={line}>{line}</div>
        ))}
        {!!a.interests.length && <div>{a.interests.join(' · ')}</div>}
      </div>
      <div>
        <h3>Next step</h3>
        {(!options.length || options.every((s) => s === 'Withdrawn')) && (
          <p>
            {['Withdrawn', 'Approved', 'Declined'].includes(a.stage)
              ? 'This application is closed.'
              : waiting}
          </p>
        )}
        {a.stage === 'Action required' && a.owner === me.id && <p>{a.timeline?.at(-1)?.note}</p>}
        <StageControls application={a} viewer={me} />
      </div>
      <div>
        <h3>
          <History /> Timeline
        </h3>
        <Timeline events={a.timeline ?? []} />
      </div>
    </section>
  )
}
export function Workflow({ notifications }: { notifications: boolean }) {
  const { me, queue, applications } = useWorkspace()
  const [search] = useSearchParams()
  const id = search.get('application')
  const rows = me?.admin ? queue : applications
  const selected = id ? rows.find((a) => a.id === id) : rows[0]
  const login =
    '/auth/login?returnTo=' + encodeURIComponent(notifications ? '/notifications' : '/workflow')
  return (
    <div className="flow">
      <div className="flow-head">
        <div>
          <h1>{notifications ? 'Notifications' : 'Application workflow'}</h1>
          <p>
            {me
              ? me.name + ' · ' + (me.admin ? 'Reviewer' : 'Applicant') + ' · Resets on reload'
              : notifications
                ? 'Keep up with decisions, requests and replies.'
                : 'Review applications, request changes and follow each decision.'}
          </p>
        </div>
        {me && (
          <Link to={login}>
            <ArrowLeftRight />
            Switch account
          </Link>
        )}
      </div>
      {!me ? (
        <Start login={login} />
      ) : (
        <>
          <div className="flow-nav">
            <Link aria-current={!notifications ? 'page' : undefined} to="/workflow">
              <ClipboardCheck />
              Applications
            </Link>
            <Link aria-current={notifications ? 'page' : undefined} to="/notifications">
              <Inbox />
              Notifications
            </Link>
          </div>
          {notifications ? (
            <Notifications key={me.id} />
          ) : !rows.length ? (
            <div className="flow-blank">
              <h2>No applications yet</h2>
              <Link to="/opportunities">Browse opportunities</Link>
            </div>
          ) : (
            <div className="flow-grid">
              <div className="flow-panel flow-list">
                <h2>
                  {me.admin ? 'Review queue' : 'My applications'}{' '}
                  <span className="rec-count">{rows.length}</span>
                </h2>
                {rows.map((a) => (
                  <Link
                    key={a.id}
                    aria-current={a === selected ? 'page' : undefined}
                    to={'/workflow?application=' + a.id}
                  >
                    <EventIcon stage={a.stage} />
                    <div>
                      <strong>{a.opportunity}</strong>
                      <small>
                        {a.id} · {a.stage}
                      </small>
                    </div>
                  </Link>
                ))}
              </div>
              {selected ? (
                <Detail key={me.id + selected.id} a={selected} me={me} />
              ) : (
                <p role="alert">Application unavailable. Select an application from the list.</p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
