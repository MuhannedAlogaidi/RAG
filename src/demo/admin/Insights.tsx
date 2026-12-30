import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Printer, FileText } from 'lucide-react'
import { Button, Input, Select } from '../../ui'
import { StageBadge } from '../../sections/Applications'
import { stages, reportRows, useSettings, type Submission } from '../store'
import { compare, submittedOn, initialFilters, filtered, type Filters } from './periods'

function Records({ rows }: { rows: Submission[] }) {
  if (!rows.length) return <p role="status">No applications match this selection.</p>
  return (
    <div className="ui-scroll" role="region" aria-label="Matching applications" tabIndex={0}>
      <table className="ad-records">
        <thead>
          <tr>
            <th>Application</th>
            <th>Opportunity</th>
            <th>Submitted (UTC)</th>
            <th>Current status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <Link to={'/workflow?application=' + row.id}>
                  {row.id}
                  <ArrowUpRight size={14} />
                </Link>
              </td>
              <td>{row.opportunity}</td>
              <td>{submittedOn(row)}</td>
              <td>
                <StageBadge stage={row.stage} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Reports({ rows }: { rows: Submission[] }) {
  const settings = useSettings()
  const [filters, set] = useState(() => initialFilters(rows))
  const [result, generate] = useState<{ filters: Filters; items: Submission[]; at: string }>()
  const invalid = filters.from > filters.to
  return (
    <>
      <form
        className="ad-card ad-params"
        onSubmit={(e) => {
          e.preventDefault()
          if (!invalid)
            generate({
              filters,
              items: filtered(reportRows(), filters),
              at: new Date().toISOString(),
            })
        }}
      >
        <h2>Application report</h2>
        <p>Filter by original submission date in UTC and current status.</p>
        <div className="ad-fields">
          <Input
            label="From"
            type="date"
            required
            min="1900-01-01"
            max="9999-12-31"
            value={filters.from}
            onChange={(e) => set({ ...filters, from: e.target.value })}
          />
          <Input
            label="Through"
            type="date"
            required
            min="1900-01-01"
            max="9999-12-31"
            value={filters.to}
            onChange={(e) => set({ ...filters, to: e.target.value })}
          />
          <Select
            label="Current status"
            options={['All statuses', ...stages]}
            value={filters.stage}
            onChange={(e) => set({ ...filters, stage: e.target.value })}
          />
          <Button type="submit" disabled={invalid}>
            <FileText />
            Generate report
          </Button>
        </div>
        {invalid && <p role="alert">The end date must be on or after the start date.</p>}
      </form>
      {result && (
        <div className="ad-card ad-report">
          <div className="ad-tools">
            <h2>{settings.name} · Applications</h2>
            <Button variant="secondary" onClick={() => window.print()}>
              <Printer />
              Print report
            </Button>
          </div>
          {result.filters !== filters && (
            <p className="ad-stale">
              Filters changed. Generate the report again to update this preview.
            </p>
          )}
          <p>
            {result.filters.from} — {result.filters.to} · {result.filters.stage} · Generated{' '}
            {result.at.slice(0, 16).replace('T', ' ')} UTC
          </p>
          <div className="ad-stats" aria-live="polite">
            <span>
              <strong>{result.items.length}</strong> Total applications
            </span>
            {stages.map((s) => {
              const count = result.items.filter((row) => row.stage === s).length
              return count ? (
                <span key={s}>
                  <strong>{count}</strong> {s}
                </span>
              ) : null
            })}
          </div>
          <Records rows={result.items} />
        </div>
      )}
    </>
  )
}
function date(day: string) {
  return new Date(day + 'T00:00:00Z').toLocaleDateString('en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
  })
}
export function Analytics({ rows }: { rows: Submission[] }) {
  const [end, until] = useState(() => initialFilters(rows).to)
  const [days, range] = useState<7 | 14 | 28>(7)
  const [selection, select] = useState({ period: 0, bucket: -1 })
  const reset = { period: 0, bucket: -1 }
  const valid = end >= '1900-01-01' && end <= '9999-12-31' && end.length === 10
  const periods = compare(rows, valid ? end : initialFilters(rows).to, days)
  const [current, previous] = periods
  const delta = current.items.length - previous.items.length
  const max = Math.max(1, ...periods.flatMap((p) => p.buckets.map((b) => b.items.length)))
  const period = periods[selection.period]
  const active = period.buckets[selection.bucket] ?? period
  return (
    <>
      <div className="ad-card">
        <div className="ad-tools">
          <h2>Submission trends</h2>
          <Select
            label="Period length"
            options={['7', '14', '28'].map((value) => ({ label: value + ' days', value }))}
            value={String(days)}
            onChange={(e) => {
              range(Number(e.target.value) as 7 | 14 | 28)
              select(reset)
            }}
          />
          <Input
            label="End date"
            type="date"
            min="1900-01-01"
            max="9999-12-31"
            value={end}
            onChange={(e) => {
              until(e.target.value)
              select(reset)
            }}
          />
        </div>
        {!valid ? (
          <p role="alert">Choose a valid end date.</p>
        ) : (
          <>
            <p>
              Each application counts once on its first submission date in UTC. The default period
              ends on the latest submission.
            </p>
            <div className="ad-periods">
              {periods.map((item, i) => (
                <button
                  key={i}
                  aria-pressed={selection.period === i && selection.bucket === -1}
                  onClick={() => select({ period: i, bucket: -1 })}
                >
                  <span>{i ? 'Previous' : 'Selected'} period</span>
                  <strong>{item.items.length}</strong>
                  {item.from} — {item.to}
                </button>
              ))}
              <div>
                <span>Change in applications</span>
                <strong>
                  {delta > 0 ? '+' : ''}
                  {delta}
                </strong>
                {previous.items.length
                  ? ((delta / previous.items.length) * 100).toFixed(1) + '% vs. previous'
                  : 'No previous submissions'}
              </div>
            </div>
            <div className="ad-chart" role="group" aria-label="Select a bar to filter applications">
              {current.buckets.map((b, index) => (
                <div key={index}>
                  <div>
                    {periods.map((period, p) => {
                      const slot = period.buckets[index]
                      const count = slot.items.length
                      const label =
                        slot.from +
                        (days === 7 ? '' : ' to ' + slot.to) +
                        ' · ' +
                        count +
                        (count === 1 ? ' application' : ' applications')
                      return (
                        <button
                          key={p}
                          title={label}
                          aria-label={label}
                          aria-pressed={selection.bucket === index && selection.period === p}
                          onClick={() => select({ period: p, bucket: index })}
                        >
                          {count}
                          <span style={{ height: Math.max(2, (100 * count) / max) }} />
                        </button>
                      )
                    })}
                  </div>
                  <span>{date(b.from)}</span>
                </div>
              ))}
            </div>
            <p>
              Choose a bar to see its applications. Dates label the selected period. Each bar covers{' '}
              {days / 7} {days === 7 ? 'day' : 'days'}.
            </p>
          </>
        )}
      </div>
      {valid && (
        <div className="ad-card">
          <div className="ad-tools">
            <h2>Applications · {active.items.length}</h2>
            {(selection.bucket !== -1 || selection.period === 1) && (
              <Button variant="secondary" onClick={() => select(reset)}>
                Reset selection
              </Button>
            )}
          </div>
          <p aria-live="polite">
            {active.from} — {active.to} · {selection.period ? 'Previous' : 'Selected'} period
          </p>
          <Records rows={active.items} />
        </div>
      )}
    </>
  )
}
