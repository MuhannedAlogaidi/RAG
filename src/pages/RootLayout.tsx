import { Notice, Button } from '../ui'
import { simulated, useViewer, useSettings } from '../demo/store'
import { useLocation } from 'react-router-dom'
import { signOut, logoutState, subscribeLogout } from '../services/auth/signOut'
import { useSyncExternalStore } from 'react'
import { SiteHeader, SiteFooter } from '../sections/Navigation'
import { browserSession } from '../services/auth/session'
import { hasAdminRole } from '../services/auth/roles'
import { Outlet } from 'react-router-dom'

export default function RootLayout() {
  const session = useSyncExternalStore(browserSession.subscribe, browserSession.getSnapshot)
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
    <div className={['shell', me?.dark ? 'dark' : '', me?.compact ? 'compact' : ''].join(' ')}>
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
        onSignOut={() => void signOut()}
      />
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
