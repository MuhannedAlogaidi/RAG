import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  ClipboardList,
  ArrowUpRight,
  Plus,
  Star,
  LayoutGrid,
  Megaphone,
  ChartColumn,
  Folder,
} from 'lucide-react'
import { groups, type Entry } from '../../records/model'
import { useWorkspace } from '../store'
import { Landscape } from './Landing'
import { Summary } from './Summary'
import { recordStats } from './data'

function collectionLinks(rows: Entry[]) {
  return (
    <div className="hub-folders">
      {groups.map((group) => {
        const members = rows.filter((r) => r.group === group)
        const finished = members.filter((r) => r.phase === 'Complete').length
        return (
          <Link to={'/records?folder=' + group} key={group}>
            <Folder size={17} />
            <b>{group}</b>
            <span>
              {finished} of {members.length} complete
            </span>
            <ArrowUpRight size={16} />
          </Link>
        )
      })}
    </div>
  )
}
export function Home({ rows }: { rows: Entry[] }) {
  const { me } = useWorkspace()
  const visible = rows.filter((r) => !r.deleted)
  const starred = visible.filter((r) => r.star)
  const review = visible.filter((r) => r.phase === 'In review').length
  return (
    <div className="hub-home">
      <div className="hub-welcome">
        <Landscape />
        <div>
          <h1>{me ? 'Welcome back, ' + me.name.split(' ')[0] : 'Workspace home'}</h1>
          <p>
            {visible.length} active records · {review} in review · {starred.length} starred
          </p>
          <Link className="filled" to="/records/new">
            <Plus />
            New record
          </Link>
        </div>
      </div>
      <h2>Quick actions</h2>
      <div className="hub-actions">
        <Link to="/records">
          <LayoutGrid />
          Browse records
          <ArrowRight />
        </Link>
        <Link to="/dashboard">
          <ChartColumn />
          Check progress
          <ArrowRight />
        </Link>
        <Link to="/forms">
          <ClipboardList />
          New request
          <ArrowRight />
        </Link>
        <Link to="/opportunities">
          <Folder />
          Find opportunities
          <ArrowRight />
        </Link>
      </div>
      <div className="hub-duo">
        <div>
          <div className="rec-line">
            <h2>Starred records</h2>
            <Link to="/records?folder=Starred">View all</Link>
          </div>
          <div className="hub-pins">
            {starred.slice(0, 4).map((r) => (
              <Link key={r.id} to={'/records/' + r.id}>
                <Star fill="currentColor" />
                <b>{r.title}</b>
                <span>{r.phase}</span>
              </Link>
            ))}
            {!starred.length && (
              <p>
                Star a record to keep it here. <Link to="/records">Browse records</Link>
              </p>
            )}
          </div>
        </div>
        <div>
          <h2>Announcements</h2>
          <div className="hub-news">
            <Megaphone />
            <div>
              <b>Personalize your dashboard</b>
              <p>Choose the metrics you want to see in this tab.</p>
              <Link to="/dashboard">Open dashboard →</Link>
            </div>
          </div>
        </div>
      </div>
      <h2>Collections</h2>
      {collectionLinks(visible)}
    </div>
  )
}

export function Dashboard({ rows }: { rows: Entry[] }) {
  const [params, setParams] = useSearchParams()
  const current = groups.find((g) => g === params.get('folder')) ?? ''
  const visible = rows.filter((r) => !r.deleted && (!current || r.group === current))
  function target(name: string) {
    const search = new URLSearchParams()
    if (current) search.set('folder', current)
    if (name !== 'All records') search.set('phase', name)
    return '/records' + (search.size ? '?' + search.toString() : '')
  }
  return (
    <div className="hub-dash">
      <div className="rec-line">
        <h1>Dashboard</h1>
        <select
          aria-label="Dashboard collection"
          value={current}
          onChange={(e) => setParams(e.target.value ? { folder: e.target.value } : {})}
        >
          <option value="">All collections</option>
          {groups.map((group) => (
            <option key={group}>{group}</option>
          ))}
        </select>
      </div>
      <Summary
        title="Record overview"
        stats={recordStats(visible)}
        totalLabel="All records"
        storageName="records"
        defaults={['All records', 'In progress', 'In review', 'Complete']}
        target={target}
      />
      <h2>Collections</h2>
      {collectionLinks(rows.filter((r) => !r.deleted))}
    </div>
  )
}
