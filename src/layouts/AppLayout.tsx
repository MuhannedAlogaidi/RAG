import { Recovery, ReturnHome } from '../pages/errors/Recovery'
import { Button, Notice } from '../ui'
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
        <Recovery
          code="403"
          message="You need administrator access to view this page. Contact your workspace administrator if you need access."
        >
          <Link to={ROUTES.app.dashboard}>Return to dashboard</Link>
          <ReturnHome />
        </Recovery>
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
      <Notice tone="error">We could not check your session. Please try again.</Notice>
      <Button type="button" onClick={() => void revalidator.revalidate()}>
        Retry
      </Button>
    </section>
  )
}
