import { useEffect, useState } from 'react'
import { RefreshCw, Timer, Wifi, Wrench } from 'lucide-react'
import { Button } from '../../ui'
import { StatusPanel } from '../../pages/system/StatusPanel'
import './system-demo.css'

export const scenarios = ['offline', 'maintenance'] as const
export type Scenario = (typeof scenarios)[number]
const duration = 30

export function SystemDemo({ mode, resume }: { mode: Scenario; resume: () => void }) {
  const maintenance = mode === 'maintenance'
  const [deadline] = useState(() => Date.now() + duration * 1000)
  const [seconds, setSeconds] = useState(duration)
  const [checking, setChecking] = useState(false)
  const [result, setResult] = useState('')
  useEffect(() => {
    if (!maintenance) return
    // Derive the countdown from a deadline so a background tab can catch up.
    function tick() {
      const left = Math.ceil((deadline - Date.now()) / 1000)
      if (left <= 0) resume()
      else setSeconds(left)
    }
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [deadline, maintenance, resume])
  useEffect(() => {
    if (!checking) return
    const timer = window.setTimeout(() => {
      setChecking(false)
      setResult(
        maintenance
          ? 'Maintenance is still in progress. The page will resume automatically.'
          : 'Still offline. Choose Simulate reconnect to restore the demo connection.'
      )
    }, 550)
    return () => window.clearTimeout(timer)
  }, [checking, maintenance])

  return (
    <StatusPanel
      state={mode}
      label={maintenance ? 'Scheduled maintenance' : 'Connection lost'}
      title={maintenance ? 'Maintenance in progress' : 'You’re offline'}
      message={
        maintenance
          ? 'The workspace is temporarily paused for an update. This page will resume when the countdown ends.'
          : 'Your page is still open. Check the connection or simulate reconnecting to continue without reloading.'
      }
      feedback={result}
      progress={
        maintenance && (
          <div className="sys-time" aria-live="off">
            <div>
              <Timer size={16} aria-hidden="true" />
              Auto-resume in <strong role="timer">00:{String(seconds).padStart(2, '0')}</strong>
            </div>
            <progress aria-label="Maintenance progress" value={duration - seconds} max={duration} />
          </div>
        )
      }
    >
      <Button
        busy={checking}
        onClick={() => {
          setResult('')
          setChecking(true)
        }}
      >
        {!checking && <RefreshCw size={16} aria-hidden="true" />}
        {checking ? 'Checking…' : maintenance ? 'Check status' : 'Check connection'}
      </Button>
      <Button variant="secondary" onClick={resume}>
        {maintenance ? (
          <Wrench size={16} aria-hidden="true" />
        ) : (
          <Wifi size={16} aria-hidden="true" />
        )}
        {maintenance ? 'End maintenance' : 'Simulate reconnect'}
      </Button>
    </StatusPanel>
  )
}
