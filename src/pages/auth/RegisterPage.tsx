import { Button, Screen, Input } from '../../ui'
import { Link, useNavigate } from 'react-router-dom'
import { Feedback, PreviewNote } from '../../demo/Feedback'
import { register, simulated, useRequest } from '../../demo/store'
function Registration() {
  const request = useRequest()
  const navigate = useNavigate()
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        request.run(() => {
          register(String(data.get('name')), String(data.get('email')))
          void navigate('/app/dashboard', { replace: true })
        }, '')
      }}
    >
      <p>Create a candidate in this demo. Use fictional details only.</p>
      <Input label="Full name" name="name" required maxLength={60} autoComplete="off" />
      <Input
        label="Email"
        type="email"
        name="email"
        required
        placeholder="alex@example.test"
        autoComplete="off"
      />
      <Button type="submit" busy={request.pending}>
        Create demo account
      </Button>
      <Feedback request={request} />
      <p>
        Already registered? <Link to="/auth/login">Choose an account</Link>
      </p>
    </form>
  )
}
export default function RegisterPage() {
  return (
    <Screen panel data-testid="page-register" title="Register">
      {simulated ? <Registration /> : <PreviewNote />}
    </Screen>
  )
}
