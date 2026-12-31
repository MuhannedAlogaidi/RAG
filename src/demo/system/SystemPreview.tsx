import { useCallback, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { ArrowRight, ChevronRight, RotateCcw, WifiOff, Wrench } from 'lucide-react'
import { Button } from '../../ui'
import { StatusPanel } from '../../pages/system/StatusPanel'
import { type Scenario, SystemDemo } from './SystemDemo'

export function SystemPreview({ mode }: { mode: Scenario }) {
  const [ready, setReady] = useState(false)
  const resume = useCallback(() => setReady(true), [])
  return (
    <div className="sys-preview">
      <div className="sys-bar">
        <div className="sys-crumb">
          <Link to="/ui">UI library</Link>
          <ChevronRight size={15} aria-hidden="true" />
          System states
        </div>
        <div className="sys-modes" role="navigation" aria-label="System state preview">
          <NavLink to="/system/offline">
            <WifiOff size={16} aria-hidden="true" />
            Offline
          </NavLink>
          <NavLink to="/system/maintenance">
            <Wrench size={16} aria-hidden="true" />
            Maintenance
          </NavLink>
        </div>
      </div>
      <div aria-live="polite">
        {ready ? (
          <StatusPanel
            state="ready"
            label="Available"
            title={mode === 'offline' ? 'Connection restored' : 'Maintenance complete'}
            message="The demo workspace is available again. Open it now or run the example again."
          >
            <Link to="/home">
              Open workspace
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Button variant="secondary" onClick={() => setReady(false)}>
              <RotateCcw size={16} aria-hidden="true" />
              Run again
            </Button>
          </StatusPanel>
        ) : (
          <SystemDemo mode={mode} resume={resume} />
        )}
      </div>
      <p className="sys-note">This simulation leaves your device’s network settings unchanged.</p>
    </div>
  )
}
