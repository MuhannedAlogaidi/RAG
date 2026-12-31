import { useId, type ComponentProps, type ReactNode } from 'react'

type Action = ComponentProps<'button'> & {
  variant?: 'primary' | 'secondary' | 'danger' | 'quiet'
  busy?: boolean
}
export function Button({
  variant = 'primary',
  busy,
  disabled,
  className = '',
  type = 'button',
  children,
  ...props
}: Action) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || busy}
      aria-busy={busy}
      className={['ui-button', variant, className].join(' ')}
    >
      {busy && <span aria-hidden="true" className="spinner" />}
      {children}
    </button>
  )
}
export function IconButton({ label, ...props }: Action & { label: string }) {
  return <Button variant="quiet" {...props} aria-label={label} title={label} />
}

type FieldProps = { label: string; hint?: string; error?: string; id?: string }
function Field({ label, hint, error, id, children }: FieldProps & { children: ReactNode }) {
  return (
    <div className="ui-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {(error || hint) && (
        <div id={id + '-help'} role={error ? 'alert' : undefined} className="meta">
          {error || hint}
        </div>
      )}
    </div>
  )
}
function useField({ id, hint, error }: FieldProps, description?: string) {
  const generated = useId()
  const key = id ?? generated
  return {
    id: key,
    'aria-invalid': error ? true : undefined,
    'aria-describedby':
      [description, (error || hint) && key + '-help'].filter(Boolean).join(' ') || undefined,
  }
}
export function Input({ label, hint, error, id, ...props }: FieldProps & ComponentProps<'input'>) {
  const field = useField({ label, hint, error, id }, props['aria-describedby'])
  return (
    <Field {...{ label, hint, error }} id={field.id}>
      <input {...props} {...field} />
    </Field>
  )
}
export function TextArea({
  label,
  hint,
  error,
  id,
  ...props
}: FieldProps & ComponentProps<'textarea'>) {
  const field = useField({ label, hint, error, id }, props['aria-describedby'])
  return (
    <Field {...{ label, hint, error }} id={field.id}>
      <textarea {...props} {...field} />
    </Field>
  )
}
type SelectProps = Omit<ComponentProps<'select'>, 'children'> &
  FieldProps & {
    options: readonly (string | { label: string; value: string; disabled?: boolean })[]
    inline?: boolean
  }
export function Select({ label, hint, error, id, options, inline, ...props }: SelectProps) {
  const field = useField({ label, hint, error, id }, props['aria-describedby'])
  const control = (
    <select {...props} {...field} aria-label={inline ? label : undefined}>
      {options.map((option) => {
        const item = typeof option === 'string' ? { value: option, label: option } : option
        return (
          <option key={item.value} value={item.value} disabled={item.disabled}>
            {item.label}
          </option>
        )
      })}
    </select>
  )
  if (inline && !hint && !error) return control
  return (
    <Field {...{ label, hint, error }} id={field.id}>
      {control}
    </Field>
  )
}
export function SearchInput({
  label,
  ...props
}: Omit<ComponentProps<'input'>, 'type'> & { label: string }) {
  return <input placeholder={label} {...props} type="search" aria-label={label} />
}
type ChoiceProps = Omit<ComponentProps<'input'>, 'type'> & {
  label: string
  kind?: 'checkbox' | 'radio' | 'switch'
}
export function Choice({ label, kind = 'checkbox', ...props }: ChoiceProps) {
  return (
    <label className="check">
      <input
        {...props}
        type={kind === 'radio' ? 'radio' : 'checkbox'}
        role={kind === 'switch' ? 'switch' : undefined}
      />
      {label}
    </label>
  )
}
export function ChoiceGroup({
  legend,
  children,
  ...props
}: ComponentProps<'fieldset'> & { legend: string }) {
  return (
    <fieldset {...props}>
      <legend>{legend}</legend>
      {children}
    </fieldset>
  )
}

export function ReferenceInput({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (digits: string) => void
}) {
  const format = (digits: string) => digits.replace(/^(\d{3})(\d)/, '$1-$2')
  return (
    <Input
      label={label}
      value={format(value)}
      placeholder="123-456"
      hint="Six digits. The separator is added automatically."
      inputMode="numeric"
      autoComplete="off"
      required
      onKeyDown={(e) => {
        const { selectionStart: start, selectionEnd: end } = e.currentTarget
        if (start === end && start === 4 && e.key === 'Backspace') {
          e.preventDefault()
          onChange(value.slice(0, 2) + value.slice(3))
          const el = e.currentTarget
          requestAnimationFrame(() => el.setSelectionRange(2, 2))
        }
      }}
      onChange={(e) => {
        const el = e.currentTarget
        const digits = (s: string) => s.replace(/\D/g, '').slice(0, 6)
        const position = format(
          digits(el.value.slice(0, el.selectionStart ?? el.value.length))
        ).length
        onChange(digits(el.value))
        requestAnimationFrame(() => {
          if (el === document.activeElement) el.setSelectionRange(position, position)
        })
      }}
    />
  )
}
