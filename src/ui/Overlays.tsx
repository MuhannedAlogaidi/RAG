import { useId, useRef, type ReactNode } from 'react'
import { Button, IconButton } from './Controls'
export function Dialog({
  trigger,
  title,
  children,
  drawer = false,
}: {
  trigger: string
  title: string
  drawer?: boolean
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  return (
    <>
      <Button variant="secondary" aria-haspopup="dialog" onClick={() => ref.current?.showModal()}>
        {trigger}
      </Button>
      <dialog className={drawer ? 'ui-drawer' : ''} aria-labelledby={id} ref={ref}>
        <div className="bar">
          <h2 id={id}>{title}</h2>
          <IconButton label="Close" onClick={() => ref.current?.close()}>
            ×
          </IconButton>
        </div>
        {children}
      </dialog>
    </>
  )
}
export function Dropdown({
  label,
  items,
}: {
  label: string
  items: readonly { label: string; action: () => void }[]
}) {
  const id = useId()
  const ref = useRef<HTMLDivElement>(null)
  return (
    <>
      <Button variant="secondary" popoverTarget={id}>
        {label} ▾
      </Button>
      <div className="ui-dropdown" id={id} ref={ref} popover="auto">
        {items.map((item) => (
          <Button
            key={item.label}
            variant="quiet"
            onClick={() => {
              ref.current?.hidePopover()
              item.action()
            }}
          >
            {item.label}
          </Button>
        ))}
      </div>
    </>
  )
}
