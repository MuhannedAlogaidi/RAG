export const title = 'Calendar'
export const note =
  'Move between months, select a day and add an event. Choose an existing event to move, rename or delete it.'
import { useState } from 'react'
import { Input, Button } from '../../ui'
function stamp(d: Date) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
type Appointment = { id: string; day: string; name: string }
export default function Calendar() {
  const [month, view] = useState(() => new Date()),
    [day, select] = useState(() => stamp(month)),
    [name, edit] = useState(''),
    [id, pick] = useState('')
  const [events, set] = useState<Appointment[]>([])
  const y = month.getFullYear(),
    m = month.getMonth(),
    offset = new Date(y, m, 1).getDay()
  function reset() {
    pick('')
    edit('')
  }
  function move(i: number) {
    const d = new Date(y, m + i, 1)
    view(d)
    select(stamp(d))
    reset()
  }
  return (
    <>
      <div className="ex-line">
        <Button variant="secondary" onClick={() => move(-1)}>
          Previous month
        </Button>
        <strong>{month.toLocaleDateString('en', { month: 'long', year: 'numeric' })}</strong>
        <Button variant="secondary" onClick={() => move(1)}>
          Next month
        </Button>
      </div>
      <div className="orbit-days">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
          <strong key={d}>{d}</strong>
        ))}
        {Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => {
          const value = stamp(new Date(y, m, i + 1)),
            count = events.filter((e) => e.day === value).length
          return (
            <button
              className={day === value ? '' : 'secondary'}
              key={value}
              aria-pressed={day === value}
              style={{ gridColumnStart: i ? undefined : offset + 1 }}
              aria-label={String(i + 1) + ' · ' + count + ' events'}
              onClick={() => {
                select(value)
                reset()
              }}
            >
              {i + 1}
              {count ? ' •' : ''}
            </button>
          )
        })}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!day || !name.trim()) return
          set([
            ...events.filter((ev) => ev.id !== id),
            { id: id || crypto.randomUUID(), day, name: name.trim() },
          ])
          view(new Date(day + 'T12:00:00'))
          reset()
        }}
      >
        <div className="ex-grid">
          <Input
            label="Event date"
            type="date"
            value={day}
            min="1900-01-01"
            max="9999-12-31"
            required
            onChange={(e) => select(e.target.value)}
          />
          <Input
            label="Event name"
            required
            value={name}
            maxLength={64}
            onChange={(e) => edit(e.target.value)}
          />
        </div>
        <div className="ex-row">
          <Button type="submit" disabled={!day || !name.trim()}>
            {id ? 'Update event' : 'Add event'}
          </Button>
          {id && (
            <Button
              variant="danger"
              onClick={() => {
                set(events.filter((e) => e.id !== id))
                reset()
              }}
            >
              Delete event
            </Button>
          )}
        </div>
      </form>
      {events
        .filter((ev) => ev.day === day)
        .map((ev) => (
          <div className="ex-line" key={ev.id}>
            <strong>{ev.name}</strong>
            <Button
              variant="secondary"
              onClick={() => {
                pick(ev.id)
                edit(ev.name)
              }}
            >
              Edit {ev.name}
            </Button>
          </div>
        ))}
    </>
  )
}
