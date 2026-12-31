import { useState } from 'react'
import { readChoices } from '../legal/preferences'
import { Link } from 'react-router-dom'
import { SlidersHorizontal } from 'lucide-react'
import { useWorkspace } from '../store'
import { savedList, storeList, type counts } from './data'
import './hub.css'

type Props = {
  title: string
  stats: ReturnType<typeof counts>
  totalLabel: string
  storageName: string
  defaults?: string[]
  target?: (name: string) => string
}
export function Summary({ title, stats, totalLabel, storageName, defaults, target }: Props) {
  const { me } = useWorkspace()
  const key = 'orbit.widgets.' + storageName + '.' + (me?.id ?? 'guest')
  const total = stats.reduce((n, item) => n + item.count, 0)
  const metrics = [{ name: totalLabel, count: total, color: '#2d3455' }, ...stats]
  const names = metrics.map((item) => item.name)
  const initial = defaults ?? names.slice(0, 4)
  const [visible, show] = useState(() => {
    const available = savedList(key, initial).filter((name) => names.includes(name))
    return available.length ? available : initial
  })
  const [editing, edit] = useState(false)
  const [draft, setDraft] = useState(visible)
  const [chart, toggle] = useState(() => savedList(key + '.chart', [])[0] !== 'hidden')
  const [chartDraft, chooseChart] = useState(chart)
  let offset = 0
  const arcs = stats.map((item) => {
    const start = offset
    offset += total ? (item.count / total) * 100 : 0
    return item.color + ' ' + start + '% ' + offset + '%'
  })
  return (
    <section className="hub-summary" aria-label={title}>
      <div className="hs-title">
        <h2>{title}</h2>
        <button
          onClick={() => {
            setDraft(visible)
            chooseChart(chart)
            edit(!editing)
          }}
          aria-expanded={editing}
        >
          <SlidersHorizontal size={16} />
          Customize
        </button>
      </div>
      {editing && (
        <form
          className="hs-edit"
          onSubmit={(e) => {
            e.preventDefault()
            if (!draft.length) return
            show(draft)
            toggle(chartDraft)
            storeList(key, draft)
            storeList(key + '.chart', [chartDraft ? 'shown' : 'hidden'])
            edit(false)
          }}
        >
          <fieldset>
            <legend>Summary widgets</legend>
            {names.map((name) => (
              <label key={name}>
                <input
                  type="checkbox"
                  checked={draft.includes(name)}
                  onChange={(e) =>
                    setDraft(e.target.checked ? [...draft, name] : draft.filter((n) => n !== name))
                  }
                />
                {name}
              </label>
            ))}
            <label>
              <input
                type="checkbox"
                checked={chartDraft}
                onChange={(e) => chooseChart(e.target.checked)}
              />
              Status chart
            </label>
          </fieldset>
          {!readChoices().layouts && (
            <p>
              Changes last until you leave this page. Enable dashboard layouts in{' '}
              <Link to="/legal/cookies">Cookie settings</Link> to keep them.
            </p>
          )}
          {!draft.length && <div role="alert">Select at least one summary widget.</div>}
          <div>
            <button
              type="button"
              onClick={() => {
                setDraft(initial)
                chooseChart(true)
              }}
            >
              Reset defaults
            </button>
            <button type="button" onClick={() => edit(false)}>
              Cancel
            </button>
            <button type="submit" disabled={!draft.length}>
              Save layout
            </button>
          </div>
        </form>
      )}
      <div className="hs-grid">
        {metrics
          .filter((m) => visible.includes(m.name))
          .map((m) => {
            const label = (
              <>
                <span>
                  <i style={{ background: m.color }} />
                  {m.name}
                </span>
                <strong>{m.count}</strong>
              </>
            )
            return target ? (
              <Link className="hs-stat" key={m.name} to={target(m.name)}>
                {label}
              </Link>
            ) : (
              <div className="hs-stat" key={m.name}>
                {label}
              </div>
            )
          })}
      </div>
      {chart && (
        <div className="hs-chart">
          <div>
            <h3>Status breakdown</h3>
            <div
              className="hs-ring"
              style={{
                background: total ? 'conic-gradient(' + arcs.join(',') + ')' : 'var(--line)',
              }}
              aria-hidden="true"
            >
              <div>
                <b>
                  {total
                    ? Math.round(
                        (100 *
                          (stats.find(
                            (item) => item.name === 'Complete' || item.name === 'Approved'
                          )?.count ?? 0)) /
                          total
                      ) + '%'
                    : '—'}
                </b>
                {stats.some((s) => s.name === 'Complete') ? 'Complete' : 'Approved'}
              </div>
            </div>
          </div>
          <div className="hs-bars">
            {stats.map((m) => {
              const share = total ? Math.round((m.count / total) * 100) : 0
              const row = (
                <>
                  <span>{m.name}</span>
                  <span className="hs-track">
                    <i style={{ background: m.color, width: share + '%' }} />
                  </span>
                  <strong>{m.count}</strong>
                  <span>{share}%</span>
                </>
              )
              return target ? (
                <Link key={m.name} to={target(m.name)}>
                  {row}
                </Link>
              ) : (
                <div key={m.name}>{row}</div>
              )
            })}
            {!total && <p>No data to chart yet.</p>}
          </div>
        </div>
      )}
    </section>
  )
}
