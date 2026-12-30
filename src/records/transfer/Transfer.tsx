import { useState, useRef } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  ArrowLeft,
  CloudUpload,
  Check,
  Download,
  FileSpreadsheet,
  Upload,
  CheckCircle2,
} from 'lucide-react'
import { groups, phases, labels, importLimit, type Entry, type Fields } from '../model'
import {
  columns,
  download,
  readCsv,
  matchHeaders,
  mappingIssue,
  parseCsv,
  review,
  sample,
  encodeCsv,
  type Sheet,
  type Mapping,
} from './csv'
import { RecordPreview } from './RecordPreview'
import { ExportPanel } from './ExportPanel'
import './transfer.css'

type Props = { rows: Entry[]; busy: boolean; save: (fields: Fields[]) => Promise<Entry[] | null> }
const hints = {
  title: 'Required · up to 90 characters',
  group: 'Default · Design',
  phase: 'Default · Planned',
  estimate: 'Default · 1 hour',
  reference: 'Optional · 123-456',
  tags: 'Optional · split with |',
  notes: 'Optional · up to 2,000 characters',
}
const steps = ['Upload CSV', 'Map columns', 'Review & import']
function csvFile(data: string, name: string) {
  download(new Blob([data], { type: 'text/csv;charset=utf-8' }), name)
}
function ImportPanel({ rows, busy, save }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [source, load] = useState<{ name: string; sheet: Sheet; map: Mapping }>()
  const [step, move] = useState(0)
  const [error, warn] = useState('')
  const [reading, read] = useState(false)
  const [drag, highlight] = useState(false)
  const [skip, allowSkip] = useState(false)
  const [errorsOnly, restrict] = useState(false)
  const [added, finish] = useState<Entry[]>([])
  function show(sheet: Sheet, name: string) {
    load({ sheet, name, map: matchHeaders(sheet.headers) })
    warn('')
    move(1)
    allowSkip(false)
    restrict(false)
  }
  async function upload(files: FileList) {
    if (!files.length || reading) return
    if (files.length !== 1) {
      warn('Choose one CSV file at a time.')
      return
    }
    read(true)
    warn('')
    try {
      const file = files[0]
      show(await readCsv(file), file.name)
    } catch (error) {
      warn(error instanceof Error ? error.message : 'Choose a different CSV file.')
    } finally {
      read(false)
    }
  }
  function reset() {
    move(0)
    finish([])
    load(undefined)
    warn('')
  }
  if (added.length)
    return (
      <div className="tx-card tx-success">
        <CheckCircle2 />
        <h2>Import complete</h2>
        <p role="status">
          {added.length} new {added.length === 1 ? 'record' : 'records'} added to this workspace.
        </p>
        <div className="tx-tools">
          <Link className="filled" to="/records">
            View records <ArrowRight />
          </Link>
          <button onClick={reset}>Import another file</button>
        </div>
      </div>
    )
  const data = source && step === 2 ? review(source.sheet, source.map, rows) : []
  const valid = data.filter((r) => !r.issues.length)
  const rejected = data.filter((r) => r.issues.length)
  const issue = source ? mappingIssue(source.map) : ''
  return (
    <>
      <ol className="tx-steps">
        {steps.map((s, i) => (
          <li
            key={s}
            aria-current={i === step ? 'step' : undefined}
            className={step > i ? 'tx-done' : ''}
          >
            <span>{step > i ? <Check /> : i + 1}</span>
            {s}
          </li>
        ))}
      </ol>
      {step === 0 ? (
        <div className="tx-columns">
          <div className="tx-card">
            <h2>Import records</h2>
            <p>Upload a CSV file or try the sample to see how mapping works.</p>
            <div
              className={'tx-drop' + (drag ? ' tx-drag' : '')}
              onDragOver={(e) => {
                e.preventDefault()
                highlight(true)
              }}
              onDragLeave={() => highlight(false)}
              onDrop={(e) => {
                e.preventDefault()
                highlight(false)
                void upload(e.dataTransfer.files)
              }}
            >
              <span className="tx-upload">
                <CloudUpload />
              </span>
              <h3>Drop your CSV here</h3>
              <small>UTF-8 · Up to 1 MB and {importLimit} records</small>
              <button className="filled" disabled={reading} onClick={() => input.current?.click()}>
                {reading ? 'Reading…' : 'Choose CSV file'}
              </button>
              <input
                hidden
                type="file"
                ref={input}
                aria-label="CSV file"
                accept=".csv,text/csv"
                onChange={(e) => {
                  if (e.target.files) void upload(e.target.files)
                  e.target.value = ''
                }}
              />
            </div>
            {error && <p role="alert">{error}</p>}
            <div className="tx-tools tx-example">
              <button disabled={reading} onClick={() => show(parseCsv(sample), 'Orbit_sample.csv')}>
                <FileSpreadsheet />
                Try sample data
              </button>
              <button onClick={() => csvFile(sample, 'Orbit_sample.csv')}>
                <Download />
                Download sample
              </button>
            </div>
          </div>
          <div className="tx-card tx-guide">
            <h2>File guide</h2>
            <p>Include a header row. You can match your own column names in the next step.</p>
            <h3>Required</h3>
            <p>One unique title per record. Titles in Trash also count.</p>
            <h3>Collections</h3>
            <p>{groups.join(' · ')}</p>
            <h3>Statuses</h3>
            <p>{phases.join(' · ')}</p>
            <h3>Labels</h3>
            <p>{labels.join(' · ')}</p>
            <small>Use fictional data. Files are read locally in this browser.</small>
          </div>
        </div>
      ) : (
        source && (
          <div className="tx-card">
            <div className="tx-tools tx-between">
              <h2>{steps[step]}</h2>
              <button disabled={busy} onClick={reset}>
                Change file
              </button>
            </div>
            <p>
              {source.name} · {source.sheet.rows.length} rows · {source.sheet.headers.length}{' '}
              columns
            </p>
            {step === 1 ? (
              <>
                <div className="tx-line tx-head" aria-hidden="true">
                  <span>Record field</span>
                  <span>CSV column</span>
                  <span>First row</span>
                </div>
                {columns.map(([key, title]) => (
                  <div className="tx-line tx-map" key={key}>
                    <div>
                      <strong>{title}</strong>
                      <small>{hints[key]}</small>
                    </div>
                    <select
                      aria-label={'Map ' + title}
                      value={source.map[key]}
                      onChange={(e) =>
                        load({ ...source, map: { ...source.map, [key]: Number(e.target.value) } })
                      }
                    >
                      <option value={-1}>
                        {key === 'title' ? 'Choose a column' : 'Use default'}
                      </option>
                      {source.sheet.headers.map((h, i) => (
                        <option key={h} value={i}>
                          {h}
                        </option>
                      ))}
                    </select>
                    <span>{source.sheet.rows[0].cells[source.map[key]] || '—'}</span>
                  </div>
                ))}
                {issue && <p role="alert">{issue}</p>}
                <div className="tx-tools tx-between tx-foot">
                  <button onClick={reset}>
                    <ArrowLeft />
                    Back
                  </button>
                  <button
                    className="filled"
                    disabled={!!issue}
                    onClick={() => {
                      move(2)
                      allowSkip(false)
                      restrict(false)
                    }}
                  >
                    Review import <ArrowRight />
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="tx-tools tx-between">
                  <strong aria-live="polite">
                    {valid.length} ready · {rejected.length} with errors
                  </strong>
                  {!!rejected.length && (
                    <button
                      onClick={() =>
                        csvFile(
                          encodeCsv([
                            ['Line', 'Issues', ...source.sheet.headers],
                            ...source.sheet.rows.flatMap((r, i) =>
                              data[i].issues.length
                                ? [[String(r.line), data[i].issues.join(' '), ...r.cells]]
                                : []
                            ),
                          ]),
                          'Orbit_errors.csv'
                        )
                      }
                    >
                      <Download />
                      Download errors
                    </button>
                  )}
                </div>
                {!!rejected.length && (
                  <label className="tx-check">
                    <input
                      type="checkbox"
                      checked={errorsOnly}
                      onChange={(e) => restrict(e.target.checked)}
                    />
                    Show only errors
                  </label>
                )}
                <RecordPreview key={String(errorsOnly)} items={errorsOnly ? rejected : data} />
                <p>
                  Confirm to add new records. Existing records stay unchanged. The workspace is
                  shared across demo accounts in this tab.
                </p>
                {!!rejected.length && !!valid.length && (
                  <label className="tx-check">
                    <input
                      type="checkbox"
                      disabled={busy}
                      checked={skip}
                      onChange={(e) => allowSkip(e.target.checked)}
                    />
                    Skip {rejected.length} invalid {rejected.length === 1 ? 'row' : 'rows'} and
                    import only ready records
                  </label>
                )}
                <div className="tx-tools tx-between tx-foot">
                  <button disabled={busy} onClick={() => move(1)}>
                    <ArrowLeft />
                    Edit mapping
                  </button>
                  <button
                    className="filled"
                    disabled={busy || !valid.length || (!!rejected.length && !skip)}
                    onClick={async () => {
                      const next = await save(valid.map((r) => r.fields))
                      if (next) finish(next.slice(0, valid.length))
                    }}
                  >
                    {busy ? 'Importing…' : 'Confirm import (' + valid.length + ')'}
                  </button>
                </div>
              </>
            )}
          </div>
        )
      )}
    </>
  )
}
export function Transfer(props: Props) {
  const [params, setParams] = useSearchParams()
  const selection = useLocation().state?.selected
  const exporting = params.get('mode') === 'export'
  function switchMode(value: boolean) {
    setParams(value ? { mode: 'export' } : {}, { replace: true, state: { selected: selection } })
  }
  return (
    <div className="tx">
      <h1>Import &amp; export</h1>
      <p>Move records between Orbit and your files.</p>
      <div className="tx-tabs">
        <button aria-pressed={!exporting} disabled={props.busy} onClick={() => switchMode(false)}>
          <Upload />
          Import
        </button>
        <button aria-pressed={exporting} disabled={props.busy} onClick={() => switchMode(true)}>
          <Download />
          Export
        </button>
      </div>
      <div hidden={exporting}>
        <ImportPanel {...props} />
      </div>
      {exporting && (
        <ExportPanel rows={props.rows} selection={Array.isArray(selection) ? selection : []} />
      )}
    </div>
  )
}
