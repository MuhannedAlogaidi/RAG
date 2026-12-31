export const title = 'Splash screen'
export const note = 'Follow startup progress, then simulate an interrupted launch and retry.'
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Orbit } from 'lucide-react'
import { Progress, Button, Stack } from '../../ui'
export default function Launch() {
  const [step, set] = useState(0)
  useEffect(() => {
    if (step < 0 || step === 4) return
    const id = setTimeout(() => set(step + 1), 300)
    return () => clearTimeout(id)
  }, [step])
  return (
    <Stack gap={16}>
      <div className="ex-row">
        <Orbit size={36} color="var(--accent)" />
        <h2>Orbit</h2>
      </div>
      <Progress label="Workspace startup" value={Math.max(0, step * 25)} />
      <output>
        {step < 0
          ? 'Launch interrupted.'
          : step === 4
            ? 'Workspace ready'
            : 'Preparing your workspace…'}
      </output>
      <div className="ex-row">
        {step === 4 && <Link to="/home">Enter workspace</Link>}
        <Button variant="secondary" onClick={() => set(step < 0 ? 0 : -1)}>
          {step < 0 ? 'Retry launch' : 'Simulate failure'}
        </Button>
      </div>
    </Stack>
  )
}
