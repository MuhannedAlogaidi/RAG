import { type ComponentProps, type ReactNode } from 'react'
import { Button } from './Controls'
type Content = { children: ReactNode }
export function Screen({
  title,
  children,
  panel = false,
  className = '',
  ...props
}: ComponentProps<'section'> & { title: string; panel?: boolean }) {
  return (
    <section {...props} className={(panel ? 'panel ' : '') + className}>
      <h1>{title}</h1>
      {children}
    </section>
  )
}
export function SectionHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="bar">
      <h2>{title}</h2>
      {children}
    </div>
  )
}
export function Grid({ className = '', ...props }: ComponentProps<'div'>) {
  return <div className={'grid ' + className} {...props} />
}
export function Card(props: ComponentProps<'article'>) {
  return <article {...props} />
}
export function Metric({ label, value }: { label: string; value: ReactNode }) {
  return (
    <Card>
      {label}
      <strong>{value}</strong>
    </Card>
  )
}
export function Badge({
  tone = 'info',
  children,
}: Content & { tone?: 'info' | 'positive' | 'negative' | 'neutral' | 'warning' }) {
  return <span className={'tag tone-' + tone}>{children}</span>
}
export function Avatar({ name }: { name: string }) {
  return (
    <span className="avatar" title={name} aria-label={name} role="img">
      {name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase()}
    </span>
  )
}
export function Disclosure({
  summary,
  children,
  ...props
}: ComponentProps<'details'> & { summary: ReactNode }) {
  return (
    <details {...props}>
      <summary>{summary}</summary>
      {children}
    </details>
  )
}
export function Notice({
  tone = 'info',
  children,
}: Content & { tone?: 'info' | 'error' | 'success' | 'warning' }) {
  return (
    <div className={'notice message-' + tone} role={tone === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  )
}
export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <Card className="ui-empty">
      <h3>{title}</h3>
      {children}
    </Card>
  )
}
export function ErrorScreen({
  title,
  children,
  testId,
}: {
  title: string
  testId: string
  children: ReactNode
}) {
  return (
    <Screen title={title} data-testid={testId} panel>
      {children}
      <a href={location.protocol === 'file:' ? '#/' : '/'}>Return home</a>
    </Screen>
  )
}
export function ConfirmAction({
  message,
  confirmText,
  onConfirm,
  onCancel,
  busy,
}: {
  message: string
  confirmText: string
  onConfirm: () => void
  onCancel: () => void
  busy?: boolean
}) {
  return (
    <div className="actions">
      <strong>{message}</strong>
      <Button variant="danger" busy={busy} onClick={onConfirm}>
        {confirmText}
      </Button>
      <Button variant="secondary" disabled={busy} onClick={onCancel}>
        Cancel
      </Button>
    </div>
  )
}

export function FormSection({
  children,
  submitLabel,
  busy,
  feedback,
  onSave,
}: {
  children: ReactNode
  submitLabel: string
  busy?: boolean
  feedback?: ReactNode
  onSave: (fields: FormData) => void
}) {
  return (
    <form
      aria-busy={busy}
      onSubmit={(e) => {
        e.preventDefault()
        if (!busy) onSave(new FormData(e.currentTarget))
      }}
    >
      {children}
      <Button type="submit" busy={busy}>
        {submitLabel}
      </Button>
      {feedback}
    </form>
  )
}

type Space = 0 | 4 | 8 | 12 | 16 | 24 | 32
type Box = ComponentProps<'div'> & { gap?: Space }
function spacing(gap: Space) {
  return gap ? 'var(--space-' + gap + ')' : '0px'
}
export function Flex({
  gap = 12,
  align = 'center',
  justify = 'flex-start',
  className = '',
  style,
  ...props
}: Box & {
  align?: 'flex-start' | 'center' | 'stretch' | 'flex-end'
  justify?: 'flex-start' | 'space-between' | 'center' | 'flex-end'
}) {
  return (
    <div
      className={'ui-flex ' + className}
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: align,
        justifyContent: justify,
        gap: spacing(gap),
        ...style,
      }}
      {...props}
    />
  )
}
export function Stack({ gap = 16, className = '', style, ...props }: Box) {
  return (
    <div
      className={'ui-stack ' + className}
      style={{ display: 'flex', flexDirection: 'column', gap: spacing(gap), ...style }}
      {...props}
    />
  )
}
export function Divider({ space = 0 }: { space?: Space }) {
  return (
    <hr
      style={{
        border: 0,
        borderTop: '1px solid var(--line)',
        marginBlock: spacing(space),
        width: '100%',
      }}
    />
  )
}

export function Banner({
  title,
  action,
  onAction,
  dismiss,
  children,
}: {
  title: string
  action: string
  onAction: () => void
  dismiss: () => void
  children: ReactNode
}) {
  return (
    <section aria-label={title} className="ui-page-banner">
      <Flex justify="space-between">
        <div role="status">
          <strong>{title}</strong>
          <p>{children}</p>
        </div>
        <Flex gap={4}>
          <Button onClick={onAction}>{action}</Button>
          <Button variant="quiet" aria-label="Dismiss banner" onClick={dismiss}>
            ×
          </Button>
        </Flex>
      </Flex>
    </section>
  )
}
