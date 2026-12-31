import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Input, Prompt } from '../../ui'
import { deleteDemoAccount, matches, samplePassword } from '../auth/simulation'
import type { Person } from '../store'

export function DeleteAccount({ me }: { me: Person }) {
  const [confirm, setConfirm] = useState(false)
  const [password, setPassword] = useState('')
  const [error, warn] = useState('')
  const navigate = useNavigate()
  function close() {
    setConfirm(false)
    setPassword('')
    warn('')
  }
  return (
    <div className="acct-card">
      <h2>Delete account</h2>
      <p>
        Remove your demo profile, applications and support tickets from this simulation. Shared
        records and audit history remain. Reloading restores the sample accounts.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!matches(me, password)) {
            warn('Check your demo password.')
            return
          }
          warn('')
          setConfirm(true)
        }}
      >
        <Input
          type="password"
          autoComplete="off"
          label="Verify demo password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          hint={'Initial sample password is ' + samplePassword + '.'}
        />
        {error && <p role="alert">{error}</p>}
        <Button type="submit" variant="danger">
          Review deletion
        </Button>
      </form>
      {confirm && (
        <Prompt title="Delete this account?" cancel={close}>
          <p>
            Remove <strong>{me.email}</strong> and end this session? This cannot be undone in the
            current simulation.
          </p>
          <div className="actions">
            <Button variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                try {
                  const cleared = deleteDemoAccount(me.id, password)
                  void navigate('/account-deleted', {
                    replace: true,
                    flushSync: true,
                    state: { cleared },
                  })
                } catch (e) {
                  close()
                  warn(e instanceof Error ? e.message : 'Could not delete this account.')
                }
              }}
            >
              Delete my account
            </Button>
          </div>
        </Prompt>
      )}
    </div>
  )
}
