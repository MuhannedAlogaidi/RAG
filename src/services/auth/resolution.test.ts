import { afterEach, expect, it, vi } from 'vitest'
import { createSessionStore, type Session } from './session'

const active = {
  status: 'authenticated',
  user: { id: 'a', name: 'Alex' },
  roles: ['user'],
  expiresAt: '2030-01-01T00:00:00Z',
} as const satisfies Session

afterEach(() => {
  vi.useRealTimers()
})

it('shares a pending lookup and resolves again in a fresh app', async () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2029-12-31T23:59:55Z'))
  const read = vi.fn(async () => active)
  const store = createSessionStore(read)
  const first = store.resolve()
  expect(store.getSnapshot()).toEqual({ status: 'checking', user: null })
  expect(store.resolve()).toBe(first)
  expect(await first).toEqual(active)
  expect(read).toHaveBeenCalledTimes(1)
  expect(await createSessionStore(read).resolve()).toEqual(active)
  expect(read).toHaveBeenCalledTimes(2)
  vi.advanceTimersByTime(5000)
  expect(store.getSnapshot()).toEqual({ status: 'guest', user: null })
  expect(await store.resolve()).toEqual({ status: 'guest', user: null })
})

it('distinguishes a failed lookup from a confirmed missing session and allows retry', async () => {
  const read = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue({
    status: 'guest',
    user: null,
  })
  const store = createSessionStore(read)
  expect(await store.resolve()).toEqual({ status: 'unavailable', user: null })
  expect(await store.resolve()).toEqual({ status: 'guest', user: null })
})

it('drops a delayed identity when logout interrupts the lookup', async () => {
  let finish!: (session: typeof active) => void
  const response = new Promise<typeof active>((resolve) => {
    finish = resolve
  })
  const store = createSessionStore(() => response)
  const pending = store.resolve()
  store.logout()
  finish(active)
  expect(await pending).toEqual({ status: 'guest', user: null })
  expect(store.getSnapshot()).toEqual({ status: 'guest', user: null })
})

it('replaces the entire account and cancels the previous expiry timer', async () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2029-12-31T23:59:55Z'))
  const other = {
    ...active,
    user: { id: 'b', name: 'Sam' },
    roles: [],
    expiresAt: '2030-01-01T01:00:00Z',
  }
  const store = createSessionStore(
    vi.fn().mockResolvedValueOnce(active).mockResolvedValueOnce(other)
  )
  await store.resolve()
  const next = store.resolve()
  expect(store.getSnapshot()).toEqual({ status: 'checking', user: null })
  await next
  vi.advanceTimersByTime(6000)
  expect(store.getSnapshot()).toEqual(other)
  store.logout()
  expect(vi.getTimerCount()).toBe(0)
})

it('rejects an invalid expiry and does not fabricate API identities through demo login', async () => {
  const store = createSessionStore(async () => ({ ...active, expiresAt: 'bad date' }))
  expect(await store.resolve()).toEqual({ status: 'unavailable', user: null })
  expect(() => store.login('Alex')).toThrow('Demo login is disabled')
  store.logout()
  expect(await store.resolve()).toEqual({ status: 'guest', user: null })
})

it('handles expiry beyond the maximum browser timer delay', async () => {
  vi.useFakeTimers()
  const remaining = 3_000_000_000
  vi.setSystemTime(Date.parse(active.expiresAt) - remaining)
  const store = createSessionStore(async () => active)
  await store.resolve()
  vi.advanceTimersByTime(remaining - 1)
  expect(store.getSnapshot().status).toBe('authenticated')
  vi.advanceTimersByTime(1)
  expect(store.getSnapshot().status).toBe('guest')
})
