import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Wifi, WifiOff, RefreshCw } from 'lucide-react'
import { Button } from '../../ui'
import { StatusPanel } from './StatusPanel'

type Connection = 'online' | 'offline' | 'dismissed' | 'restored'

export function ConnectionMonitor() {
  const [state, setState] = useState<Connection>(() =>
    navigator.onLine === false ? 'offline' : 'online'
  )
  useEffect(() => {
    function offline() {
      setState('offline')
    }
    function online() {
      setState((current) => (current === 'online' ? current : 'restored'))
    }
    window.addEventListener('offline', offline)
    window.addEventListener('online', online)
    return () => {
      window.removeEventListener('offline', offline)
      window.removeEventListener('online', online)
    }
  }, [])
  useEffect(() => {
    if (state !== 'restored') return
    const timer = window.setTimeout(() => setState('online'), 3500)
    return () => window.clearTimeout(timer)
  }, [state])

  if (state === 'online') return null
  if (state === 'restored')
    return (
      <div className="system-toast" role="status">
        <Wifi aria-hidden="true" size={16} />
        Connection restored
      </div>
    )
  if (state === 'dismissed')
    return (
      <button type="button" className="system-toast" onClick={() => setState('offline')}>
        <WifiOff aria-hidden="true" size={16} />
        Offline · Check connection
      </button>
    )
  return (
    <OfflineDialog dismiss={() => setState('dismissed')} restore={() => setState('restored')} />
  )
}

function OfflineDialog({ dismiss, restore }: { dismiss: () => void; restore: () => void }) {
  const panel = useRef<HTMLDialogElement>(null)
  const [failed, setFailed] = useState(false)
  // Close before React detaches the dialog so the browser can restore input focus.
  useLayoutEffect(() => {
    const node = panel.current!
    node.showModal()
    return () => node.close()
  }, [])
  return (
    <dialog className="system-dialog" ref={panel} aria-label="Connection lost" onCancel={dismiss}>
      <StatusPanel
        state="offline"
        label="Connection lost"
        title="You’re offline"
        message="Check your network connection. This message will close automatically when your browser comes back online."
        feedback={failed ? 'Still offline. Check your Wi-Fi or network cable and try again.' : ''}
      >
        <Button onClick={() => (navigator.onLine ? restore() : setFailed(true))}>
          <RefreshCw size={16} aria-hidden="true" />
          Check connection
        </Button>
        <Button variant="secondary" onClick={dismiss}>
          Dismiss
        </Button>
      </StatusPanel>
    </dialog>
  )
}
