import { Notice, Button, Screen, Input } from '../../ui'
import { opportunities } from '../../demo/opportunities'
import { accounts, enter, simulated } from '../../demo/store'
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
    const opportunity = opportunities.find((j) => j.title === search.get('apply'))
    return (
      <Screen panel data-testid="page-login" title="Login">
        <p>Choose a fictional account. Changes reset when you reload.</p>
        {accounts().map((p) => (
          <Button
            key={p.id}
            className="account"
            onClick={() => {
              enter(p.id)
              const destination = loginDestination(search, p.admin ? ['admin'] : [])
              const target = p.admin && !search.has('returnTo') ? '/admin/users' : destination
              void navigate(
                opportunity
                  ? '/applicant?opportunity=' + encodeURIComponent(opportunity.title)
                  : target,
                {
                  replace: true,
                }
              )
            }}
          >
            <span>{p.name}</span>
            <span>{p.admin ? 'Admin' : 'User'} →</span>
          </Button>
        ))}
        <p>
          <Link to="/auth/register">Create a demo account</Link>
        </p>
      </Screen>
    )
  }
  return (
    <Screen panel data-testid="page-login" title="Login">
      <p>
        {demoMode
          ? 'Demo only. Use a display name to try the app until you reload.'
          : 'Sign in to access your account.'}
      </p>
      <form method="post" onSubmit={submit} aria-busy={pending} noValidate>
        <Input
          label={demoMode ? 'Display name' : 'Username'}
          id="username"
          name="username"
          autoComplete={demoMode ? 'off' : 'username'}
          required
          disabled={pending}
        />
        {!demoMode && (
          <Input
            label="Password"
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            disabled={pending}
          />
        )}
        <Button type="submit" busy={pending}>
          {demoMode ? 'Start demo' : 'Sign in'}
        </Button>
      </form>
      <output>{pending && 'Signing in…'}</output>
      {error && <Notice tone="error">{error}</Notice>}
    </Screen>
  )
}
