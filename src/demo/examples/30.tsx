export const title = 'Tree view'
export const note =
  'Use Right to expand a collection, Left to return to its parent and Up or Down to move. Press Enter to select a record.'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { groups } from '../../records/model'
import { useCollection } from './records'
export default function Tree() {
  const { rows } = useCollection()
  const [open, set] = useState<string[]>([]),
    [current, focus] = useState<string>(groups[0]),
    [chosen, pick] = useState('')
  const nodes = groups.flatMap((group) => [
    { id: String(group), name: String(group), parent: '' },
    ...rows
      .filter((r) => r.group === group && open.includes(group))
      .map((r) => ({ id: String(r.id), name: r.title, parent: String(group) })),
  ])
  const selected = rows.find((r) => String(r.id) === chosen)
  function move(id?: string) {
    if (id) {
      focus(id)
      document.getElementById('tree-' + id)?.focus()
    }
  }
  return (
    <>
      <div role="tree" aria-label="Record collections">
        {nodes.map(({ name, id, parent }, index) => {
          const expanded = open.includes(id)
          function activate() {
            if (parent) pick(id)
            else set(expanded ? open.filter((v) => v !== id) : [...open, id])
          }
          return (
            <div
              key={id}
              className="orbit-node"
              id={'tree-' + id}
              style={{ paddingInlineStart: parent ? 42 : 12 }}
              role="treeitem"
              aria-level={parent ? 2 : 1}
              aria-expanded={parent ? undefined : expanded}
              aria-selected={chosen === id}
              tabIndex={current === id ? 0 : -1}
              onFocus={() => focus(id)}
              onClick={() => {
                move(id)
                activate()
              }}
              onKeyDown={(e) => {
                switch (e.key) {
                  case 'ArrowRight':
                    if (!parent) {
                      if (!expanded) activate()
                      else if (nodes[index + 1]?.parent === id) move(nodes[index + 1].id)
                    }
                    break
                  case 'ArrowLeft':
                    if (parent) move(parent)
                    else if (expanded) activate()
                    break
                  case 'ArrowDown':
                    move(nodes[index + 1]?.id)
                    break
                  case 'ArrowUp':
                    move(nodes[index - 1]?.id)
                    break
                  case 'Home':
                    move(nodes[0].id)
                    break
                  case 'End':
                    move(nodes.at(-1)?.id)
                    break
                  case ' ':
                  case 'Enter':
                    activate()
                    break
                  default:
                    return
                }
                e.preventDefault()
              }}
            >
              <span aria-hidden="true">{parent ? '•' : expanded ? '−' : '+'} </span>
              {name}
            </div>
          )
        })}
      </div>
      {selected && (
        <Link className="ex-result" to={'/records/' + selected.id}>
          Open {selected.title}
        </Link>
      )}
    </>
  )
}
