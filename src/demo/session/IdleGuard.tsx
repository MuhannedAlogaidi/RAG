import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { browserSession } from '../../services/auth/session'
import { Button, Prompt } from '../../ui'
import { simulated } from '../simulated'

const idle = 15 * 60_000
const warning = 60_000
export const previewWarning = () => window.dispatchEvent(new Event('orbit:idle'))

export function IdleGuard() {
  const session = useSyncExternalStore(browserSession.subscribe, browserSession.getSnapshot)
  return simulated && session.status === 'authenticated' && !session.expiresAt ? (
    <IdleTimer key={session.user.id} user={session.user.id} />
  ) : null
}
function IdleTimer({ user }: { user: string }) {
  const [left, setLeft] = useState(0)
  const [renewed, notify] = useState(false)
  const renew = useRef(() => {})
  useEffect(() => {
    let end = Date.now() + idle
    let handle: number
    const valid = () => browserSession.getSnapshot().user?.id === user
    function check() {
      clearTimeout(handle)
      if (!valid()) return
      const remaining = end - Date.now()
      if (remaining <= 0) {
        browserSession.logout()
        return
      }
      setLeft(remaining <= warning ? Math.ceil(remaining / 1000) : 0)
      handle = window.setTimeout(
        check,
        remaining > warning ? remaining - warning : Math.min(remaining, 1000)
      )
    }
    function activity() {
      if (end - Date.now() > warning) end = Date.now() + idle
      check()
    }
    function preview() {
      if (end - Date.now() > warning) end = Date.now() + warning
      check()
    }
    renew.current = () => {
      if (!valid() || Date.now() >= end) {
        check()
        return
      }
      end = Date.now() + idle
      notify(true)
      check()
    }
    check()
    const events = ['pointerdown', 'keydown', 'input', 'wheel']
    events.forEach((name) => window.addEventListener(name, activity, true))
    window.addEventListener('orbit:idle', preview)
    window.addEventListener('focus', check)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearTimeout(handle)
      events.forEach((name) => window.removeEventListener(name, activity, true))
      window.removeEventListener('orbit:idle', preview)
      window.removeEventListener('focus', check)
      document.removeEventListener('visibilitychange', check)
    }
  }, [user])
  useEffect(() => {
    if (renewed) {
      const timeout = window.setTimeout(() => notify(false), 3000)
      return () => window.clearTimeout(timeout)
    }
  }, [renewed])
  if (!left)
    return renewed ? (
      <div role="status" className="system-toast">
        Session extended for 15 minutes
      </div>
    ) : null
  return (
    <Prompt title="Still working?">
      <p>For your privacy, this demo session will end after 15 minutes of inactivity.</p>
      <time role="timer" aria-label="Time until sign-out">
        {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
      </time>
      <progress aria-label="Time remaining" value={left} max={60} />
      <p>Stay signed in to keep working on this page.</p>
      <div className="actions">
        <Button onClick={() => renew.current()}>Stay signed in</Button>
        <Button variant="secondary" onClick={() => browserSession.logout()}>
          End session
        </Button>
      </div>
    </Prompt>
  )
}
