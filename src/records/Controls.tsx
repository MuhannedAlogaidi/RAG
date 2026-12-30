import { useRef, useEffect, useId, useState, type ReactNode, type CSSProperties } from 'react'
import { X, ChevronDown, Check, Info } from 'lucide-react'
export function Stack({
  row = false,
  gap = 12,
  children,
}: {
  row?: boolean
  gap?: number
  children: ReactNode
}) {
  return (
    <div
      className={'rec-stack' + (row ? ' horizontal' : '')}
      style={{ '--gap': gap + 'px' } as CSSProperties}
    >
      {children}
    </div>
  )
}
export function Divider() {
  return <hr />
}
export function Dialog({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const id = useId(),
    ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
    >
      <div className="rec-line">
        <h2 id={id}>{title}</h2>
        <button type="button" className="icon" onClick={close} aria-label="Close">
          <X />
        </button>
      </div>
      {children}
    </dialog>
  )
}
export function Banner({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return (
    <div className="rec-banner">
      <Info />
      <div role="status">{children}</div>
      <button className="icon" aria-label="Dismiss message" onClick={onClose}>
        <X />
      </button>
    </div>
  )
}
export function Popover({
  label,
  trigger,
  children,
  align = 'right',
}: {
  label: string
  trigger: ReactNode
  children: (hide: () => void) => ReactNode
  align?: 'left' | 'right'
}) {
  const id = useId(),
    ref = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const hide = () => {
    setOpen(false)
    ref.current?.focus()
  }
  return (
    <div
      className="rec-pop"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.preventDefault()
          hide()
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <button
        type="button"
        className="pop-trigger"
        ref={ref}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={label}
        onClick={() => setOpen(!open)}
      >
        {trigger}
      </button>
      {open && (
        <div className={'rec-panel ' + align} id={id}>
          {children(hide)}
        </div>
      )}
    </div>
  )
}
export function SplitButton({
  label,
  action,
  options,
}: {
  label: string
  action: () => void
  options: { label: string; action: () => void }[]
}) {
  return (
    <div className="rec-split">
      <button type="button" onClick={action}>
        {label}
      </button>
      <Popover label="More creation options" trigger={<ChevronDown />}>
        {(hide) =>
          options.map((o) => (
            <button
              key={o.label}
              type="button"
              onClick={() => {
                hide()
                o.action()
              }}
            >
              {o.label}
            </button>
          ))
        }
      </Popover>
    </div>
  )
}
export function MultiSelect({
  options,
  value,
  change,
}: {
  options: string[]
  value: string[]
  change: (next: string[]) => void
}) {
  function toggle(v: string) {
    change(value.includes(v) ? value.filter((x) => x !== v) : [...value, v])
  }
  return (
    <fieldset className="rec-multi">
      <legend>Labels</legend>
      <Stack row gap={6}>
        {value.map((v) => (
          <button type="button" key={v} aria-label={'Remove ' + v} onClick={() => toggle(v)}>
            {v}
            <X />
          </button>
        ))}
        <Popover
          label="Choose labels"
          trigger={
            <>
              Add label <ChevronDown />
            </>
          }
          align="left"
        >
          {() =>
            options.map((v) => (
              <button
                type="button"
                key={v}
                aria-pressed={value.includes(v)}
                onClick={() => toggle(v)}
              >
                {v}
                {value.includes(v) && <Check />}
              </button>
            ))
          }
        </Popover>
      </Stack>
    </fieldset>
  )
}
export function Tabs({ items, panels }: { items: string[]; panels: ReactNode[] }) {
  const [active, setActive] = useState(0),
    id = useId()
  return (
    <>
      <div role="tablist" aria-label="Record information">
        {items.map((v, i) => (
          <button
            key={v}
            id={id + i}
            role="tab"
            aria-controls={id + 'panel' + i}
            aria-selected={active === i}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => {
              const next = (
                {
                  ArrowRight: (i + 1) % items.length,
                  ArrowLeft: (i + items.length - 1) % items.length,
                  Home: 0,
                  End: items.length - 1,
                } as Record<string, number>
              )[e.key]
              if (next !== undefined) {
                e.preventDefault()
                setActive(next)
                document.getElementById(id + next)?.focus()
              }
            }}
          >
            {v}
          </button>
        ))}
      </div>
      {panels.map((node, i) => (
        <div
          key={items[i]}
          role="tabpanel"
          tabIndex={0}
          id={id + 'panel' + i}
          aria-labelledby={id + i}
          hidden={active !== i}
        >
          {node}
        </div>
      ))}
    </>
  )
}
export function Hint({ text }: { text: string }) {
  const id = useId()
  const [show, setShow] = useState(false)
  return (
    <span
      className="rec-hint"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
      onFocus={() => setShow(true)}
      onBlur={() => setShow(false)}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setShow(false)
      }}
    >
      <button
        type="button"
        className="icon"
        aria-label="Reference format"
        aria-describedby={show ? id : undefined}
        onClick={() => setShow(true)}
      >
        <Info />
      </button>
      {show && (
        <span role="tooltip" id={id}>
          {text}
        </span>
      )}
    </span>
  )
}
