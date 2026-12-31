import { useRef, useState } from 'react'
import { GripVertical, MoreHorizontal } from 'lucide-react'
import { IconButton } from './Controls'
import { ActionsMenu } from './ActionsMenu'
export function ReorderList({
  initial,
  onChange,
}: {
  initial: string[]
  onChange?: (list: string[]) => void
}) {
  const [list, set] = useState(initial)
  const [menu, open] = useState('')
  const [note, say] = useState('')
  const [target, mark] = useState('')
  const dragging = useRef('')
  const focus = useRef<HTMLButtonElement | null>(null)
  function move(item: string, index: number) {
    if (index < 0 || index >= list.length || !list.includes(item)) return
    const next = list.filter((v) => v !== item)
    next.splice(index, 0, item)
    set(next)
    onChange?.(next)
    say(item + ' moved to position ' + (index + 1))
  }
  function show(item: string, trigger: HTMLButtonElement) {
    focus.current = trigger
    open(item)
  }
  return (
    <>
      <ol className="ui-order">
        {list.map((item, i) => (
          <li
            key={item}
            draggable
            data-over={target === item}
            onDragStart={(e) => {
              dragging.current = item
              e.dataTransfer.effectAllowed = 'move'
              e.dataTransfer.setData('text/plain', item)
            }}
            onDragOver={(e) => {
              if (dragging.current) {
                e.preventDefault()
                mark(item)
              }
            }}
            onDragEnd={() => {
              dragging.current = ''
              mark('')
            }}
            onDrop={(e) => {
              e.preventDefault()
              move(dragging.current, i)
              mark('')
              dragging.current = ''
            }}
            onContextMenu={(e) => {
              e.preventDefault()
              show(item, e.currentTarget.querySelector('button')!)
            }}
          >
            <GripVertical aria-hidden="true" size={18} />
            <button
              type="button"
              className="order-name"
              aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown Shift+F10"
              onClick={(e) => show(item, e.currentTarget)}
              onKeyDown={(e) => {
                if (e.altKey && ['ArrowUp', 'ArrowDown'].includes(e.key)) {
                  e.preventDefault()
                  move(item, i + (e.key === 'ArrowUp' ? -1 : 1))
                }
                if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
                  e.preventDefault()
                  show(item, e.currentTarget)
                }
              }}
            >
              {item}
            </button>
            <IconButton
              variant="quiet"
              label={'Actions for ' + item}
              aria-haspopup="menu"
              aria-expanded={menu === item}
              onClick={(e) => show(item, e.currentTarget)}
            >
              <MoreHorizontal size={18} />
            </IconButton>
            {menu === item && (
              <ActionsMenu
                label={'Actions for ' + item}
                close={(restore) => {
                  open('')
                  if (restore) focus.current?.focus()
                }}
                items={[
                  { label: 'Move to top', run: () => move(item, 0) },
                  { label: 'Move to bottom', run: () => move(item, list.length - 1) },
                ]}
              />
            )}
          </li>
        ))}
      </ol>
      <output className="ex-result">
        {note || 'Drag or use the keyboard to change the order.'}
      </output>
    </>
  )
}
