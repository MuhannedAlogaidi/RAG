import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { jobs, simulated, useWorkspace } from '../demo/store'
import { ROUTES } from '../router/paths'

export default function HomePage() {
  const [team, setTeam] = useState('All teams')
  const [query, setQuery] = useState('')
  const [location, setLocation] = useState('')
  const results = useRef<HTMLHeadingElement>(null)
  const words = query.trim().toLowerCase().split(/\s+/)
  const { applications } = useWorkspace()
  const visible = jobs.filter((job) => {
    const text = [job.title, job.location, job.team, job.description].join(' ').toLowerCase()
    return (
      (!location || job.location === location) &&
      (team === 'All teams' || team === job.team) &&
      words.every((word) => text.includes(word))
    )
  })
  return (
    <>
      <section className="hero">
        <div>
          <h1 aria-label="Home">
            Find your <span>next role.</span>
          </h1>
          <p>Explore open positions and track your applications in one place.</p>
          <form
            role="search"
            onSubmit={(event) => {
              event.preventDefault()
              results.current?.focus()
            }}
          >
            <input
              type="search"
              aria-label="Search roles"
              placeholder="Search jobs"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button>Search jobs</button>
          </form>
        </div>
      </section>
      <section className="openings">
        <div className="bar">
          <h2 tabIndex={-1} ref={results}>
            Open positions <small aria-live="polite">{visible.length}</small>
          </h2>
          <div className="filters">
            <select
              aria-label="Filter by team"
              value={team}
              onChange={(e) => setTeam(e.target.value)}
            >
              {['All teams', ...new Set(jobs.map((j) => j.team))].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <select
              aria-label="Filter by location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            >
              <option value="">Location</option>
              {[...new Set(jobs.map((j) => j.location))].map((city) => (
                <option key={city}>{city}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid">
          {visible.map((j) => {
            const applied = applications.some((a) => a.job === j.title && a.stage !== 'Withdrawn')
            return (
              <article key={j.title}>
                <div className="bar">
                  <span className={'symbol ' + j.team} aria-hidden="true">
                    <svg
                      width="26"
                      height="26"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    >
                      {j.team === 'Design' && (
                        <path d="M9 13L19 3Q23 1 21 6L12 16ZM9 16Q5 14 4 19L2 22Q12 22 9 16Z" />
                      )}
                      {j.team === 'Engineering' && (
                        <path d="M7 6l-5 6 5 6M17 6l5 6-5 6M14 3l-4 18" />
                      )}
                      {j.team === 'Product' && (
                        <path d="M3 20V14H6V20ZM10 20V9H13V20ZM17 20V4H20V20Z" />
                      )}
                    </svg>
                  </span>
                  <span className="tag">{j.team}</span>
                </div>
                <h3>{j.title}</h3>
                <div className="meta">
                  {j.location} · {j.type}
                </div>
                <p>{j.description}</p>
                <Link
                  className="more"
                  to={
                    applied
                      ? ROUTES.app.dashboard
                      : ROUTES.applicant + '?job=' + encodeURIComponent(j.title)
                  }
                >
                  {applied ? 'Track application' : 'View role'} <span aria-hidden="true">→</span>
                </Link>
              </article>
            )
          })}
        </div>
        {!visible.length && (
          <article>
            <h3>No matching positions</h3>
            <button
              onClick={() => {
                setTeam('All teams')
                setLocation('')
                setQuery('')
              }}
            >
              Clear filters
            </button>
          </article>
        )}
        {simulated && (
          <p className="meta">Sample positions only. Nothing is sent to an employer.</p>
        )}
      </section>
    </>
  )
}
