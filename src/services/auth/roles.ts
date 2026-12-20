export function hasAdminRole(roles: readonly string[]) {
  return roles.includes('admin')
}
