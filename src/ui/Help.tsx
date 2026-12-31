import { useState, useId, useRef, useLayoutEffect, type ReactNode } from 'react'
import { Button } from './Controls'
export function Hint({ label, text }: { label: string; text: string }) {
  const id = useId()
  const [visible, show] = useState(false)
  return (
    <div
      className="help-anchor"
      onMouseEnter={() => show(true)}
      onMouseLeave={() => show(false)}
      onKeyDown={(e) => {
        if (e.key === 'Escape') show(false)
      }}
    >
      <Button
        variant="secondary"
        aria-describedby={visible ? id : undefined}
        onClick={() => show(true)}
        onFocus={() => show(true)}
        onBlur={() => show(false)}
      >
        {label}
      </Button>
      {visible && (
        <div role="tooltip" id={id}>
          {text}
        </div>
      )}
    </div>
  )
}
export function InfoPopover({ label, children }: { label: string; children: ReactNode }) {
  const id = useId()
  const [open, set] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (!open) return
    panel.current?.focus()
    const close = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) set(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])
  function dismiss() {
    set(false)
    root.current?.querySelector('button')?.focus()
  }
  return (
    <div
      className="help-anchor"
      ref={root}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(false)
      }}
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') {
          e.preventDefault()
          dismiss()
        }
      }}
    >
      <Button aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => set(!open)}>
        {label}
      </Button>
      {open && (
        <div role="region" aria-label={label} id={id} tabIndex={-1} ref={panel}>
          {children}
          <Button variant="quiet" onClick={dismiss}>
            Close popover
          </Button>
        </div>
      )}
    </div>
  )
}
