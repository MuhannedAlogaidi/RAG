import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { BadgeCheck, Check, Eye, EyeOff, Orbit, Mail, ShieldCheck } from 'lucide-react'
import { Button, Input } from '../../ui'
import { attempts, challenge, recoveryCodes, verify } from './simulation'
import './auth.css'

type FrameProps = {
  title: string
  description: string
  children: ReactNode
  step?: string
  testId?: string
}
export function Frame({ title, description, children, step, testId }: FrameProps) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
  }, [title])
  return (
    <section className="auth-play" data-testid={testId}>
      <div className="auth-card">
        <div className="auth-brand">
          <Orbit aria-hidden="true" size={30} strokeWidth={2.3} />
          Orbit
        </div>
        {step && <div className="auth-step">{step}</div>}
        <h1 ref={heading} tabIndex={-1}>
          {title}
        </h1>
        <p className="auth-intro">{description}</p>
        {children}
      </div>
      <p className="auth-foot">
        <ShieldCheck aria-hidden="true" size={16} />
        Simulation only. Use fictional details.
      </p>
    </section>
  )
}

export function useAuthPaths() {
  const { search } = useLocation()
  return {
    login: '/auth/login' + search,
    register: '/auth/register' + search,
    recover: '/auth/recover' + search,
  }
}
export function Password({
  label,
  value,
  change,
  error,
  hint,
}: {
  label: string
  value: string
  change: (value: string) => void
  error?: string
  hint?: string
}) {
  const [visible, show] = useState(false)
  const Icon = visible ? EyeOff : Eye
  return (
    <div className="auth-secret">
      <Input
        required
        autoComplete="off"
        label={label}
        value={value}
        onChange={(e) => change(e.target.value)}
        type={visible ? 'text' : 'password'}
        maxLength={64}
        hint={hint}
        error={error}
      />
      <button
        type="button"
        className="auth-eye"
        aria-label={(visible ? 'Hide ' : 'Show ') + label.toLowerCase()}
        onClick={() => show(!visible)}
      >
        <Icon size={18} />
      </button>
    </div>
  )
}
export function Success({
  title,
  description,
  to,
  label,
}: {
  title: string
  description: string
  to: string
  label: string
}) {
  return (
    <Frame title={title} description={description} step="Complete">
      <div className="auth-tick">
        <BadgeCheck size={44} />
      </div>
      <Link className="primary auth-cta" to={to} replace>
        {label}
      </Link>
    </Frame>
  )
}

type CodeProps = { email: string; accountId?: string; complete: () => void; back: () => void }
export function CodeStep({ email, accountId, complete, back }: CodeProps) {
  const key = accountId ? 'login:' + accountId : 'verify:' + email
  const [current, setCode] = useState(() => challenge(key))
  const [now, tick] = useState(Date.now)
  const [alternative, switchMethod] = useState(false)
  const [input, setInput] = useState('')
  const [error, warn] = useState('')
  const [note, announce] = useState('')
  const field = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const timer = window.setInterval(() => tick(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  const remaining = Math.max(0, Math.ceil((current.expires - now) / 1000))
  const wait = Math.max(0, Math.ceil((attempts(key, now).unlock - now) / 1000))
  const expired = !alternative && remaining === 0
  const visibleError = error && (wait || !error.startsWith('Too many')) ? error : ''
  const backups = accountId ? recoveryCodes(key) : []
  function clear() {
    setInput('')
    warn('')
    announce('')
    field.current?.focus()
  }
  return (
    <Frame
      step="Step 2 of 2"
      title={
        alternative
          ? 'Use a recovery code'
          : accountId
            ? 'Two-step verification'
            : 'Verify your email'
      }
      description={
        alternative
          ? 'Enter one unused recovery code for ' + email + '.'
          : 'Enter the six-digit code for ' + email + '.'
      }
    >
      <div className="auth-inbox">
        <span>
          <Mail size={17} aria-hidden="true" />
          {alternative ? 'Demo recovery codes' : 'Demo inbox'}
        </span>
        {alternative ? (
          <div>
            {backups.map((c) => (
              <code key={c}>{c}</code>
            ))}
          </div>
        ) : (
          <code data-testid="demo-code">{current.code}</code>
        )}
      </div>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          if (wait || expired) return
          if (!input.trim()) {
            warn('Enter your code.')
            field.current?.focus()
            return
          }
          const message = verify(current, input, alternative)
          if (message) {
            tick(Date.now())
            warn(message)
            setInput('')
            field.current?.focus()
            return
          }
          complete()
        }}
      >
        <label htmlFor="auth-code">{alternative ? 'Recovery code' : 'Verification code'}</label>
        <input
          id="auth-code"
          ref={field}
          value={input}
          autoComplete="off"
          inputMode={alternative ? 'text' : 'numeric'}
          maxLength={alternative ? 8 : 6}
          placeholder={alternative ? 'A-000000' : '000000'}
          aria-describedby={visibleError ? 'code-help auth-error' : 'code-help'}
          aria-invalid={!!visibleError}
          disabled={!!wait || expired}
          onChange={(e) => {
            setInput(alternative ? e.target.value : e.target.value.replace(/\D/g, ''))
            warn('')
          }}
        />
        <div id="code-help" className="auth-help">
          {wait
            ? 'Try again in ' + wait + ' seconds.'
            : alternative
              ? 'Each recovery code works once.'
              : expired
                ? 'Code expired. Request a new one.'
                : 'Expires in ' +
                  Math.floor(remaining / 60) +
                  ':' +
                  String(remaining % 60).padStart(2, '0')}
        </div>
        {visibleError && (
          <div id="auth-error" role="alert">
            {visibleError}
          </div>
        )}
        <div role="status">{note}</div>
        <Button type="submit" disabled={!!wait || expired}>
          <Check size={17} />
          Verify
        </Button>
      </form>
      <div className="auth-options">
        {!alternative && (
          <Button
            variant="quiet"
            disabled={!!wait}
            onClick={() => {
              setCode(challenge(key, current.code))
              tick(Date.now())
              clear()
              announce('New code issued. The old code has expired.')
            }}
          >
            Resend code
          </Button>
        )}
        {accountId && (alternative || backups.length > 0) && (
          <Button
            variant="quiet"
            onClick={() => {
              switchMethod(!alternative)
              clear()
            }}
          >
            {alternative ? 'Use verification code' : 'Use a recovery code'}
          </Button>
        )}
      </div>
      <Button className="auth-back" variant="quiet" onClick={back}>
        Back to {accountId ? 'login' : 'registration'}
      </Button>
    </Frame>
  )
}
