import { Card, Button, SearchInput, Select, Badge } from '../ui'
import { Link } from 'react-router-dom'
import { ROUTES } from '../router/paths'
import type { jobs } from '../demo/store'
type Job = (typeof jobs)[number]
export function JobSearchHero({
  query,
  setQuery,
  onSearch,
}: {
  query: string
  setQuery: (query: string) => void
  onSearch: () => void
}) {
  return (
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
            onSearch()
          }}
        >
          <SearchInput
            label="Search roles"
            placeholder="Search jobs"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <Button type="submit">Search jobs</Button>
        </form>
      </div>
    </section>
  )
}
export function JobCard({ job: j, applied = false }: { job: Job; applied?: boolean }) {
  return (
    <Card>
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
            {j.team === 'Engineering' && <path d="M7 6l-5 6 5 6M17 6l5 6-5 6M14 3l-4 18" />}
            {j.team === 'Product' && <path d="M3 20V14H6V20ZM10 20V9H13V20ZM17 20V4H20V20Z" />}
          </svg>
        </span>
        <Badge>{j.team}</Badge>
      </div>
      <h3>{j.title}</h3>
      <div className="meta">
        {j.location} · {j.type}
      </div>
      <p>{j.description}</p>
      <Link
        className="more"
        to={
          applied ? ROUTES.app.dashboard : ROUTES.applicant + '?job=' + encodeURIComponent(j.title)
        }
      >
        {applied ? 'Track application' : 'View role'} <span aria-hidden="true">→</span>
      </Link>
    </Card>
  )
}
export function JobFilters({
  roles,
  team,
  location,
  setTeam,
  setLocation,
}: {
  roles: readonly Job[]
  team: string
  location: string
  setTeam: (value: string) => void
  setLocation: (value: string) => void
}) {
  return (
    <div className="filters">
      <Select
        inline
        label="Filter by team"
        value={team}
        options={['All teams', ...new Set(roles.map((j) => j.team))]}
        onChange={(e) => setTeam(e.target.value)}
      />
      <Select
        inline
        label="Filter by location"
        value={location}
        options={[{ label: 'Location', value: '' }, ...new Set(roles.map((j) => j.location))]}
        onChange={(e) => setLocation(e.target.value)}
      />
    </div>
  )
}
