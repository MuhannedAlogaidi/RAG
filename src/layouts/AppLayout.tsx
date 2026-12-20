import { useSyncExternalStore } from 'react'
import {
  Link,
  Navigate,
  Outlet,
  useLocation,
  useNavigation,
  useRevalidator,
} from 'react-router-dom'
import { loginForApp } from '../router/appSession'
import { ROUTES } from '../router/paths'
import { hasAdminRole } from '../services/auth/roles'
import { browserSession } from '../services/auth/session'

export default function AppLayout({ adminOnly = false }: Readonly<{ adminOnly?: boolean }>) {
  const session = useSyncExternalStore(browserSession.subscribe, browserSession.getSnapshot)
  const { pathname } = useLocation()
  const navigation = useNavigation()
  const revalidator = useRevalidator()

  if (session.status === 'authenticated') {
    if (adminOnly && !hasAdminRole(session.roles)) {
      return (
        <section>
          <h1>Access denied</h1>
          <p>You need administrator access to manage users.</p>
          <Link to={ROUTES.app.dashboard}>Return to dashboard</Link>
        </section>
      )
    }
    return <Outlet />
  }
  // Let an in-flight loader choose the destination instead of redirecting from the old page.
  if (
    session.status === 'checking' ||
    navigation.state !== 'idle' ||
    revalidator.state !== 'idle'
  ) {
    return <output>Checking session…</output>
  }
  if (session.status === 'guest') return <Navigate replace to={loginForApp(pathname)} />
  return (
    <section>
      <p role="alert">We could not check your session. Please try again.</p>
      <button type="button" onClick={() => void revalidator.revalidate()}>
        Retry
      </button>
    </section>
  )
}
