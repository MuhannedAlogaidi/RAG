import type { ReactNode } from 'react'
import { Button, IconButton } from './Controls'

export function ButtonGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly T[]
  value: T
  onChange: (value: T) => void
}) {
  return (
    <div className="ui-group" role="group" aria-label={label}>
      {options.map((option) => (
        <Button
          variant="quiet"
          key={option}
          aria-pressed={option === value}
          onClick={() => onChange(option)}
        >
          {option}
        </Button>
      ))}
    </div>
  )
}
export function Stepper({
  label,
  steps,
  current,
}: {
  label: string
  steps: readonly string[]
  current: number
}) {
  return (
    <ol className="ui-steps" aria-label={label}>
      {steps.map((step, index) => (
        <li key={step} aria-current={current === index ? 'step' : undefined}>
          <span aria-hidden="true">{index < current ? '✓' : index + 1}</span> {step}
        </li>
      ))}
    </ol>
  )
}
export function Progress({ label, value }: { label: string; value?: number }) {
  return (
    <label>
      {label}
      <progress max={100} value={value} />
    </label>
  )
}
export function Skeleton({ label }: { label: string }) {
  return (
    <div className="ui-skeleton" role="status">
      <span className="ui-sr">{label}</span>
      <i />
      <i />
      <i />
    </div>
  )
}
export function Chip({ children, onRemove }: { children: string; onRemove: () => void }) {
  return (
    <span className="ui-chip">
      {children}
      <IconButton label={'Remove ' + children} onClick={onRemove}>
        ×
      </IconButton>
    </span>
  )
}
export function Toast({ children, onDismiss }: { children: ReactNode; onDismiss: () => void }) {
  return (
    <div className="ui-toast" role="status">
      {children}
      <IconButton label="Dismiss" onClick={onDismiss}>
        ×
      </IconButton>
    </div>
  )
}
