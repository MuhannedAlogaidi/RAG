import { Grid, Button, EmptyState } from '../ui'
import { useRef, useState } from 'react'
import { SearchHero, OpportunityCard, OpportunityFilters } from '../sections/Opportunities'
import { opportunities } from '../demo/opportunities'
import { simulated, useWorkspace } from '../demo/store'

export default function HomePage() {
  const [category, setCategory] = useState('All categories')
  const [query, setQuery] = useState('')
  const [location, setLocation] = useState('')
  const results = useRef<HTMLHeadingElement>(null)
  const words = query.trim().toLowerCase().split(/\s+/)
  const { applications } = useWorkspace()
  const visible = opportunities.filter((opportunity) => {
    const text = [
      opportunity.title,
      opportunity.location,
      opportunity.category,
      opportunity.description,
    ]
      .join(' ')
      .toLowerCase()
    return (
      (!location || opportunity.location === location) &&
      (category === 'All categories' || category === opportunity.category) &&
      words.every((word) => text.includes(word))
    )
  })
  return (
    <>
      <SearchHero query={query} setQuery={setQuery} onSearch={() => results.current?.focus()} />
      <section className="openings">
        <div className="bar">
          <h2 tabIndex={-1} ref={results}>
            Open opportunities <small aria-live="polite">{visible.length}</small>
          </h2>
          <OpportunityFilters
            items={opportunities}
            category={category}
            location={location}
            setCategory={setCategory}
            setLocation={setLocation}
          />
        </div>
        <Grid>
          {visible.map((j) => {
            const applied = applications.some(
              (a) => a.opportunity === j.title && a.stage !== 'Withdrawn'
            )
            return <OpportunityCard key={j.title} opportunity={j} applied={applied} />
          })}
        </Grid>
        {!visible.length && (
          <EmptyState title="No matching opportunities">
            <Button
              onClick={() => {
                setCategory('All categories')
                setLocation('')
                setQuery('')
              }}
            >
              Clear filters
            </Button>
          </EmptyState>
        )}
        {simulated && (
          <p className="meta">Sample opportunities only. Nothing is sent to a server.</p>
        )}
      </section>
    </>
  )
}
