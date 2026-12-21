import { accounts, enter, jobs, simulated } from '../../demo/store'
import { Link } from 'react-router-dom'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { loginDestination } from '../../router/loginDestination'
import { browserSession } from '../../services/auth/session'
import { demoMode, signIn } from '../../services/auth/signIn'

export default function LoginPage() {
  const navigate = useNavigate()
  const [search] = useSearchParams()
  const request = useRef<AbortController | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => () => request.current?.abort(), [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (request.current) return
    const form = event.currentTarget
    const fields = new FormData(form)
    const controller = new AbortController()
    request.current = controller
    setPending(true)
    setError(null)
    const username = fields.get('username')
    const passwordValue = fields.get('password')
    const message = await signIn(
      typeof username === 'string' ? username.trim() : '',
      typeof passwordValue === 'string' ? passwordValue : '',
      controller.signal
    )
    if (controller.signal.aborted) return
    const session = browserSession.getSnapshot()
    if (!message && session.status === 'authenticated') {
      await navigate(loginDestination(search, session.roles), { replace: true })
      return
    }
    request.current = null
    setPending(false)
    setError(message ?? 'Session not confirmed. Please try again.')
    const password = form.elements.namedItem('password')
    if (password instanceof HTMLInputElement) password.value = ''
  }

  if (simulated) {
    const job = jobs.find((j) => j.title === search.get('apply'))
    return (
      <section className="panel" data-testid="page-login">
        <h1>Login</h1>
        <p>Choose a fictional account. Changes reset when you reload.</p>
        {accounts().map((p) => (
          <button
            key={p.id}
            className="account"
            onClick={() => {
              enter(p.id)
              const destination = loginDestination(search, p.admin ? ['admin'] : [])
              const target = p.admin && !search.has('returnTo') ? '/admin/users' : destination
              void navigate(job ? '/applicant?job=' + encodeURIComponent(job.title) : target, {
                replace: true,
              })
            }}
          >
            <span>{p.name}</span>
            <span>{p.admin ? 'Administrator' : 'Candidate'} →</span>
          </button>
        ))}
        <p>
          <Link to="/auth/register">Create a demo account</Link>
        </p>
      </section>
    )
  }
  return (
    <section className="panel" data-testid="page-login">
      <h1>Login</h1>
      <p>
        {demoMode
          ? 'Demo only. Use a display name to try the app until you reload.'
          : 'Sign in to access your account.'}
      </p>
      <form method="post" onSubmit={submit} aria-busy={pending} noValidate>
        <p>
          <label htmlFor="username">{demoMode ? 'Display name' : 'Username'}</label>{' '}
          <input
            id="username"
            name="username"
            autoComplete={demoMode ? 'off' : 'username'}
            required
            disabled={pending}
          />
        </p>
        {!demoMode && (
          <p>
            <label htmlFor="password">Password</label>{' '}
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              disabled={pending}
            />
          </p>
        )}
        <button type="submit" disabled={pending}>
          {demoMode ? 'Start demo' : 'Sign in'}
        </button>
      </form>
      <output>{pending && 'Signing in…'}</output>
      {error && <p role="alert">{error}</p>}
    </section>
  )
}
