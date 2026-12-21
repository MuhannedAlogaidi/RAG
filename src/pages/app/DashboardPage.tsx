import { useState } from 'react'
import { Link } from 'react-router-dom'
import { setStage, useRequest, useWorkspace } from '../../demo/store'
import { Feedback, PreviewNote } from '../../demo/Feedback'
export default function DashboardPage() {
  const { me, applications } = useWorkspace()
  const request = useRequest()
  const [confirm, setConfirm] = useState('')
  return (
    <section data-testid="page-dashboard">
      <h1>Dashboard</h1>
      {me ? (
        <>
          <p className="lead">Welcome back, {me.name}. Here’s where your applications stand.</p>
          <div className="grid stats">
            {['All applications', 'Interview', 'Offer'].map((label, i) => (
              <article key={label}>
                {label}
                <strong>
                  {i ? applications.filter((a) => a.stage === label).length : applications.length}
                </strong>
              </article>
            ))}
          </div>
          <div className="bar">
            <h2>My applications</h2>
            <Link className="more" to="/">
              Browse positions ↗
            </Link>
          </div>
          <Feedback request={request} />
          {!applications.length && (
            <article>No applications yet. Choose an open position to get started.</article>
          )}
          {applications.map((a) => (
            <details key={a.id}>
              <summary>
                {a.job} <span className="tag">{a.stage}</span>
              </summary>
              <p>
                {a.id} · {a.date} · {a.contact}
              </p>
              <p>{a.note}</p>
              {!['Withdrawn', 'Declined'].includes(a.stage) &&
                (confirm === a.id ? (
                  <div className="actions">
                    <button
                      disabled={request.pending}
                      onClick={() =>
                        request.run(() => setStage(a.id, 'Withdrawn'), 'Application withdrawn.')
                      }
                    >
                      Confirm withdrawal
                    </button>
                    <button className="secondary" onClick={() => setConfirm('')}>
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button className="secondary" onClick={() => setConfirm(a.id)}>
                    Withdraw application
                  </button>
                ))}
            </details>
          ))}
        </>
      ) : (
        <PreviewNote />
      )}
    </section>
  )
}
