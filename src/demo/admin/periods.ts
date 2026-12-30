import type { Submission } from '../store'
export type Filters = { from: string; to: string; stage: string }
export function submittedOn(row: Submission) {
  return row.timeline?.[0]?.at.slice(0, 10) ?? ''
}
export function initialFilters(rows: Submission[]) {
  const dates = rows.map(submittedOn).filter(Boolean).sort()
  const today = new Date().toISOString().slice(0, 10)
  return { from: dates[0] ?? today, to: dates.at(-1) ?? today, stage: 'All statuses' }
}
export function filtered(rows: Submission[], { from, to, stage }: Filters) {
  return rows
    .filter((row) => {
      const day = submittedOn(row)
      return day >= from && day <= to && (stage === 'All statuses' || stage === row.stage)
    })
    .sort((a, b) => submittedOn(b).localeCompare(submittedOn(a)))
}
export function shift(day: string, n: number) {
  return new Date(Date.parse(day + 'T00:00:00Z') + 86400000 * n).toISOString().slice(0, 10)
}
export function compare(rows: Submission[], end: string, days: 7 | 14 | 28) {
  const size = days / 7
  function period(to: string) {
    const from = shift(to, 1 - days)
    const items = filtered(rows, { from, to, stage: 'All statuses' })
    const buckets = Array.from({ length: 7 }, (_, i) => {
      const first = shift(from, i * size)
      const last = shift(first, size - 1)
      return {
        from: first,
        to: last,
        items: items.filter((item) => submittedOn(item) >= first && submittedOn(item) <= last),
      }
    })
    return { from, to, buckets, items }
  }
  return [period(end), period(shift(end, -days))]
}
