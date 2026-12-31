import { useEffect, useState, useRef, useId } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { Search, X, FileText, History, Layers3, Compass, ArrowUpRight, Send } from 'lucide-react'
import { useWorkspace } from '../store'
import { readRecords, groups, phases, type Entry } from '../../records/model'
import { searchIndex, findMatches, storeList, savedList, type Result } from './data'
import './search.css'

const symbols = { Records: Layers3, Pages: Compass, Opportunities: FileText, Applications: Send }
function SearchBox({ rows, close }: { rows: Entry[]; close: () => void }) {
  const { applications, me } = useWorkspace()
  const historyKey = 'orbit.find.' + (me?.id ?? 'guest')
  const [history, remember] = useState(() => savedList(historyKey, []).slice(0, 5))
  const [query, write] = useState('')
  const [active, select] = useState(0)
  const [kind, setKind] = useState('All')
  const [group, setGroup] = useState('')
  const [phase, setPhase] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const ref = useRef<HTMLDialogElement>(null)
  const list = useId()
  const go = useNavigate()
  const index = searchIndex(rows, applications, me?.admin)
  const matches = findMatches(index, query, kind, group, phase)
  const suggested = !query.trim() && kind === 'All'
  const results = suggested
    ? [
        ...index.filter((i) => i.kind === 'Pages').slice(0, 3),
        ...index.filter((i) => i.kind === 'Records').slice(0, 3),
      ]
    : matches
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    input.current?.focus()
    return () => dialog.close()
  }, [])
  useEffect(() => {
    document.getElementById(list + '-' + active)?.scrollIntoView?.({ block: 'nearest' })
  }, [active, list, query, kind, group, phase])
  function updateHistory(next: string[]) {
    remember(next)
    storeList(historyKey, next)
  }
  function search(value: string) {
    write(value)
    select(0)
    input.current?.focus()
  }
  function open(item: Result) {
    const term = query.trim()
    if (term)
      updateHistory(
        [term, ...history.filter((t) => t.toLowerCase() !== term.toLowerCase())].slice(0, 5)
      )
    close()
    void go(item.to)
  }
  function filter(value: string) {
    setKind(value)
    setGroup('')
    setPhase('')
    select(0)
    input.current?.focus()
  }
  return (
    <dialog
      className="orbit-finder"
      ref={ref}
      aria-label="Search Orbit"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
    >
      <div className="find-input">
        <Search aria-hidden="true" size={20} />
        <input
          ref={input}
          role="combobox"
          aria-label="Search Orbit"
          aria-expanded="true"
          aria-autocomplete="list"
          aria-controls={list}
          aria-activedescendant={results[active] ? list + '-' + active : undefined}
          autoComplete="off"
          maxLength={120}
          placeholder="Search records, pages and more…"
          value={query}
          onChange={(e) => search(e.target.value)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing || !results.length) return
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault()
              select((active + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length)
            }
            if (e.key === 'Enter' && results[active]) {
              e.preventDefault()
              open(results[active])
            }
          }}
        />
        {query && (
          <button aria-label="Clear query" onClick={() => search('')}>
            <X size={16} />
          </button>
        )}
        <button className="find-esc" aria-label="Close search" onClick={close}>
          Esc
        </button>
      </div>
      <div className="find-types">
        {['All', 'Records', 'Pages', 'Opportunities', ...(me ? ['Applications'] : [])].map(
          (name) => (
            <button key={name} aria-pressed={kind === name} onClick={() => filter(name)}>
              {name}
            </button>
          )
        )}
      </div>
      {kind === 'Records' && (
        <div className="find-types">
          <select
            aria-label="Search collection"
            value={group}
            onChange={(e) => {
              setGroup(e.target.value)
              select(0)
            }}
          >
            <option value="">All collections</option>
            {groups.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
          <select
            aria-label="Search status"
            value={phase}
            onChange={(e) => {
              setPhase(e.target.value)
              select(0)
            }}
          >
            <option value="">All statuses</option>
            {phases.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </div>
      )}
      {suggested && history.length > 0 && (
        <div className="find-recent">
          <div className="find-caption">
            Recent searches<button onClick={() => updateHistory([])}>Clear history</button>
          </div>
          <div>
            {history.map((term) => (
              <button key={term} onClick={() => search(term)}>
                <History size={13} />
                {term}
              </button>
            ))}
          </div>
        </div>
      )}
      <div role="status" className="find-caption">
        {suggested ? 'Suggested' : matches.length + ' result' + (matches.length === 1 ? '' : 's')}
      </div>
      <div id={list} className="find-scroll" role="listbox" aria-label="Search suggestions">
        {results.map((item, i) => {
          const Icon = symbols[item.kind]
          return (
            <button
              type="button"
              role="option"
              tabIndex={-1}
              id={list + '-' + i}
              aria-selected={active === i}
              key={item.to}
              onClick={() => open(item)}
            >
              <Icon aria-hidden="true" size={18} />
              <span>
                {item.title}
                <span>{item.detail}</span>
              </span>
              <em>{item.kind}</em>
              <ArrowUpRight size={16} />
            </button>
          )
        })}
      </div>
      {!results.length && (
        <div className="find-none">
          No matches found.{' '}
          <button
            onClick={() => {
              search('')
              filter('All')
            }}
          >
            Reset search
          </button>
        </div>
      )}
      <div className="find-keys">
        ↑ ↓ Move <span>↵ Open</span>
        <span>Esc Close</span>
      </div>
    </dialog>
  )
}

export function GlobalSearch({
  rows,
  label = 'Search',
  shortcut = true,
  className = '',
}: {
  rows?: Entry[]
  label?: string
  shortcut?: boolean
  className?: string
}) {
  const [show, toggle] = useState(false)
  const { me } = useWorkspace()
  useEffect(() => {
    if (!shortcut) return
    function handle(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !event.shiftKey) {
        event.preventDefault()
        if (!document.querySelector('dialog[open]')) toggle(true)
      }
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  }, [shortcut])
  return (
    <>
      <button
        type="button"
        className={'hub-trigger ' + className}
        aria-label={label}
        aria-haspopup="dialog"
        aria-keyshortcuts={shortcut ? 'Control+k Meta+k' : undefined}
        onClick={() => toggle(true)}
      >
        <Search size={17} aria-hidden="true" />
        <span>{label}</span>
        {shortcut && (
          <kbd
            aria-hidden="true"
            data-keys={/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'}
          />
        )}
      </button>
      {show &&
        createPortal(
          <SearchBox
            key={me?.id ?? 'guest'}
            rows={rows ?? readRecords()}
            close={() => toggle(false)}
          />,
          document.body
        )}
    </>
  )
}
