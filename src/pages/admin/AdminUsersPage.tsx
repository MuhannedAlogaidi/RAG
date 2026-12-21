import { useState } from 'react'
import {
  changeRole,
  stages,
  setStage,
  useRequest,
  useWorkspace,
  type Stage,
} from '../../demo/store'
import { Feedback, PreviewNote } from '../../demo/Feedback'
export default function AdminUsersPage() {
  const { me, people, queue } = useWorkspace()
  const [filter, search] = useState('')
  const request = useRequest()
  const matches = people.filter((p) =>
    (p.name + ' ' + p.email).toLowerCase().includes(filter.trim().toLowerCase())
  )
  return (
    <section data-testid="page-admin-users">
      <h1>Admin Users</h1>
      {me?.admin ? (
        <>
          <p className="lead">Manage demo accounts and review incoming applications.</p>
          <Feedback request={request} />
          <div className="bar">
            <h2>People</h2>
            <input
              type="search"
              aria-label="Search people"
              placeholder="Search name or email"
              value={filter}
              onChange={(e) => search(e.target.value)}
            />
          </div>
          {matches.map((p) => (
            <div className="record" key={p.id}>
              <div>
                <strong>{p.name}</strong>
                <div className="meta">{p.email}</div>
              </div>
              <span className="tag">{p.admin ? 'Admin' : 'Candidate'}</span>
              {p.id === me.id ? (
                <span>Current account</span>
              ) : (
                <button
                  className="secondary"
                  disabled={request.pending}
                  onClick={() =>
                    request.run(() => changeRole(p.id), 'Role updated for ' + p.name + '.')
                  }
                >
                  {p.admin ? 'Remove admin' : 'Make admin'}
                </button>
              )}
            </div>
          ))}
          {!matches.length && <p>No matching accounts.</p>}
          <h2>Applications</h2>
          {queue.map((a) => (
            <details key={a.id}>
              <summary>
                {a.job} · {a.applicant ?? people.find((p) => p.id === a.owner)?.name}{' '}
                <span className="tag">{a.stage}</span>
              </summary>
              <p>
                {a.contact} · {a.date}
              </p>
              <p>{a.note}</p>
              <p>{a.skills.join(' · ')}</p>
              {a.stage !== 'Withdrawn' && (
                <label>
                  Application status
                  <select
                    aria-label="Application status"
                    disabled={request.pending}
                    value={a.stage}
                    onChange={(e) => {
                      const next = e.target.value as Stage
                      request.run(() => setStage(a.id, next), 'Status updated.')
                    }}
                  >
                    {stages
                      .filter((s) => s !== 'Withdrawn')
                      .map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                  </select>
                </label>
              )}
            </details>
          ))}
        </>
      ) : (
        <PreviewNote />
      )}
    </section>
  )
}
