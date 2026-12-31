export const title = 'Kanban board'
export const note =
  'Drag a record into a column or use its status menu with the keyboard. Changes also appear in Records.'
import { Select } from '../../ui'
import { phases, type Phase } from '../../records/model'
import { useCollection } from './records'
export default function Board() {
  const { rows, update, notice } = useCollection()
  function move(id: number, phase: Phase) {
    const row = rows.find((r) => r.id === id)
    if (row && row.phase !== phase) update({ type: 'save', id, fields: { ...row, phase } })
  }
  return (
    <>
      <output>{notice}</output>
      <div className="ex-grid orbit-board">
        {(['Planned', 'In progress', 'In review', 'Complete'] as Phase[]).map((phase) => (
          <section
            className="ex-box"
            key={phase}
            aria-label={phase}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              move(Number(e.dataTransfer.getData('application/orbit-record')), phase)
            }}
          >
            <h2>{phase}</h2>
            <p className="orbit-drop">Drop a record here</p>
            {rows
              .filter((row) => row.phase === phase)
              .map((row) => (
                <div
                  key={row.id}
                  className="ex-result"
                  draggable
                  onDragStart={(e) =>
                    e.dataTransfer.setData('application/orbit-record', String(row.id))
                  }
                >
                  <strong style={{ display: 'block', cursor: 'grab' }}>⠿ {row.title}</strong>
                  <Select
                    label={'Move REC-' + row.id}
                    options={phases}
                    value={phase}
                    onChange={(e) => {
                      move(row.id, e.target.value as Phase)
                      requestAnimationFrame(() =>
                        document.getElementById('move-' + row.id)?.focus()
                      )
                    }}
                    id={'move-' + row.id}
                  />
                </div>
              ))}
          </section>
        ))}
      </div>
    </>
  )
}
