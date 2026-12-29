import { useState, useEffect } from 'react'
import { Link, useBlocker, useNavigate } from 'react-router-dom'
import { ArrowLeft, Check } from 'lucide-react'
import { type Entry, type Fields, groups, phases, labels } from './model'
import { Stack, MultiSelect, Dialog, Hint } from './Controls'
type Props = {
  initial: Fields
  id?: number
  back: string
  busy: boolean
  save: (fields: Fields) => Promise<Entry[] | null>
}
function fieldsOf(f: Fields): Fields {
  return {
    title: f.title,
    group: f.group,
    phase: f.phase,
    notes: f.notes,
    tags: f.tags,
    reference: f.reference,
    estimate: f.estimate,
  }
}
export function Editor({ initial, id, back, busy, save }: Props) {
  const go = useNavigate()
  const [base] = useState(() => fieldsOf(initial))
  const [values, set] = useState(base)
  const [saved, setSaved] = useState(false)
  const [finished, finish] = useState(false)
  const [storageProblem, warn] = useState(false)
  const key = 'orbit.draft.' + (id ?? 'new')
  const [draft, setDraft] = useState<Fields | null>(() => {
    try {
      const a = JSON.parse(sessionStorage.getItem(key) || 'null')
      return a &&
        Array.isArray(a.tags) &&
        groups.includes(a.group) &&
        phases.includes(a.phase) &&
        typeof a.title === 'string' &&
        typeof a.notes === 'string' &&
        typeof a.reference === 'string' &&
        typeof a.estimate === 'number'
        ? fieldsOf(a)
        : null
    } catch {
      return null
    }
  })
  const dirty = JSON.stringify(base) !== JSON.stringify(values)
  const blocker = useBlocker(!finished && (busy || dirty))
  function clear() {
    try {
      sessionStorage.removeItem(key)
    } catch {
      warn(true)
    }
  }
  useEffect(() => {
    if (draft || finished) return
    if (!dirty) {
      clear()
      return
    }
    const write = () => {
      try {
        sessionStorage.setItem(key, JSON.stringify(values))
        setSaved(true)
      } catch {
        warn(true)
      }
    }
    const timer = setTimeout(write, 300)
    window.addEventListener('pagehide', write)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('pagehide', write)
    }
  }, [values, finished, key, draft, dirty])
  function update(patch: Partial<Fields>) {
    setSaved(false)
    set({ ...values, ...patch })
  }
  const [destination, route] = useState('')
  useEffect(() => {
    if (finished && destination) go(destination, { replace: true })
  }, [finished, destination, go])
  const invalid =
    !values.title.trim() ||
    !Number.isInteger(values.estimate) ||
    values.estimate < 1 ||
    values.estimate > 100 ||
    (values.reference !== '' && values.reference.length !== 7)
  return (
    <div className="rec-form">
      <Link className="back" to={back}>
        <ArrowLeft /> Back
      </Link>
      <h1>{id ? 'Edit record' : 'New record'}</h1>
      {draft && (
        <div className="rec-banner">
          There is a saved draft in this tab.
          <button
            onClick={() => {
              set(draft)
              setDraft(null)
            }}
          >
            Resume draft
          </button>
          <button
            onClick={() => {
              clear()
              setDraft(null)
            }}
          >
            Discard draft
          </button>
        </div>
      )}
      <form
        className="rec-box"
        onSubmit={async (e) => {
          e.preventDefault()
          if (invalid || busy || draft) return
          const result = await save(values)
          if (result) {
            clear()
            finish(true)
            route('/records/' + (id ?? result[0].id) + back.slice('/records'.length))
          }
        }}
      >
        <fieldset disabled={busy || !!draft}>
          <Stack gap={21}>
            <label>
              Record title
              <input
                required
                maxLength={90}
                value={values.title}
                placeholder="Give the record a name"
                onChange={(e) => update({ title: e.target.value })}
              />
            </label>
            {values.title && !values.title.trim() && (
              <span role="alert">Enter a title with visible characters.</span>
            )}
            <div className="rec-pair">
              <label>
                Collection
                <select
                  value={values.group}
                  onChange={(e) => update({ group: e.target.value as Fields['group'] })}
                >
                  {groups.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <label>
                Status
                <select
                  value={values.phase}
                  onChange={(e) => update({ phase: e.target.value as Fields['phase'] })}
                >
                  {phases.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Description
              <textarea
                value={values.notes}
                rows={4}
                maxLength={2000}
                onChange={(e) => update({ notes: e.target.value })}
                placeholder="What should others know?"
              />
            </label>
            <MultiSelect options={labels} value={values.tags} change={(tags) => update({ tags })} />
            <div className="rec-pair">
              <label>
                Estimate (1–100 hours)
                <input
                  type="number"
                  required
                  min={1}
                  max={100}
                  step={1}
                  value={values.estimate || ''}
                  onChange={(e) => update({ estimate: Number(e.target.value) })}
                />
              </label>
              <div>
                <div className="rec-row">
                  <label htmlFor="reference">Reference (optional)</label>
                  <Hint text="Enter six digits, formatted as 123-456." />
                </div>
                <input
                  id="reference"
                  inputMode="numeric"
                  placeholder="123-456"
                  value={values.reference}
                  onChange={(e) =>
                    update({
                      reference: e.target.value
                        .replace(/\D/g, '')
                        .slice(0, 6)
                        .replace(/^(\d{3})(\d+)/, '$1-$2'),
                    })
                  }
                />
                {values.reference && values.reference.length !== 7 && (
                  <small>Enter six digits.</small>
                )}
              </div>
            </div>
            <div className="rec-line">
              <small role="status">
                {storageProblem
                  ? 'Draft storage unavailable'
                  : saved && dirty
                    ? 'Draft saved in this tab'
                    : dirty
                      ? 'Unsaved changes'
                      : 'No changes'}
              </small>
              <Stack row>
                <Link to={back}>Cancel</Link>
                <button
                  type="submit"
                  disabled={invalid || (!!id && !dirty) || busy}
                  className="filled"
                >
                  <Check />
                  {busy ? 'Saving…' : id ? 'Save changes' : 'Create record'}
                </button>
              </Stack>
            </div>
          </Stack>
        </fieldset>
      </form>
      {blocker.state === 'blocked' && (
        <Dialog title="Leave this form?" close={() => blocker.reset()}>
          <p>
            {busy
              ? 'Wait for the save to finish or cancel the request.'
              : 'Discard your changes and remove this draft?'}
          </p>
          <Stack row>
            <button onClick={() => blocker.reset()}>Stay</button>
            {!busy && (
              <button
                className="danger"
                onClick={() => {
                  clear()
                  blocker.proceed()
                }}
              >
                Discard changes
              </button>
            )}
          </Stack>
        </Dialog>
      )}
    </div>
  )
}
