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
      <label>
        Full name
        <input name="name" required maxLength={60} autoComplete="off" />
      </label>
      <label>
        Email
        <input
          type="email"
          name="email"
          required
          placeholder="alex@example.test"
          autoComplete="off"
        />
      </label>
      <button disabled={request.pending}>Create demo account</button>
      <Feedback request={request} />
      <p>
        Already registered? <Link to="/auth/login">Choose an account</Link>
      </p>
    </form>
  )
}
export default function RegisterPage() {
  return (
    <section className="panel" data-testid="page-register">
      <h1>Register</h1>
      {simulated ? <Registration /> : <PreviewNote />}
    </section>
  )
}
