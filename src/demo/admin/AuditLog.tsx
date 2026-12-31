import { useState } from 'react'
import {
  LifeBuoy,
  CreditCard,
  Blocks,
  ShieldCheck,
  UserRound,
  SlidersHorizontal,
  ClipboardList,
  Layers,
  ChevronDown,
  Download,
  RotateCcw,
  SearchX,
  ArrowRight,
} from 'lucide-react'
import { Input, Select, Button, Pagination } from '../../ui'
import { useAudit, exportAudit } from '../store'
import { download } from '../../records/transfer/csv'
import { areas, emptyFilters, selectEvents, type AuditEvent, type AuditFilters } from './audit'
import './audit.css'

const icons = {
  Access: ShieldCheck,
  Account: UserRound,
  System: SlidersHorizontal,
  Applications: ClipboardList,
  Records: Layers,
  Integrations: Blocks,
  Billing: CreditCard,
  Support: LifeBuoy,
}
const dateLabel = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})
const size = 8
function AuditRow({ entry: e }: { entry: AuditEvent }) {
  const Icon = icons[e.area]
  return (
    <details className="au-row">
      <summary>
        <span className="au-title">
          <span className="au-icon" data-area={e.area}>
            <Icon aria-hidden="true" />
          </span>
          <span>
            <strong>{e.action}</strong>
            <small>{e.area}</small>
          </span>
        </span>
        <span className="au-person">{e.name}</span>
        <span className="au-target">
          {e.target}
          {e.area === 'Applications' || (e.area === 'Records' && !e.targetId.includes(',')) ? (
            <small>{e.targetId}</small>
          ) : null}
        </span>
        <time dateTime={e.at}>
          {dateLabel.format(new Date(e.at))}
          <small>{e.at.slice(11, 19)} UTC</small>
        </time>
        <ChevronDown className="au-toggle" aria-hidden="true" />
      </summary>
      <div className="au-detail">
        <h3>Event details</h3>
        <dl>
          <div>
            <dt>Event ID</dt>
            <dd>{e.id}</dd>
          </div>
          <div>
            <dt>Timestamp</dt>
            <dd>{e.at}</dd>
          </div>
          <div>
            <dt>Actor ID</dt>
            <dd>{e.actor}</dd>
          </div>
          <div>
            <dt>Target ID</dt>
            <dd>{e.targetId}</dd>
          </div>
        </dl>
        {e.changes.length ? (
          <div className="au-changes">
            <div>
              <b>Field</b>
              <b>Before</b>
              <span />
              <b>After</b>
            </div>
            {e.changes.map((c) => (
              <div key={c.field}>
                <span>{c.field}</span>
                <span>{c.before}</span>
                <ArrowRight aria-hidden="true" />
                <strong>{c.after}</strong>
              </div>
            ))}
          </div>
        ) : (
          <p>Only event metadata was recorded for this action.</p>
        )}
      </div>
    </details>
  )
}

export function AuditLog() {
  const events = useAudit()
  const [filters, set] = useState(emptyFilters)
  const [page, move] = useState(1)
  const [error, warn] = useState('')
  const invalid = !!filters.to && filters.from > filters.to
  const rows = invalid ? [] : selectEvents(events, filters)
  const actors = new Map<string, string>()
  for (const row of events) if (!actors.has(row.actor)) actors.set(row.actor, row.name)
  const names = new Set<string>()
  const duplicates = new Set<string>()
  for (const name of actors.values()) {
    if (names.has(name)) duplicates.add(name)
    names.add(name)
  }
  function change(values: Partial<AuditFilters>) {
    set({ ...filters, ...values })
    move(1)
    warn('')
  }
  function save() {
    try {
      download(
        new Blob([exportAudit(filters)], { type: 'text/csv;charset=utf-8' }),
        'Orbit_Audit.csv'
      )
      warn('')
    } catch {
      warn('Could not export the log. Check your access and try again.')
    }
  }
  return (
    <section className="ad-card au" aria-label="Audit history">
      <div className="au-top">
        <div>
          <h2>Activity history</h2>
          <p>Open an event to see what changed. Demo history resets on reload.</p>
        </div>
        <Button onClick={save} disabled={!rows.length}>
          <Download />
          Export CSV
        </Button>
      </div>
      <div className="au-filters">
        <Input
          label="Search events"
          type="search"
          placeholder="Action, name or ID"
          value={filters.query}
          onChange={(e) => change({ query: e.target.value })}
        />
        <Select
          label="Actor"
          value={filters.actor}
          options={[
            { label: 'All actors', value: '' },
            ...Array.from(actors, ([value, label]) => ({
              value,
              label: duplicates.has(label) ? label + ' · ' + value.slice(0, 8) : label,
            })),
          ]}
          onChange={(e) => change({ actor: e.target.value })}
        />
        <Select
          label="Area"
          value={filters.area}
          options={[{ label: 'All areas', value: '' }, ...areas]}
          onChange={(e) => change({ area: e.target.value })}
        />
        <Input
          label="From (UTC)"
          type="date"
          value={filters.from}
          onChange={(e) => change({ from: e.target.value })}
        />
        <Input
          label="To (UTC)"
          type="date"
          value={filters.to}
          onChange={(e) => change({ to: e.target.value })}
        />
      </div>
      {invalid && <p role="alert">Choose an end date on or after the start date.</p>}
      {error && <p role="alert">{error}</p>}
      <div className="au-tools">
        <span role="status">
          {rows.length} of {events.length} events · Newest first
        </span>
        <Button
          variant="quiet"
          onClick={() => change(emptyFilters)}
          disabled={!Object.values(filters).some(Boolean)}
        >
          <RotateCcw />
          Reset filters
        </Button>
      </div>
      {rows.length ? (
        <div key={JSON.stringify(filters)}>
          <div className="au-header" aria-hidden="true">
            <span>Event</span>
            <span>Actor</span>
            <span>Target</span>
            <span>Date and time</span>
          </div>
          {rows.slice((page - 1) * size, page * size).map((e) => (
            <AuditRow key={e.id} entry={e} />
          ))}
          <Pagination page={page} pages={Math.ceil(rows.length / size)} onChange={move} />
        </div>
      ) : (
        !invalid && (
          <div className="au-empty">
            <SearchX />
            No matching events. Try a different filter.
          </div>
        )
      )}
    </section>
  )
}
