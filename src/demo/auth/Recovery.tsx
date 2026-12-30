import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Mail } from 'lucide-react'
import { Button, Input } from '../../ui'
import { Frame, Password, Success, useAuthPaths } from './Shared'
import {
  lastEmail,
  lookup,
  linkOwner,
  requestLink,
  resetPassword,
  passwordProblem,
  matches,
} from './simulation'

export function RequestReset() {
  const paths = useAuthPaths()
  const { search } = useLocation()
  const [email, setEmail] = useState(lastEmail)
  const [ticket, issue] = useState('')
  const [error, warn] = useState('')
  if (ticket)
    return (
      <Frame
        title="Check your demo inbox"
        description={
          'Your link for ' + email + ' works once and expires in five minutes. No email was sent.'
        }
      >
        <Link className="primary auth-cta" to={'/auth/reset/' + ticket + search}>
          <Mail size={18} />
          Open reset link
        </Link>
        <p className="auth-final">
          <Button variant="quiet" onClick={() => issue('')}>
            Request another link
          </Button>
        </p>
      </Frame>
    )
  return (
    <Frame
      title="Forgot your password?"
      description="Enter your demo email to generate a reset link here."
    >
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          const account = lookup(email)
          if (account?.status !== 'Active') {
            warn('Use a registered demo email such as maya@example.test.')
            return
          }
          issue(requestLink(account))
        }}
      >
        <Input
          label="Demo email"
          type="email"
          required
          placeholder="maya@example.test"
          autoComplete="off"
          error={error}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            warn('')
          }}
        />
        <Button type="submit">Send demo link</Button>
      </form>
      <p className="auth-final">
        <Link to={paths.login}>Back to login</Link>
      </p>
    </Frame>
  )
}
export function ResetPassword() {
  const { ticket = '' } = useParams()
  const paths = useAuthPaths()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [submitted, submit] = useState(false)
  const [done, finish] = useState(false)
  const [invalid, expire] = useState(false)
  const person = linkOwner(ticket)
  if (done)
    return (
      <Success
        title="Password updated"
        description="Use your new demo password the next time you log in during this visit."
        to={paths.login}
        label="Back to login"
      />
    )
  if (!person || invalid)
    return (
      <Frame
        title="Reset link unavailable"
        description="The link is invalid, expired or already used. Request another to continue."
      >
        <Link className="primary auth-cta" to={paths.recover} replace>
          Request another link
        </Link>
      </Frame>
    )
  const error =
    passwordProblem(password) ||
    (matches(person, password) ? 'Choose a different demo password.' : '')
  const mismatch = password !== confirm ? 'Passwords must match.' : ''
  return (
    <Frame
      title="Reset your password"
      description={'Choose a new demo password for ' + person.email + '.'}
    >
      <form
        noValidate
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault()
          submit(true)
          if (error || mismatch) return
          if (!resetPassword(ticket, password)) {
            expire(true)
            return
          }
          setPassword('')
          setConfirm('')
          finish(true)
        }}
      >
        <Password
          label="New demo password"
          value={password}
          change={setPassword}
          hint="Use 8 or more characters starting with demo-"
          error={submitted ? error : ''}
        />
        <Password
          label="Confirm demo password"
          value={confirm}
          change={setConfirm}
          error={submitted ? mismatch : ''}
        />
        <Button type="submit">Update password</Button>
      </form>
    </Frame>
  )
}
