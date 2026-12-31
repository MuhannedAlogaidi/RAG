export const title = 'Favorites'
export const note =
  'Star a record and open its details. Return here to compare favorites and recently viewed records.'
import { Link } from 'react-router-dom'
import { Button } from '../../ui'
import { useCollection, readSetting } from './records'
import type { Entry } from '../../records/model'
export default function Favorites() {
  const { rows, notice, update } = useCollection()
  const recent = readSetting('recent')
    .split(',')
    .map((id) => rows.find((r) => r.id === Number(id)))
    .filter((r): r is Entry => !!r)
  const favorites = rows.filter((r) => r.star)
  function list(items: Entry[]) {
    return items.map((item) => (
      <div key={item.id} className="ex-line">
        <Link to={'/records/' + item.id}>{item.title}</Link>
        <Button variant="secondary" onClick={() => update({ type: 'star', ids: [item.id] })}>
          {item.star ? 'Unstar' : 'Star'} REC-{item.id}
        </Button>
      </div>
    ))
  }
  return (
    <>
      <output>{notice}</output>
      <h2>Starred</h2>
      {favorites.length ? list(favorites) : <p>Choose a record below.</p>}
      <h2>Recently viewed</h2>
      {recent.length ? list(recent) : <p>Open a record to see it here.</p>}
      <h2>More records</h2>
      {list(rows.filter((r) => !r.star))}
    </>
  )
}
