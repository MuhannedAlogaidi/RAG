import { signOut, logoutState, subscribeLogout } from '../services/auth/signOut'
import { useSyncExternalStore } from 'react'
import { ROUTES } from '../router/paths'
import { browserSession } from '../services/auth/session'
import { hasAdminRole } from '../services/auth/roles'
import { Link, Outlet } from 'react-router-dom'

export default function RootLayout() {
  const session = useSyncExternalStore(browserSession.subscribe, browserSession.getSnapshot)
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
    <div>
      <header>
        <nav>
          <ul>
            <li>
              {session.status === 'authenticated' ? (
                <button type="button" onClick={() => void signOut()}>
                  Sign out
                </button>
              ) : (
                <Link to={ROUTES.auth.login}>Login</Link>
              )}
            </li>
            <li>
              <Link to="/auth/register">Register</Link>
            </li>
            <li>
              <Link to="/app/dashboard">Dashboard</Link>
            </li>
            <li>
              <Link to="/app/profile">Profile</Link>
            </li>
            <li>
              <Link to="/app/settings">Settings</Link>
            </li>
            {session.status === 'authenticated' && hasAdminRole(session.roles) && (
              <li>
                <Link to={ROUTES.admin.users}>Admin Users</Link>
              </li>
            )}
          </ul>
        </nav>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  )
}
