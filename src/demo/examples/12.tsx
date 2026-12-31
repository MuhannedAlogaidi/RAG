export const title = 'Onboarding'
export const note =
  'Pick a starting page and a display preference. Leave and return to resume the setup in this tab.'
import { useState } from 'react'
import { Choice, Button, Select, Stepper, Stack } from '../../ui'
import { Link } from 'react-router-dom'
import { useViewer } from '../store'
function Setup({ storage }: { storage: string }) {
  const [saved] = useState(() => {
    try {
      return sessionStorage.getItem(storage)
    } catch {
      return null
    }
  })
  const [step, go] = useState(saved ? 1 : 0),
    [page, choose] = useState(saved === 'Dashboard' ? 'Dashboard' : 'Home'),
    [compact, set] = useState(false),
    [warning, warn] = useState('')
  function move(next: number) {
    try {
      if (next === 1) sessionStorage.setItem(storage, page)
      else sessionStorage.removeItem(storage)
    } catch {
      warn('Storage unavailable. Progress will only last on this page.')
    }
    go(next)
  }
  return (
    <Stack gap={16}>
      <Stepper label="Welcome" steps={['Starting page', 'Layout', 'Ready']} current={step} />
      {step === 0 ? (
        <Select
          label="First page"
          options={['Home', 'Dashboard']}
          value={page}
          onChange={(e) => choose(e.target.value)}
        />
      ) : step === 1 ? (
        <>
          <strong>{saved ? 'Setup resumed' : 'Choose your layout'}</strong>
          <Choice
            label="Compact preview"
            checked={compact}
            onChange={(e) => set(e.target.checked)}
          />
        </>
      ) : null}
      <div className="ex-box" style={{ padding: compact ? 10 : 28 }}>
        <strong>{page}</strong>
        <p>
          {page === 'Home'
            ? 'Quick actions and your starred records'
            : 'Charts and collection summaries'}
        </p>
      </div>
      <div className="ex-row">
        {step < 2 ? (
          <>
            <Button onClick={() => move(step + 1)}>
              {step ? 'Finish setup' : 'Continue setup'}
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                choose('Home')
                set(false)
                move(2)
              }}
            >
              Skip setup
            </Button>
          </>
        ) : (
          <Link to={page === 'Home' ? '/home' : '/dashboard'}>Open {page}</Link>
        )}
        {step > 0 && (
          <Button variant="quiet" onClick={() => move(0)}>
            Start over
          </Button>
        )}
      </div>
      <output>{warning}</output>
    </Stack>
  )
}
export default function Welcome() {
  const storage = 'orbit.wizard.v1.' + (useViewer()?.id ?? 'guest') + '.welcome'
  return <Setup key={storage} storage={storage} />
}
