import { expect, it } from 'vitest'
import { accounts, enter, register } from './store'
it('keeps simulated accounts out of the default runtime', () => {
  expect(accounts()).toEqual([])
  expect(() => enter('reviewer')).toThrow()
  expect(() => register('Test', 'test@example.test')).toThrow()
})

import { matchRoutes } from 'react-router-dom'
import { router } from '../router'
it('exposes recovery, forms and file routes only in the simulator', () => {
  for (const path of [
    '/auth/recover',
    '/auth/reset',
    '/auth/reset/invalid',
    '/transfer',
    '/forms',
    '/files',
    '/workflow',
    '/notifications',
    '/app/settings/account',
    '/app/settings/security',
    '/admin/system',
    '/admin/permissions',
    '/admin/reports',
    '/admin/analytics',
    '/admin/audit',
    '/admin/integrations',
    '/admin/billing',
    '/admin/support',
    ...['400', '401', '403', '404', '500', '503'].map((code) => '/errors/' + code),
    '/system/offline',
    '/account-deleted',
    '/system/maintenance',
    '/legal/terms',
    '/legal/privacy',
    '/legal/cookies',
    '/app/support',
  ]) {
    expect(matchRoutes(router.routes, path)).toBeNull()
  }
})
