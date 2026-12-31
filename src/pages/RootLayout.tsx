import { themeClass } from '../demo/account/Theme'
import { Notice, Button, Prompt } from '../ui'
import { simulated, useViewer, useSettings } from '../demo/store'
import { useLocation } from 'react-router-dom'
import { signOut, logoutState, subscribeLogout } from '../services/auth/signOut'
import { useSyncExternalStore, useState } from 'react'
import { SiteHeader, SiteFooter } from '../sections/Navigation'
import { browserSession } from '../services/auth/session'
import { hasAdminRole } from '../services/auth/roles'
import { Outlet } from 'react-router-dom'

export default function RootLayout() {
  const session = useSyncExternalStore(browserSession.subscribe, browserSession.getSnapshot)
  const [confirm, setConfirm] = useState<typeof session | null>(null)
  const close = () => setConfirm(null)
  const me = useViewer()
  const settings = useSettings()
  const location = useLocation()
  const logout = useSyncExternalStore(subscribeLogout, logoutState)
  if (logout === 'pending')
    return (
      <main>
        <output>Signing out…</output>
      </main>
    )
  if (logout === 'failed') {
    return (
      <main>
        <Notice tone="error">
          Your local session was cleared. Server sign-out is unconfirmed. Keep this device private
          and retry before leaving.
        </Notice>
        <Button type="button" onClick={() => void signOut()}>
          Retry sign out
        </Button>
      </main>
    )
  }
  if (simulated && location.pathname === '/') return <Outlet />
  return (
    <div className={['shell', themeClass(me ?? {}), me?.compact ? 'compact' : ''].join(' ')}>
      <a
        href="#content"
        className="skip"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('content')?.focus()
        }}
      >
        Skip to content
      </a>
      <SiteHeader
        showLibrary={simulated}
        account={
          session.status === 'authenticated'
            ? { name: session.user.name, avatar: me?.avatar, admin: hasAdminRole(session.roles) }
            : undefined
        }
        onSignOut={() => setConfirm(session)}
      />
      {confirm === session && session.status === 'authenticated' && (
        <Prompt title="Sign out of Orbit?" cancel={close}>
          <p>You’re signed in as {session.user.name}. Unsaved changes on this page may be lost.</p>
          <div className="actions">
            <Button variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                close()
                if (browserSession.getSnapshot() === session) void signOut()
              }}
            >
              Confirm sign out
            </Button>
          </div>
        </Prompt>
      )}
      <main tabIndex={-1} id="content">
        {simulated && (
          <div className="demo">
            <i /> {settings.name} · {me?.name ?? 'Guest'} ·{' '}
            {location.pathname.startsWith('/legal/') ? 'Demo policies' : 'Resets on reload'}
          </div>
        )}
        <div key={location.pathname}>
          <Outlet />
        </div>
      </main>
      <SiteFooter showLibrary={simulated} />
    </div>
  )
}
