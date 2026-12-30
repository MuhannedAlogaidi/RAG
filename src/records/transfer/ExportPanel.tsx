import { recordActor, logDownload } from '../../demo/store'
import { useState } from 'react'
import { FileText, FileSpreadsheet, Download } from 'lucide-react'
import { groups, phases, project, type Entry } from '../model'
import { RecordPreview } from './RecordPreview'
import { download, recordsCsv } from './csv'

export function ExportPanel({ rows, selection }: { rows: Entry[]; selection: number[] }) {
  const [selected, limit] = useState(selection.length > 0)
  const [group, choose] = useState('')
  const [phase, filter] = useState('')
  const [query, search] = useState('')
  const [busy, working] = useState(false)
  const [error, warn] = useState('')
  const ids = new Set(selection)
  const list = project(rows, 'All records', query, phase).filter(
    (r) => (!selected || ids.has(r.id)) && (!group || r.group === group)
  )
  async function save(pdf: boolean) {
    const actor = recordActor()
    working(true)
    warn('')
    try {
      const file = pdf
        ? await (await import('./recordsPdf')).recordsPdf(list)
        : new Blob([recordsCsv(list)], { type: 'text/csv;charset=utf-8' })
      download(file, 'Orbit_Records.' + (pdf ? 'pdf' : 'csv'))
      logDownload(
        actor,
        pdf ? 'PDF' : 'CSV',
        list.map((row) => row.id)
      )
    } catch {
      warn('Download failed. Try again or choose another format.')
    } finally {
      working(false)
    }
  }
  return (
    <div className="tx-card tx-export">
      <h2>Export records</h2>
      <p>Choose records from this workspace. Trash is excluded.</p>
      {!!selection.length && (
        <label className="tx-check">
          <input type="checkbox" checked={selected} onChange={(e) => limit(e.target.checked)} />
          Only selected records ({selection.length})
        </label>
      )}
      <div className="tx-filters">
        <label>
          Search
          <input
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
            placeholder="Title, label or ID"
          />
        </label>
        <label>
          Collection
          <select value={group} onChange={(e) => choose(e.target.value)}>
            <option value="">All collections</option>
            {groups.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
        <label>
          Status
          <select value={phase} onChange={(e) => filter(e.target.value)}>
            <option value="">All statuses</option>
            {phases.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="tx-tools tx-between">
        <strong aria-live="polite">
          {list.length} of {rows.filter((r) => !r.deleted).length} records
        </strong>
        <div className="tx-tools">
          <button disabled={busy || !list.length} onClick={() => save(false)}>
            <FileSpreadsheet />
            Download CSV
          </button>
          <button className="filled" disabled={busy || !list.length} onClick={() => save(true)}>
            <FileText />
            {busy ? 'Preparing…' : 'Download PDF'}
            <Download />
          </button>
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
      <RecordPreview
        exporting
        key={JSON.stringify([query, group, phase, selected])}
        items={list.map((row) => ({ fields: row, line: row.id, issues: [] }))}
      />
      <small>
        CSV includes all editable fields. PDF adds the record ID. Both downloads include every
        matching page.
      </small>
    </div>
  )
}
