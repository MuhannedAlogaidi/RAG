import { Recovery } from '../pages/errors/Recovery'
import { codes, statusCode } from '../pages/errors/status'
import { useState, useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ShieldCheck,
  ArrowRightLeft,
  Workflow as WorkflowIcon,
  Layers3,
  ClipboardList,
  Files,
  ChartColumn,
  Compass,
  Star,
  Trash2,
  LayoutGrid,
  List,
  Table2,
  PanelLeft,
  Search,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  ArrowDownUp,
  Settings2,
  FolderOpen,
  PenLine,
  Undo2,
  Orbit,
  Palette,
  Code2,
  BriefcaseBusiness,
  FlaskConical,
  ArrowLeft,
  Menu,
  Library,
  House,
  Ellipsis,
} from 'lucide-react'
import {
  type Change,
  type Entry,
  type Folder,
  defaults,
  phases,
  groups,
  applyChange,
  readRecords,
  writeRecords,
  project,
  problems,
} from './model'
import { SplitButton, Banner, Popover, Divider, Stack, Tabs, Dialog } from './Controls'
import { recordActor, logRecordChange } from '../demo/store'
import { Home, Dashboard } from '../demo/hub/Overview'
import { Workflow } from '../demo/workflow/Workflow'
import { InboxLink } from '../demo/workflow/Notifications'
import { FilesPage } from '../demo/forms/Files'
import { RequestPage } from '../demo/forms/Wizard'
import { GlobalSearch } from '../demo/hub/GlobalSearch'
import { Transfer } from './transfer/Transfer'
import { Editor } from './Editor'
import './workspace.css'
const folders: Folder[] = ['All records', 'Starred', 'Trash', ...groups]
const icons = [Layers3, Star, Trash2, Palette, Code2, BriefcaseBusiness, FlaskConical]
function Mark({ row }: { row: Entry }) {
  const index = groups.indexOf(row.group)
  const Icon = icons[3 + index]
  return (
    <span className={'rec-mark tone' + index}>
      <Icon />
    </span>
  )
}
function Status({ row }: { row: Entry }) {
  return <span className={'rec-status tone' + phases.indexOf(row.phase)}>{row.phase}</span>
}
const views = ['Table', 'Grid', 'List']
const pageSize = 7
export default function Workspace({
  section,
}: {
  section?:
    | 'Home'
    | 'Dashboard'
    | 'Forms'
    | 'Files'
    | 'Workflow'
    | 'Notifications'
    | 'Import & export'
}) {
  const [rows, setRows] = useState(readRecords)
  const [params, setParams] = useSearchParams()
  const { id, action } = useParams()
  const go = useNavigate()
  const { search, pathname } = useLocation()
  const [collapsed, collapse] = useState(false)
  const [collections, expandCollections] = useState(true)
  const [mobile, drawer] = useState(false)
  const [tools, showTools] = useState(false)
  const [fail, failNext] = useState(false)
  const [problem, setProblem] = useState('')
  const [busy, working] = useState(false)
  const pending = useRef<AbortController | null>(null)
  const [message, say] = useState('')
  const noticePath = useRef('')
  const [undo, setUndo] = useState<number[]>([])
  const [selected, select] = useState<number[]>([])
  const [confirm, ask] = useState<number[]>([])
  const [unavailable, setUnavailable] = useState(false)
  const [retry, retryChange] = useState<Change | null>(null)
  const [ascending, sort] = useState<boolean | null>(null)
  const [query, setQuery] = useState(params.get('q') || '')
  const folder = folders.find((v) => v === params.get('folder')) || 'All records'
  const view = views.find((v) => v === params.get('view')) || 'Table'
  const phase = phases.find((v) => v === params.get('phase')) || ''
  const [offline, disconnected] = useState(!navigator.onLine)
  const problemKey = offline ? 'offline' : problem
  const item = rows.find((r) => String(r.id) === id)
  const creating = id === 'new'
  const editing = action === 'edit' && item && !item.deleted
  const issue = problemKey || ((id && !creating && !item) || (action && !editing) ? '404' : '')
  const back = '/records' + search
  const list = project(rows, folder, query, phase)
  if (ascending !== null) list.sort((a, b) => a.title.localeCompare(b.title) * (ascending ? 1 : -1))
  const pages = Math.max(1, Math.ceil(list.length / pageSize))
  const page = Math.min(pages, Math.max(1, parseInt(params.get('page') || '1') || 1))
  const shown = list.slice((page - 1) * pageSize, page * pageSize)
  useEffect(() => {
    const off = () => disconnected(true),
      on = () => disconnected(false)
    window.addEventListener('offline', off)
    window.addEventListener('online', on)
    return () => {
      pending.current?.abort()
      window.removeEventListener('offline', off)
      window.removeEventListener('online', on)
    }
  }, [])
  useEffect(() => {
    setQuery(params.get('q') || '')
  }, [params])
  useEffect(() => {
    select([])
    ask([])
    drawer(false)
    retryChange(null)
    if (pathname !== noticePath.current) {
      say('')
      setUndo([])
    }
    document.documentElement.scrollTop = 0
    document.getElementById('workspace')?.focus({ preventScroll: true })
  }, [pathname])
  useEffect(() => {
    select([])
  }, [folder, query, phase])
  useEffect(() => {
    const visible = new Set(project(rows, folder, query, phase).map((r) => r.id))
    select((previous) =>
      previous.every((id) => visible.has(id)) ? previous : previous.filter((id) => visible.has(id))
    )
  }, [rows, folder, query, phase])
  function filter(changes: Record<string, string>, replace = false) {
    const next = new URLSearchParams(params)
    next.delete('page')
    for (const [k, v] of Object.entries(changes))
      if (v) next.set(k, v)
      else next.delete(k)
    setParams(next, { replace, flushSync: true })
  }
  function clear() {
    setQuery('')
    filter({ q: '', phase: '' })
  }
  function dismiss() {
    say('')
    setUndo([])
    retryChange(null)
  }
  async function run(change: Change) {
    if (pending.current) return null
    const controller = new AbortController()
    const actor = recordActor()
    pending.current = controller
    noticePath.current = pathname
    working(true)
    dismiss()
    try {
      await new Promise((resolve) => setTimeout(resolve, 420))
      if (controller.signal.aborted) {
        say('Request canceled. No changes saved.')
        return null
      }
      if (fail) {
        failNext(false)
        say('Simulated request failed. Nothing changed.')
        retryChange(change)
        return null
      }
      const next = applyChange(rows, change)
      logRecordChange(actor, change, rows, next)
      setRows(next)
      setUnavailable(!writeRecords(next))
      if (change.type === 'trash') {
        setUndo(change.ids)
        say('Moved to Trash.')
        select([])
        if (id) {
          noticePath.current = '/records'
          go(back)
        }
      }
      if (change.type === 'restore') {
        say('Restored to All records.')
        select([])
      }
      if (change.type === 'save') {
        noticePath.current = '/records/' + (change.id ?? next[0].id)
        if (section !== 'Forms') say('Record saved.')
      }
      return next
    } catch (error) {
      say(error instanceof Error ? error.message : 'Try again.')
      return null
    } finally {
      working(false)
      pending.current = null
    }
  }
  function toggle(ids: number[]) {
    const every = ids.every((k) => selected.includes(k))
    select(every ? selected.filter((k) => !ids.includes(k)) : [...new Set([...selected, ...ids])])
  }
  function star(row: Entry) {
    return (
      <button
        className={'icon ' + (row.star ? 'gold' : '')}
        aria-label={'Star ' + row.title}
        aria-pressed={row.star}
        disabled={busy}
        onClick={() => run({ type: 'star', ids: [row.id] })}
      >
        <Star fill={row.star ? 'currentColor' : 'none'} />
      </button>
    )
  }
  function actions(row: Entry) {
    return row.deleted ? (
      <button onClick={() => run({ type: 'restore', ids: [row.id] })} disabled={busy}>
        <Undo2 /> Restore
      </button>
    ) : (
      <Popover label={'Actions for ' + row.title} trigger={<Ellipsis />}>
        {(hide) => (
          <>
            <Link to={'/records/' + row.id + '/edit' + search}>
              <PenLine />
              Edit record
            </Link>
            <button
              onClick={() => {
                hide()
                ask([row.id])
              }}
            >
              <Trash2 />
              Move to Trash
            </button>
          </>
        )}
      </Popover>
    )
  }
  function folderLink(name: Folder) {
    const Icon = icons[folders.indexOf(name)]
    return (
      <Link
        key={name}
        title={name}
        aria-label={name}
        aria-current={!section && folder === name ? 'page' : undefined}
        to={name === folders[0] ? '/records' : '/records?folder=' + encodeURIComponent(name)}
        onClick={() => {
          drawer(false)
          setProblem('')
        }}
      >
        <Icon />
        <span>{name}</span>
        <small>{project(rows, name, '', '').length}</small>
      </Link>
    )
  }
  const links = (
    <>
      <div className="rec-logo">
        <Orbit /> <b>Orbit</b>
      </div>
      <div className="rec-menu">
        <Link
          to="/home"
          title="Home"
          aria-label="Home"
          aria-current={section === 'Home' ? 'page' : undefined}
          onClick={() => {
            drawer(false)
            setProblem('')
          }}
        >
          <House />
          <span>Home</span>
        </Link>
        <Link
          to="/dashboard"
          title="Dashboard"
          aria-label="Dashboard"
          aria-current={section === 'Dashboard' ? 'page' : undefined}
          onClick={() => {
            drawer(false)
            setProblem('')
          }}
        >
          <ChartColumn />
          <span>Dashboard</span>
        </Link>
        {(['Forms', 'Files', 'Workflow'] as const).map((name) => (
          <Link
            key={name}
            to={'/' + name.toLowerCase()}
            title={name}
            aria-label={name}
            aria-current={section === name ? 'page' : undefined}
            onClick={() => {
              drawer(false)
              setProblem('')
            }}
          >
            {name === 'Forms' ? <ClipboardList /> : name === 'Files' ? <Files /> : <WorkflowIcon />}
            <span>{name}</span>
          </Link>
        ))}
        <Link
          to="/transfer"
          title="Import & export"
          aria-label="Import & export"
          aria-current={section === 'Import & export' ? 'page' : undefined}
          onClick={() => {
            drawer(false)
            setProblem('')
          }}
        >
          <ArrowRightLeft />
          <span>Import &amp; export</span>
        </Link>
        {folders.slice(0, 3).map(folderLink)}
        <Divider />
        <button
          className="cap"
          aria-expanded={collections}
          onClick={() => expandCollections(!collections)}
        >
          Collections <ChevronDown />
        </button>
        {(collections || (collapsed && !mobile)) && <div>{groups.map(folderLink)}</div>}
      </div>
      <div className="rec-menu rec-bottom">
        <Link to="/ui" title="UI library">
          <Library />
          <span>UI library</span>
        </Link>
        <Link title="Opportunities" to="/opportunities">
          <Compass />
          <span>Opportunities</span>
        </Link>
        <Link title="Legal and privacy" to="/legal/cookies">
          <ShieldCheck />
          <span>Legal &amp; privacy</span>
        </Link>
        <Link title="Orbit landing page" to="/">
          <Orbit />
          <span>Orbit overview</span>
        </Link>
        <Divider />
        <button
          title="Demo tools"
          onClick={() => {
            drawer(false)
            showTools(true)
          }}
        >
          <Settings2 />
          <span>Demo tools</span>
        </button>
      </div>
    </>
  )
  const check = (row: Entry) => (
    <input
      type="checkbox"
      aria-label={'Select ' + row.title}
      checked={selected.includes(row.id)}
      onChange={() => toggle([row.id])}
    />
  )
  const titleOf = (r: Entry) => (
    <Link className="rec-title" to={'/records/' + r.id + search}>
      {r.title}
    </Link>
  )
  const code = statusCode(issue)
  const active = issue === 'offline' || issue === 'maintenance' ? problems[issue] : undefined
  const sorting = (
    <button
      className="sort"
      onClick={() => {
        sort(ascending === null ? true : ascending ? false : null)
        filter({})
      }}
    >
      <ArrowDownUp />
      {ascending === null ? 'Sort' : ascending ? 'A–Z' : 'Z–A'}
    </button>
  )
  return (
    <div className={'records' + (collapsed ? ' collapsed' : '')}>
      <a
        className="skip"
        href="#workspace"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('workspace')?.focus()
        }}
      >
        Skip to {section ?? 'records'}
      </a>
      <aside className="rec-aside" aria-label="Workspace navigation">
        {links}
      </aside>
      <div className="rec-body">
        <div className="rec-top">
          <button
            className="icon wide"
            aria-expanded={!collapsed}
            aria-label="Toggle sidebar"
            onClick={() => collapse(!collapsed)}
          >
            <PanelLeft />
          </button>
          <button className="icon narrow" aria-label="Open navigation" onClick={() => drawer(true)}>
            <Menu />
          </button>
          <Link to="/home">Workspace</Link>
          <ChevronRight />
          {section ? <span>{section}</span> : <Link to={back}>{folder}</Link>}
          {id && (
            <>
              <ChevronRight />
              <span>{creating ? 'New' : editing ? 'Edit' : 'Details'}</span>
            </>
          )}
          <GlobalSearch rows={rows} />
          <InboxLink />
          <div className="rec-demo">Demo</div>
        </div>
        <div role="main" className="rec-main" id="workspace" tabIndex={-1}>
          {unavailable && <p role="alert">Storage unavailable. Changes last until reload.</p>}
          {busy && (
            <div className="rec-banner" role="status">
              Saving… <button onClick={() => pending.current?.abort()}>Cancel request</button>
            </div>
          )}
          {message && (
            <Banner onClose={dismiss}>
              {message}{' '}
              {undo.length > 0 && (
                <button onClick={() => run({ type: 'restore', ids: undo })}>Undo</button>
              )}
              {retry && retry.type !== 'save' && retry.type !== 'import' && (
                <button onClick={() => run(retry)}>Retry</button>
              )}
              {retry?.type === 'import' && ' Confirm the import again to retry.'}
              {retry?.type === 'save' && ' Submit the form again to retry.'}
            </Banner>
          )}
          {code && (
            <Recovery
              code={code}
              title={code === '404' ? 'Record not found' : undefined}
              message={
                code === '404'
                  ? 'This record is unavailable. Return to the list to find another record.'
                  : code === '401'
                    ? 'Sign in to open your dashboard, or resume the demo in this tab.'
                    : undefined
              }
            >
              {code === '401' && <Link to="/auth/login">Sign in</Link>}
              {code === '400' && (
                <Link to="/records" onClick={() => setProblem('')}>
                  Clear filters
                </Link>
              )}
              {code === '403' && (
                <Link to="/dashboard" onClick={() => setProblem('')}>
                  Return to dashboard
                </Link>
              )}
              <button
                onClick={() => {
                  setProblem('')
                  if (!problem && code === '404') go(back)
                }}
              >
                {code === '500' || code === '503' ? 'Try again' : 'Resume workspace'}
              </button>
              {code !== '400' && (
                <Link to="/records" onClick={() => setProblem('')}>
                  All records
                </Link>
              )}
            </Recovery>
          )}
          {active && (
            <div className="rec-box">
              <h1>{active[0]}</h1>
              <p>{active[1]}</p>
              <Stack row>
                <button
                  className="filled"
                  onClick={() => {
                    disconnected(!navigator.onLine)
                    setProblem('')
                  }}
                >
                  {offline ? 'Check connection' : 'Resume workspace'}
                </button>
                <Link to="/records" onClick={() => setProblem('')}>
                  All records
                </Link>
              </Stack>
            </div>
          )}
          <div hidden={!!active || !!code}>
            {section === 'Home' ? (
              <Home rows={rows} />
            ) : section === 'Dashboard' ? (
              <Dashboard rows={rows} />
            ) : section === 'Import & export' ? (
              <Transfer
                busy={busy}
                rows={rows}
                save={(records) => run({ type: 'import', records })}
              />
            ) : section === 'Forms' ? (
              <RequestPage busy={busy} save={(fields) => run({ type: 'save', fields })} />
            ) : section === 'Files' ? (
              <FilesPage />
            ) : section === 'Workflow' || section === 'Notifications' ? (
              <Workflow notifications={section === 'Notifications'} />
            ) : creating || editing ? (
              <Editor
                key={id}
                initial={
                  item || {
                    ...defaults,
                    group: groups.find((g) => g === folder) || defaults.group,
                    phase: phase || defaults.phase,
                  }
                }
                id={item?.id}
                back={back}
                busy={busy}
                save={(fields) => run({ type: 'save', fields, id: item?.id })}
              />
            ) : item ? (
              <div className="rec-form">
                <Link to={back} className="back">
                  <ArrowLeft />
                  Back to {folder}
                </Link>
                <div className="rec-line">
                  <h1>{item.title}</h1>
                  <Stack row>
                    {star(item)}
                    {!item.deleted && (
                      <Link className="filled" to={pathname + '/edit' + search}>
                        <PenLine />
                        Edit
                      </Link>
                    )}
                    {actions(item)}
                  </Stack>
                </div>
                <div className="rec-box">
                  <Tabs
                    items={['Overview', 'Related', 'Activity']}
                    panels={[
                      <Stack key="info" gap={20}>
                        <div className="rec-row">
                          <Mark row={item} />
                          {item.group} · REC-{item.id}
                          <Status row={item} />
                        </div>
                        <div className="rec-notes">{item.notes || 'No description yet.'}</div>
                        <details name="metadata" open>
                          <summary>Record details</summary>
                          <p>Estimate · {item.estimate} h</p>
                          <p>Reference · {item.reference || 'None'}</p>
                        </details>
                        <details name="metadata">
                          <summary>Labels ({item.tags.length})</summary>
                          <p>{item.tags.join(' · ') || 'No labels'}</p>
                        </details>
                      </Stack>,
                      <Stack key="related">
                        {rows
                          .filter((r) => !r.deleted && r.id !== item.id && r.group === item.group)
                          .map((r) => (
                            <div key={r.id}>{titleOf(r)}</div>
                          ))}
                        {!rows.some(
                          (r) => !r.deleted && r.id !== item.id && r.group === item.group
                        ) && 'No related records.'}
                      </Stack>,
                      <ol key="history">
                        {item.history.map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ol>,
                    ]}
                  />
                </div>
              </div>
            ) : (
              <>
                <div className="rec-line rec-heading">
                  <div>
                    <h1>
                      {folder} <span className="rec-count">{list.length}</span>
                    </h1>
                    <p>Organize your workspace and track progress.</p>
                  </div>
                  {folder !== 'Trash' && (
                    <SplitButton
                      label="＋ New record"
                      action={() => go('/records/new' + search)}
                      options={[
                        { label: 'New in Design', action: () => go('/records/new?folder=Design') },
                        {
                          label: 'New in Research',
                          action: () => go('/records/new?folder=Research'),
                        },
                      ]}
                    />
                  )}
                </div>
                <div className="rec-tools">
                  <div className="rec-search">
                    <Search />
                    <input
                      type="search"
                      aria-label="Search records"
                      value={query}
                      onChange={(e) => {
                        setQuery(e.target.value)
                        filter({ q: e.target.value }, true)
                      }}
                      placeholder="Search records…"
                    />
                  </div>
                  <select
                    aria-label="Filter status"
                    value={phase}
                    onChange={(e) => filter({ phase: e.target.value })}
                  >
                    <option value="">All statuses</option>
                    {phases.map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                  {sorting}
                  <div role="group" aria-label="View" className="rec-views">
                    {views.map((v, i) => {
                      const Icon = [Table2, LayoutGrid, List][i]
                      return (
                        <button
                          key={v}
                          title={v}
                          aria-label={v + ' view'}
                          aria-pressed={view === v}
                          onClick={() => filter({ view: v, page: String(page) })}
                        >
                          <Icon />
                        </button>
                      )
                    })}
                  </div>
                </div>
                {!!selected.length && (
                  <div className="rec-banner">
                    <b>{selected.length} selected</b>
                    <button
                      disabled={busy}
                      onClick={() =>
                        folder === 'Trash' ? run({ type: 'restore', ids: selected }) : ask(selected)
                      }
                    >
                      {folder === 'Trash' ? 'Restore' : 'Move to Trash'}
                    </button>
                    {folder !== 'Trash' && (
                      <Link to="/transfer?mode=export" state={{ selected }}>
                        Export selected
                      </Link>
                    )}
                    <button onClick={() => select([])}>Clear selection</button>
                  </div>
                )}
                {!shown.length ? (
                  <div className="rec-empty">
                    <FolderOpen />
                    <h2>{phase || query ? 'No matching records' : 'No records here yet'}</h2>
                    {phase || query ? (
                      <button onClick={clear}>Clear filters</button>
                    ) : (
                      <Link to="/records">Browse all records</Link>
                    )}
                  </div>
                ) : view === 'Table' ? (
                  <div className="rec-table">
                    <table aria-label="Records">
                      <thead>
                        <tr>
                          <th>
                            <input
                              type="checkbox"
                              aria-label="Select this page"
                              checked={shown.every((r) => selected.includes(r.id))}
                              ref={(el) => {
                                if (el)
                                  el.indeterminate =
                                    shown.some((r) => selected.includes(r.id)) &&
                                    !shown.every((r) => selected.includes(r.id))
                              }}
                              onChange={() => toggle(shown.map((r) => r.id))}
                            />
                          </th>
                          <th
                            aria-sort={
                              ascending === null ? 'none' : ascending ? 'ascending' : 'descending'
                            }
                          >
                            Record
                          </th>
                          <th className="optional">Collection</th>
                          <th>Status</th>
                          <th aria-label="Actions" />
                        </tr>
                      </thead>
                      <tbody>
                        {shown.map((r) => (
                          <tr key={r.id}>
                            <td>{check(r)}</td>
                            <td>
                              <div className="rec-row">
                                <Mark row={r} />
                                <div>
                                  {titleOf(r)}
                                  <small>REC-{r.id}</small>
                                </div>
                              </div>
                            </td>
                            <td className="optional">{r.group}</td>
                            <td>
                              <Status row={r} />
                            </td>
                            <td>
                              <div className="rec-row">
                                {star(r)}
                                {actions(r)}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className={'rec-cards ' + view}>
                    {shown.map((r) => (
                      <div key={r.id} className="rec-tile">
                        <div className="rec-row">
                          {check(r)}
                          <Mark row={r} />
                          {titleOf(r)}
                        </div>
                        {view === 'Grid' && <p>{r.notes || 'No description'}</p>}
                        <div className="rec-row">
                          <Status row={r} />
                          {star(r)}
                          {actions(r)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {!!list.length && (
                  <div className="rec-line rec-pager">
                    <span>
                      {(page - 1) * pageSize + 1}–{(page - 1) * pageSize + shown.length} of{' '}
                      {list.length} records
                    </span>
                    <Stack row gap={7}>
                      <button
                        disabled={page <= 1}
                        aria-label="Previous page"
                        onClick={() => filter({ page: String(page - 1) })}
                      >
                        <ChevronLeft />
                      </button>{' '}
                      {page} / {pages}{' '}
                      <button
                        disabled={page >= pages}
                        aria-label="Next page"
                        onClick={() => filter({ page: String(page + 1) })}
                      >
                        <ChevronRight />
                      </button>
                    </Stack>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      {mobile && (
        <Dialog title="Navigation" close={() => drawer(false)}>
          {links}
        </Dialog>
      )}
      {tools && (
        <Dialog title="Demo tools" close={() => showTools(false)}>
          <p>Fictional records stay in this tab. The portal’s sample accounts are separate.</p>
          <label className="rec-row">
            <input type="checkbox" checked={fail} onChange={(e) => failNext(e.target.checked)} />
            Fail the next save
          </label>
          <h3>Preview a system state</h3>
          <Stack row gap={8}>
            {[...codes, ...Object.keys(problems)].map((x) => (
              <button
                key={x}
                onClick={() => {
                  setProblem(x)
                  showTools(false)
                }}
              >
                {x}
              </button>
            ))}
          </Stack>
        </Dialog>
      )}
      {!!confirm.length && (
        <Dialog title="Move to Trash?" close={() => ask([])}>
          <p>
            {confirm.length} {confirm.length === 1 ? 'record' : 'records'} will move to Trash. You
            can restore {confirm.length === 1 ? 'it' : 'them'} later.
          </p>
          <Stack row>
            <button onClick={() => ask([])}>Cancel</button>
            <button
              className="danger"
              onClick={() => {
                ask([])
                void run({ type: 'trash', ids: confirm })
              }}
            >
              Confirm move
            </button>
          </Stack>
        </Dialog>
      )}
    </div>
  )
}
