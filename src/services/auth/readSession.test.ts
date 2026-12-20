import { afterEach, expect, it, vi } from 'vitest'
import { readSession } from './readSession'
import { createSessionStore } from './session'

const data = {
  user: { id: 'a', name: 'Alex' },
  roles: ['user'],
  expiresAt: '2099-01-01T00:00:00Z',
}

afterEach(() => {
  vi.unstubAllGlobals()
})

it('requests the current origin without caching or forwarding redirects and drops extra fields', async () => {
  const fetchSession = vi.fn().mockResolvedValue(
    Response.json({
      ...data,
      user: { ...data.user, privateField: 'unused' },
      extra: true,
    })
  )
  vi.stubGlobal('fetch', fetchSession)
  expect(await readSession('/session')).toEqual({ ...data, status: 'authenticated' })
  expect(fetchSession).toHaveBeenCalledWith(
    new URL('/session', location.origin),
    expect.objectContaining({
      credentials: 'same-origin',
      mode: 'same-origin',
      cache: 'no-store',
      redirect: 'error',
    })
  )
})

it('does not send requests to another origin', async () => {
  const fetchSession = vi.fn()
  vi.stubGlobal('fetch', fetchSession)
  await expect(readSession('//example.org/session')).rejects.toThrow('same-origin')
  expect(fetchSession).not.toHaveBeenCalled()
})

it.each([
  [401, null, 'guest'],
  [403, null, 'unavailable'],
  [503, null, 'unavailable'],
  [200, null, 'unavailable'],
  [200, { ...data, user: { id: 'a', name: ' ' } }, 'unavailable'],
  [200, { ...data, roles: [1] }, 'unavailable'],
  [200, { ...data, expiresAt: null }, 'unavailable'],
  [200, { ...data, expiresAt: 'invalidZ' }, 'unavailable'],
  [200, { ...data, expiresAt: '2026-02-31T00:00:00Z' }, 'unavailable'],
  [200, { ...data, expiresAt: '2001-01-01T00:00:00Z' }, 'guest'],
] as const)('maps HTTP %i with payload %j to %s', async (status, payload, expected) => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(payload, { status })))
  const store = createSessionStore(() => readSession('/session'))
  expect(await store.resolve()).toEqual({ status: expected, user: null })
})
