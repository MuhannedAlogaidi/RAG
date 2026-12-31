export const pages = [
  'permissions',
  'system',
  'reports',
  'analytics',
  'audit',
  'integrations',
  'billing',
  'support',
] as const
export type AdminPage = 'users' | (typeof pages)[number]
export const pageTitles: Record<AdminPage, string> = {
  users: 'Admin Users',
  permissions: 'Roles and permissions',
  system: 'System settings',
  reports: 'Reports',
  analytics: 'Analytics',
  audit: 'Audit logs',
  integrations: 'Integrations',
  billing: 'Billing',
  support: 'Support queue',
}
export const features = {
  invitations: 'Invite users',
  applications: 'Submit new applications',
  reports: 'Generate and print reports',
  analytics: 'Explore analytics',
}
export const actions = {
  ...features,
  users: 'View the user directory',
  audit: 'View and export audit logs',
  integrations: 'Manage workspace connections',
  billing: 'Manage subscriptions and view invoices',
  support: 'Manage all support tickets',
  access: 'Activate or suspend other accounts',
  roles: 'Grant or remove admin access for others',
  review: 'Review other applications',
  system: 'Change system settings',
}
export type Action = keyof typeof actions
export type Status = 'Invited' | 'Active' | 'Suspended'
export type Settings = {
  name: string
  pageSize: number
  enabled: Record<keyof typeof features, boolean>
}
export const defaults: Settings = {
  name: 'Demo workspace',
  pageSize: 10,
  enabled: { invitations: true, applications: true, reports: true, analytics: true },
}
export function allows(
  person: { admin: boolean; status: Status },
  action: Action,
  settings: Settings
) {
  if (person.status !== 'Active' || !Object.hasOwn(actions, action)) return false
  if (Object.hasOwn(features, action) && !settings.enabled[action as keyof typeof features])
    return false
  return person.admin || action === 'applications'
}
export function isAdminPath(path: string) {
  return path === '/admin/users' || pages.some((p) => path === '/admin/' + p)
}
