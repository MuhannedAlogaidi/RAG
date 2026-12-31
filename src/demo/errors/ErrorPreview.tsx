import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Recovery } from '../../pages/errors/Recovery'
import { Actions } from '../../pages/errors/Actions'
import { codes, statuses, type StatusCode } from '../../pages/errors/status'
import './preview.css'

export function ErrorPreview({ code }: { code: StatusCode }) {
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  useEffect(() => {
    if (!busy) return
    // Simulate the next read succeeding. Switching examples cancels the pending redirect.
    const timer = window.setTimeout(() => void navigate('/home'), 600)
    return () => window.clearTimeout(timer)
  }, [busy, navigate])
  return (
    <div className="error-preview">
      <div className="ep-crumb">
        <Link to="/ui">UI library</Link>
        <ChevronRight size={14} aria-hidden="true" />
        Error pages
      </div>
      <div className="ep-list" role="navigation" aria-label="Preview an error">
        {codes.map((value) => (
          <NavLink key={value} to={'/errors/' + value}>
            <strong>{value}</strong>
            <span>{statuses[value][0]}</span>
          </NavLink>
        ))}
      </div>
      <div aria-live="polite">
        <Recovery code={code}>
          <Actions
            code={code}
            path={code === '400' ? '/records' : '/app/dashboard'}
            busy={busy}
            retry={() => setBusy(true)}
          />
        </Recovery>
      </div>
      <p className="ep-note">
        {code === '500' || code === '503'
          ? 'In this demo, the next request succeeds and opens the workspace.'
          : 'This is a simulated error. Choose another code to preview its recovery options.'}
      </p>
    </div>
  )
}
