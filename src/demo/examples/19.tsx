export const title = 'Advanced data grid'
export const note =
  'Edit a record title inline and press Enter. Group by collection or status and hide a column, then revisit the grid.'
import { useState } from 'react'
import { Choice, Select, Input, Button } from '../../ui'
import { useCollection, readSetting, saveSetting } from './records'
export default function Grid() {
  const { rows, notice, update } = useCollection()
  const [group, set] = useState('Collection'),
    [show, toggle] = useState(() => readSetting('estimate') !== 'off')
  const field = group === 'Collection' ? 'group' : 'phase'
  return (
    <>
      <div className="ex-line">
        <Select
          label="Group by"
          value={group}
          onChange={(e) => set(e.target.value)}
          options={['Collection', 'Status']}
        />
        <Choice
          label="Show estimate"
          checked={show}
          onChange={() => {
            toggle(!show)
            saveSetting('estimate', show ? 'off' : 'on')
          }}
        />
      </div>
      <output>{notice}</output>
      {[...new Set(rows.map((r) => r[field]))].map((value) => (
        <section key={value}>
          <h2>{value}</h2>
          {rows
            .filter((r) => r[field] === value)
            .map((r) => (
              <form
                key={r.id}
                className="ex-line"
                onSubmit={(e) => {
                  e.preventDefault()
                  const title = String(new FormData(e.currentTarget).get('title'))
                  update({ type: 'save', id: r.id, fields: { ...r, title } })
                }}
              >
                <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                  <Input
                    label={'Title · REC-' + r.id}
                    name="title"
                    required
                    maxLength={100}
                    defaultValue={r.title}
                  />
                </div>
                {show && <span>{r.estimate} h</span>}
                <Button type="submit" variant="secondary" aria-label={'Save REC-' + r.id}>
                  Save
                </Button>
              </form>
            ))}
        </section>
      ))}
    </>
  )
}
