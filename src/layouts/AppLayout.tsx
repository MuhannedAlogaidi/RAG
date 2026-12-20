import { useSyncExternalStore } from 'react'
import { Navigate, Outlet, useLocation, useNavigation, useRevalidator } from 'react-router-dom'
import { loginForApp } from '../router/appSession'
import { browserSession } from '../services/auth/session'

export default function AppLayout() {
  const session = useSyncExternalStore(browserSession.subscribe, browserSession.getSnapshot)
  const { pathname } = useLocation()
  const navigation = useNavigation()
  const revalidator = useRevalidator()

  if (session.status === 'authenticated') return <Outlet />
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
