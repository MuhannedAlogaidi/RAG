import { simulated } from '../demo/simulated'
import { isAdminPath } from '../demo/admin/policy'
import { replace, type LoaderFunctionArgs } from 'react-router-dom'
import { browserSession } from '../services/auth/session'
import { appDestination } from './loginDestination'
import { ROUTES } from './paths'

export function loginForApp(pathname: string) {
  const returnTo =
    pathname === ROUTES.admin.users || (simulated && isAdminPath(pathname))
      ? pathname
      : appDestination(pathname)
  const query = new URLSearchParams({ returnTo })
  return `${ROUTES.auth.login}?${query}`
}

export async function requireAppSession({ request }: LoaderFunctionArgs) {
  const session = await browserSession.resolve()
  if (session.status === 'guest') return replace(loginForApp(new URL(request.url).pathname))
  // AppLayout handles pending checks and retries without caching identity in the router.
  return null
}
