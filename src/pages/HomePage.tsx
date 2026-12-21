import { Grid, Button, EmptyState } from '../ui'
import { useRef, useState } from 'react'
import { JobSearchHero, JobCard, JobFilters } from '../sections/Jobs'
import { jobs, simulated, useWorkspace } from '../demo/store'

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
      <JobSearchHero query={query} setQuery={setQuery} onSearch={() => results.current?.focus()} />
      <section className="openings">
        <div className="bar">
          <h2 tabIndex={-1} ref={results}>
            Open positions <small aria-live="polite">{visible.length}</small>
          </h2>
          <JobFilters
            roles={jobs}
            team={team}
            location={location}
            setTeam={setTeam}
            setLocation={setLocation}
          />
        </div>
        <Grid>
          {visible.map((j) => {
            const applied = applications.some((a) => a.job === j.title && a.stage !== 'Withdrawn')
            return <JobCard key={j.title} job={j} applied={applied} />
          })}
        </Grid>
        {!visible.length && (
          <EmptyState title="No matching positions">
            <Button
              onClick={() => {
                setTeam('All teams')
                setLocation('')
                setQuery('')
              }}
            >
              Clear filters
            </Button>
          </EmptyState>
        )}
        {simulated && (
          <p className="meta">Sample positions only. Nothing is sent to an employer.</p>
        )}
      </section>
    </>
  )
}
