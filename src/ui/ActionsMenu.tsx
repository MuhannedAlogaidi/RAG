import { useId, useRef, useLayoutEffect, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Button, IconButton } from './Controls'
export type MenuAction = { label: string; run: () => void }
export function ActionsMenu({
  items,
  label,
  close,
  start = 0,
}: {
  items: MenuAction[]
  label: string
  close: (restore: boolean) => void
  start?: number
}) {
  const menu = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    menu.current?.querySelectorAll('button')[start]?.focus()
  }, [start])
  return (
    <div
      className="ui-action-menu"
      role="menu"
      ref={menu}
      aria-label={label}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close(false)
      }}
      onKeyDown={(e) => {
        const options = Array.from(e.currentTarget.querySelectorAll('button'))
        const index = options.indexOf(document.activeElement as HTMLButtonElement)
        const positions: Record<string, number> = {
          Home: 0,
          End: items.length - 1,
          ArrowDown: (index + 1) % items.length,
          ArrowUp: (index + items.length - 1) % items.length,
        }
        if (e.key === 'Escape') {
          e.preventDefault()
          close(true)
        }
        if (Object.hasOwn(positions, e.key)) {
          e.preventDefault()
          options[positions[e.key]]?.focus()
        }
      }}
    >
      {items.map((item) => (
        <Button
          variant="quiet"
          key={item.label}
          role="menuitem"
          tabIndex={-1}
          onClick={() => {
            close(true)
            item.run()
          }}
        >
          {item.label}
        </Button>
      ))}
    </div>
  )
}
export function SplitButton({ label, run, items }: MenuAction & { items: MenuAction[] }) {
  const [start, open] = useState<number | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const id = useId()
  return (
    <div className="ui-split" ref={root}>
      <Button onClick={run}>{label}</Button>
      <IconButton
        id={id}
        label="More actions"
        aria-haspopup="menu"
        aria-expanded={start !== null}
        disabled={!items.length}
        onMouseDown={(e) => {
          if (start !== null) e.preventDefault()
        }}
        onClick={() => open(start === null ? 0 : null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault()
            open(e.key === 'ArrowDown' ? 0 : items.length - 1)
          }
        }}
      >
        <ChevronDown size={17} />
      </IconButton>
      {start !== null && (
        <ActionsMenu
          items={items}
          label="More actions"
          start={start}
          close={(restore) => {
            open(null)
            if (restore) root.current?.querySelectorAll('button')[1]?.focus()
          }}
        />
      )}
    </div>
  )
}
