import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button, Input } from '../../ui'
import { loginDestination } from '../../router/loginDestination'
import { opportunities } from '../opportunities'
import { CodeStep, Frame, Password, Success, useAuthPaths } from './Shared'
import { createAccount, demoEmail, lookup, passwordProblem, validEmail } from './simulation'

export function Registration() {
  const [search] = useSearchParams()
  const paths = useAuthPaths()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreed, accept] = useState(false)
  const [submitted, submit] = useState(false)
  const [stage, move] = useState<'form' | 'verify' | 'done'>('form')
  const issues = {
    name: name.trim().length < 2 ? 'Enter a name with at least two characters.' : '',
    email: !validEmail(email)
      ? 'Use a fictional address ending in @example.test.'
      : lookup(email)
        ? 'That email already has a demo account.'
        : '',
    password: passwordProblem(password),
    agreement: agreed ? '' : 'Accept the demo agreement to continue.',
  }
  if (stage === 'done') {
    const job = opportunities.find((j) => j.title === search.get('apply'))
    return (
      <Success
        title="Email verified"
        description="Your demo account is ready. It lasts until you reload the portal."
        to={
          job
            ? '/applicant?opportunity=' + encodeURIComponent(job.title)
            : loginDestination(search, [])
        }
        label={job ? 'Continue application' : 'Continue to workspace'}
      />
    )
  }
  if (stage === 'verify')
    return (
      <CodeStep
        email={demoEmail(email)}
        back={() => move('form')}
        complete={() => {
          if (lookup(email)) {
            move('form')
            return
          }
          createAccount(name, email, password)
          setPassword('')
          move('done')
        }}
      />
    )
  return (
    <Frame
      testId="page-register"
      title="Create your account"
      description="Use a fictional name and a demo-only password."
      step="Step 1 of 2"
    >
      <form
        noValidate
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault()
          submit(true)
          if (!Object.values(issues).some(Boolean)) move('verify')
        }}
      >
        <Input
          label="Full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={60}
          error={submitted ? issues.name : ''}
        />
        <Input
          label="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
          required
          maxLength={100}
          placeholder="alex@example.test"
          error={submitted ? issues.email : ''}
        />
        <Password
          label="Demo password"
          value={password}
          change={setPassword}
          hint="Use 8 or more characters starting with demo-"
          error={submitted ? issues.password : ''}
        />
        <p className="auth-final">
          <Link to="/legal/terms">Terms of use</Link> ·{' '}
          <Link to="/legal/privacy">Privacy notice</Link>
        </p>
        <label className="check">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => accept(e.target.checked)}
            required
            aria-invalid={submitted && !agreed}
            aria-describedby={submitted && !agreed ? 'agreement-hint' : undefined}
          />
          I agree to use fictional details only in this demo.
        </label>
        {submitted && !agreed && (
          <div role="alert" id="agreement-hint">
            {issues.agreement}
          </div>
        )}
        <Button type="submit">Create demo account</Button>
      </form>
      <p className="auth-final">
        Already registered? <Link to={paths.login}>Log in</Link>
      </p>
    </Frame>
  )
}
