import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, UserRound } from 'lucide-react'
import { Button, Input } from '../../ui'
import { isAdminPath } from '../admin/policy'
import { accounts, enter } from '../store'
import { opportunities } from '../opportunities'
import { loginDestination } from '../../router/loginDestination'
import { CodeStep, Frame, Password, useAuthPaths } from './Shared'
import {
  type Account,
  lastEmail,
  matches,
  lookup,
  rememberEmail,
  samplePassword,
  validEmail,
} from './simulation'

const providers = ['Google', 'Microsoft']
export function DemoLogin() {
  const go = useNavigate()
  const [search] = useSearchParams()
  const paths = useAuthPaths()
  const [remembered] = useState(lastEmail)
  const [remember, setRemember] = useState(!!remembered)
  const people = accounts()
  const requested = search.get('returnTo')
  const workflow = requested === '/workflow' || requested === '/notifications'
  const preset =
    workflow ||
    requested === '/app/support' ||
    requested === '/app/profile' ||
    requested === '/app/settings/security' ||
    isAdminPath(requested ?? '')
      ? people
          .filter((person) => ['applicant', 'reviewer', 'lee'].includes(person.id))
          .find((p) => p.id === search.get('sample'))
      : undefined
  const [email, setEmail] = useState(preset?.email ?? remembered)
  const [sample, setSample] = useState(preset?.id ?? '')
  const [password, setPassword] = useState(
    preset && matches(preset, samplePassword) ? samplePassword : ''
  )
  const [error, warn] = useState('')
  const [provider, setProvider] = useState('')
  const [selected, choose] = useState<Account>()
  function complete(selected: Account) {
    enter(selected.id)
    rememberEmail(remember ? selected.email : '')
    const destination = workflow
      ? requested
      : loginDestination(search, selected.admin ? ['admin'] : [])
    const opportunity = opportunities.find((j) => j.title === search.get('apply'))
    const target = selected.admin && !search.has('returnTo') ? '/admin/users' : destination
    void go(
      opportunity ? '/applicant?opportunity=' + encodeURIComponent(opportunity.title) : target,
      { replace: true }
    )
  }
  function identify(person: Account) {
    setPassword('')
    setSample('')
    warn('')
    if (person.status !== 'Active') {
      setProvider('')
      warn(
        person.status === 'Invited'
          ? 'Ask an admin to activate this invitation.'
          : 'This account is suspended.'
      )
      return
    }
    if (person.mfa) choose(person)
    else complete(person)
  }
  if (selected)
    return (
      <CodeStep
        email={selected.email}
        accountId={selected.id}
        back={() => {
          choose(undefined)
          setProvider('')
        }}
        complete={() => complete(selected)}
      />
    )
  if (provider)
    return (
      <Frame
        title={'Continue with ' + provider}
        description={'Choose a fictional account. Orbit will not contact ' + provider + '.'}
        step="Simulated sign-in"
      >
        <div className="auth-people">
          {people
            .filter((person) => ['applicant', 'reviewer', 'lee'].includes(person.id))
            .map((person) => (
              <Button key={person.id} variant="secondary" onClick={() => identify(person)}>
                <UserRound aria-hidden="true" size={18} />
                <span>
                  {person.name}
                  <span>
                    {person.email} · {person.admin ? 'Admin' : 'User'}
                  </span>
                </span>
                <ArrowRight size={16} />
              </Button>
            ))}
        </div>
        <Button variant="quiet" className="auth-back" onClick={() => setProvider('')}>
          Back to login
        </Button>
      </Frame>
    )
  const invalid = !!error && !validEmail(email)
  return (
    <Frame
      testId="page-login"
      title="Log in to Orbit"
      description="Use a sample account or your demo email."
    >
      <form
        noValidate
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault()
          const person = lookup(email)
          if (!validEmail(email)) {
            warn('Enter a fictional address ending in @example.test.')
            return
          }
          if (!person || !matches(person, password)) {
            warn('Check your demo email and password.')
            setPassword('')
            return
          }
          identify(person)
        }}
      >
        <label className="auth-sample">
          Sample account
          <select
            value={sample}
            onChange={(e) => {
              setSample(e.target.value)
              const p = people.find((a) => a.id === e.target.value)
              setEmail(p?.email || '')
              setPassword(p && matches(p, samplePassword) ? samplePassword : '')
              warn('')
            }}
          >
            <option value="">Choose a sample to fill the form</option>
            {people
              .filter((person) => ['applicant', 'reviewer', 'lee'].includes(person.id))
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} · {p.admin ? 'Admin' : 'User'}
                </option>
              ))}
          </select>
        </label>
        <Input
          label="Demo email"
          type="email"
          autoComplete="off"
          value={email}
          required
          placeholder="maya@example.test"
          error={invalid ? error : ''}
          onChange={(e) => {
            setSample('')
            setEmail(e.target.value)
            warn('')
          }}
        />
        <Password
          label="Demo password"
          value={password}
          change={(v) => {
            setSample('')
            setPassword(v)
            warn('')
          }}
          error={!invalid ? error : ''}
          hint={
            sample && !password
              ? 'Use the password you set for this sample.'
              : 'Initial sample password is ' + samplePassword + '.'
          }
        />
        <div className="auth-between">
          <label className="check">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => {
                setRemember(e.target.checked)
                if (!e.target.checked) rememberEmail('')
              }}
            />
            Remember email
          </label>
          <Link to={paths.recover}>Forgot password?</Link>
        </div>
        <Button type="submit">
          Continue <ArrowRight size={16} />
        </Button>
      </form>
      <div className="auth-separator">Or simulate sign-in with</div>
      <div className="auth-providers">
        {providers.map((name) => (
          <Button key={name} variant="secondary" onClick={() => setProvider(name)}>
            <span className={'auth-' + name} aria-hidden="true">
              {name[0]}
            </span>
            {name}
          </Button>
        ))}
      </div>
      <p className="auth-final">
        New to Orbit? <Link to={paths.register}>Create a demo account</Link>
      </p>
    </Frame>
  )
}
