import { Card, Button, SearchInput, Select, Badge } from '../ui'
import { Link } from 'react-router-dom'
import { ROUTES } from '../router/paths'
import type { Opportunity } from '../demo/opportunities'

export function SearchHero({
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
          Explore <span>and apply.</span>
        </h1>
        <p>Browse opportunities and track your applications in one place.</p>
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault()
            onSearch()
          }}
        >
          <SearchInput
            label="Search opportunities"
            placeholder="Keywords"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <Button type="submit">Search</Button>
        </form>
      </div>
    </section>
  )
}
export function OpportunityCard({
  opportunity: j,
  applied = false,
}: {
  opportunity: Opportunity
  applied?: boolean
}) {
  return (
    <Card>
      <div className="bar">
        <span className={'symbol ' + j.category} aria-hidden="true">
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            {j.category === 'Events' && (
              <path d="M9 13L19 3Q23 1 21 6L12 16ZM9 16Q5 14 4 19L2 22Q12 22 9 16Z" />
            )}
            {j.category === 'Resources' && <path d="M7 6l-5 6 5 6M17 6l5 6-5 6M14 3l-4 18" />}
            {j.category === 'Programs' && <path d="M3 20V14H6V20ZM10 20V9H13V20ZM17 20V4H20V20Z" />}
          </svg>
        </span>
        <Badge>{j.category}</Badge>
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
            : ROUTES.applicant + '?opportunity=' + encodeURIComponent(j.title)
        }
      >
        {applied ? 'Track application' : 'View details'} <span aria-hidden="true">→</span>
      </Link>
    </Card>
  )
}
export function OpportunityFilters({
  items,
  category,
  location,
  setCategory,
  setLocation,
}: {
  items: readonly Opportunity[]
  category: string
  location: string
  setCategory: (value: string) => void
  setLocation: (value: string) => void
}) {
  return (
    <div className="filters">
      <Select
        inline
        label="Filter by category"
        value={category}
        options={['All categories', ...new Set(items.map((j) => j.category))]}
        onChange={(e) => setCategory(e.target.value)}
      />
      <Select
        inline
        label="Filter by location"
        value={location}
        options={[{ label: 'Location', value: '' }, ...new Set(items.map((j) => j.location))]}
        onChange={(e) => setLocation(e.target.value)}
      />
    </div>
  )
}
