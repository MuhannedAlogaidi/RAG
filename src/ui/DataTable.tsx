import { useState, type Key, type ReactNode } from 'react'
import { Button } from './Controls'
export type Column<T> = {
  key: string
  header: string
  render: (item: T) => ReactNode
  sortValue?: (item: T) => string | number
}
type TableProps<T> = {
  caption: string
  columns: readonly Column<T>[]
  rows: readonly T[]
  rowKey: (item: T) => Key
  pageSize?: number
  empty?: ReactNode
}
type Paging = { page: number; pages: number; onChange: (page: number) => void }
export function Pagination({ page, pages, onChange }: Paging) {
  if (pages < 2) return null
  return (
    <div className="ui-pages" role="group" aria-label="Pagination">
      <Button variant="secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Previous
      </Button>
      <span aria-live="polite">
        Page {page} of {pages}
      </span>
      <Button variant="secondary" disabled={page >= pages} onClick={() => onChange(page + 1)}>
        Next
      </Button>
    </div>
  )
}
const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' })
export function DataTable<T>({
  caption,
  rows,
  columns,
  rowKey,
  pageSize = 10,
  empty = 'No results',
}: TableProps<T>) {
  const [sort, setSort] = useState({ key: '', ascending: true })
  const [current, setCurrent] = useState(1)
  const size = Number.isFinite(pageSize) ? Math.max(1, Math.floor(pageSize)) : 10
  const pages = Math.ceil(rows.length / size)
  const page = Math.min(current, pages)
  const value = columns.find((c) => c.key === sort.key)?.sortValue
  const ordered = value
    ? [...rows].sort((a, b) => {
        const x = value(a),
          y = value(b)
        const result =
          typeof x === 'number' && typeof y === 'number'
            ? x - y
            : collator.compare(String(x), String(y))
        return sort.ascending ? result : -result
      })
    : rows
  return (
    <div className="ui-table-box">
      <div className="ui-scroll" role="region" aria-label={caption} tabIndex={0}>
        <table>
          <caption className="ui-sr">{caption}</caption>
          <thead>
            <tr>
              {columns.map((c) => {
                const active = c.key === sort.key
                const direction = sort.ascending ? 'ascending' : 'descending'
                return (
                  <th key={c.key} scope="col" aria-sort={active ? direction : undefined}>
                    {c.sortValue ? (
                      <Button
                        variant="quiet"
                        onClick={() => {
                          setSort({ key: c.key, ascending: !active || !sort.ascending })
                          setCurrent(1)
                        }}
                      >
                        {c.header}
                        <span aria-hidden="true">
                          {active ? (sort.ascending ? '↑' : '↓') : '↕'}
                        </span>
                      </Button>
                    ) : (
                      c.header
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {ordered.slice((page - 1) * size, page * size).map((item) => (
              <tr key={rowKey(item)}>
                {columns.map((c) => (
                  <td key={c.key}>{c.render(item)}</td>
                ))}
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={columns.length}>{empty}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination page={page} pages={pages} onChange={setCurrent} />
    </div>
  )
}
