import { simulated, useWorkspace } from '../demo/store'
import { NavLink, useLocation } from 'react-router-dom'
import { signOut, logoutState, subscribeLogout } from '../services/auth/signOut'
import { useSyncExternalStore } from 'react'
import { ROUTES } from '../router/paths'
import { browserSession } from '../services/auth/session'
import { hasAdminRole } from '../services/auth/roles'
import { Outlet } from 'react-router-dom'

export default function RootLayout() {
  const session = useSyncExternalStore(browserSession.subscribe, browserSession.getSnapshot)
  const { me } = useWorkspace()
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
        <p role="alert">
          Your local session was cleared. Server sign-out is unconfirmed. Keep this device private
          and retry before leaving.
        </p>
        <button type="button" onClick={() => void signOut()}>
          Retry sign out
        </button>
      </main>
    )
  }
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
      <header>
        <nav>
          <NavLink to="/" className="brand">
            <span aria-hidden="true" />
            Orbit
          </NavLink>
          <div className="links">
            <NavLink to="/">Open roles</NavLink>
            <NavLink to="/about">About</NavLink>
            <NavLink to={ROUTES.app.dashboard}>Dashboard</NavLink>
            <NavLink to={ROUTES.app.profile}>Profile</NavLink>
            <NavLink to={ROUTES.app.settings}>Settings</NavLink>
            {session.status === 'authenticated' && hasAdminRole(session.roles) && (
              <NavLink to={ROUTES.admin.users}>Admin Users</NavLink>
            )}
          </div>
          <div className="accountLinks">
            {session.status === 'authenticated' ? (
              <>
                <span className="avatar" title={session.user.name}>
                  {session.user.name.slice(0, 1)}
                </span>
                <button className="secondary" onClick={() => void signOut()}>
                  Sign out
                </button>
              </>
            ) : (
              <>
                <NavLink to={ROUTES.auth.login}>Login</NavLink>
                <NavLink className="primary" to={ROUTES.auth.register}>
                  Register
                </NavLink>
              </>
            )}
          </div>
        </nav>
      </header>
      <main tabIndex={-1} id="content">
        {simulated && (
          <div className="demo">
            <i /> Demo workspace · {me?.name ?? 'Guest'} · Resets on reload
          </div>
        )}
        <div key={location.pathname}>
          <Outlet />
        </div>
      </main>
      <footer>
        Orbit Careers <span>Sample workspace · Use fictional data only</span>
      </footer>
    </div>
  )
}
