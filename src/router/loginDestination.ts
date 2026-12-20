import { ROUTES } from './paths'

export function loginDestination(search: URLSearchParams, roles: readonly string[]) {
  const targets = search.getAll('returnTo')
  const { dashboard, profile, settings } = ROUTES.app
  if (targets.length !== 1) return dashboard
  const [target] = targets
  if (target === ROUTES.admin.users && roles.includes('admin')) return ROUTES.admin.users
  return [dashboard, profile, settings].find((path) => path === target) ?? dashboard
}
