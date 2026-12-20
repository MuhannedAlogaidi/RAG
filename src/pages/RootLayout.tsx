import { useSyncExternalStore } from 'react'
import { ROUTES } from '../router/paths'
import { browserSession } from '../services/auth/session'
import { hasAdminRole } from '../services/auth/roles'
import { Link, Outlet } from 'react-router-dom'

export default function RootLayout() {
  const session = useSyncExternalStore(browserSession.subscribe, browserSession.getSnapshot)
  return (
    <div>
      <header>
        <nav>
          <ul>
            <li>
              <Link to="/auth/login">Login</Link>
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
