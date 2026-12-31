import { isAdminPath } from '../demo/admin/policy'
import { simulated } from '../demo/simulated'
import { hasAdminRole } from '../services/auth/roles'
import { ROUTES } from './paths'

export function appDestination(target: string) {
  if (
    simulated &&
    (target === '/app/support' ||
      target === '/app/settings/account' ||
      target === '/app/settings/security')
  )
    return target
  const { dashboard, profile, settings } = ROUTES.app
  return [dashboard, profile, settings].find((path) => path === target) ?? dashboard
}

export function loginDestination(search: URLSearchParams, roles: readonly string[]) {
  const targets = search.getAll('returnTo')
  if (targets.length !== 1) return ROUTES.app.dashboard
  const [target] = targets
  if ((target === ROUTES.admin.users || (simulated && isAdminPath(target))) && hasAdminRole(roles))
    return target
  return appDestination(target)
}
