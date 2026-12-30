import { useState } from 'react'
import { ChevronLeft, ChevronRight, AlertCircle, CheckCircle2 } from 'lucide-react'
import type { Review } from './csv'
const size = 8
export function RecordPreview({
  items,
  exporting = false,
}: {
  items: Review[]
  exporting?: boolean
}) {
  const [index, set] = useState(0)
  const last = Math.max(0, Math.ceil(items.length / size) - 1)
  const page = Math.min(index, last)
  return (
    <div className="tx-preview">
      <div className="tx-line tx-head" aria-hidden="true">
        <span>{exporting ? 'ID' : 'Line'}</span>
        <span>Record title</span>
        <span>Collection</span>
        <span>Status</span>
        <span>Hours</span>
        {!exporting && <span>Check</span>}
      </div>
      {items.slice(page * size, page * size + size).map(({ fields: f, line, issues }) => (
        <div key={line} className={'tx-row' + (issues.length ? ' tx-invalid' : '')}>
          <div className="tx-line">
            <span>
              {exporting ? 'REC-' : '#'}
              {line}
            </span>
            <strong>{f.title || 'Missing title'}</strong>
            <span>{f.group}</span>
            <span>{f.phase}</span>
            <span>{Number.isFinite(f.estimate) ? f.estimate : '—'} h</span>
            {!exporting &&
              (issues.length ? (
                <span className="tx-bad">
                  <AlertCircle />
                  Check
                </span>
              ) : (
                <span className="tx-ok">
                  <CheckCircle2 />
                  Ready
                </span>
              ))}
          </div>
          {!!issues.length && <div className="tx-reason">{issues.join(' ')}</div>}
          {(f.tags.length > 0 || f.notes || f.reference) && (
            <details>
              <summary>Details</summary>
              {f.reference && <div>Reference · {f.reference}</div>}
              {!!f.tags.length && <div>Labels · {f.tags.join(', ')}</div>}
              {f.notes && <div className="tx-notes">{f.notes}</div>}
            </details>
          )}
        </div>
      ))}
      {!items.length && <p>No matching records.</p>}
      {last > 0 && (
        <div className="tx-tools">
          <button disabled={!page} aria-label="Previous preview page" onClick={() => set(page - 1)}>
            <ChevronLeft />
          </button>
          Page {page + 1} of {last + 1}
          <button
            disabled={page === last}
            aria-label="Next preview page"
            onClick={() => set(page + 1)}
          >
            <ChevronRight />
          </button>
        </div>
      )}
    </div>
  )
}
