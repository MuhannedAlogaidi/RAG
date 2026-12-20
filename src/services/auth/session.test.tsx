import { act, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider, useLoaderData } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import { AuthProvider, useAuth } from '../../contexts'
import { browserSession, createSessionStore, type Session } from './session'

const active = {
  status: 'authenticated',
  user: { id: 'u1', name: 'Alex' },
  roles: ['user'],
  expiresAt: '2030-01-01T00:00:00Z',
} as const satisfies Session

it('clears identity while checking and distinguishes an outage from a guest', () => {
  const store = createSessionStore()
  expect(store.getSnapshot()).toEqual({ status: 'guest', user: null })
  store.beginCheck()(active)
  expect(store.getSnapshot()).toEqual(active)
  const finish = store.beginCheck()
  expect(store.getSnapshot()).toEqual({ status: 'checking', user: null })
  finish({ status: 'unavailable', user: null })
  expect(store.getSnapshot()).toEqual({ status: 'unavailable', user: null })
  store.beginCheck()({ status: 'guest', user: null })
  expect(store.getSnapshot()).toEqual({ status: 'guest', user: null })
})

it('ignores stale results after a newer check, logout or account switch', () => {
  const store = createSessionStore()
  const old = store.beginCheck()
  const latest = store.beginCheck()
  old(active)
  expect(store.getSnapshot().status).toBe('checking')
  store.logout()
  latest(active)
  expect(store.getSnapshot().status).toBe('guest')

  const pending = store.beginCheck()
  store.login('Sam')
  pending(active)
  expect(store.getSnapshot()).toMatchObject({
    status: 'authenticated',
    user: { name: 'Sam' },
    roles: [],
    expiresAt: null,
  })
})

it('publishes a stable snapshot and stops notifying after unsubscribe', () => {
  const store = createSessionStore()
  const notify = vi.fn()
  const unsubscribe = store.subscribe(notify)
  const finish = store.beginCheck()
  finish(active)
  finish({ status: 'guest', user: null })
  const snapshot = store.getSnapshot()
  expect(store.getSnapshot()).toBe(snapshot)
  expect(store.getSnapshot().status).toBe('authenticated')
  unsubscribe()
  store.logout()
  expect(notify).toHaveBeenCalledTimes(2)
})

function SessionProbe() {
  const loaded = useLoaderData<Session>()
  const { session, user } = useAuth()
  return (
    <output>
      {loaded === session ? 'same' : 'changed'} / {session.status} / {user?.name ?? 'none'}
    </output>
  )
}

it('shares the pre-mount loader snapshot with React and updates the UI on logout', async () => {
  browserSession.beginCheck()(active)
  const router = createMemoryRouter([
    {
      path: '/',
      loader: browserSession.getSnapshot,
      hydrateFallbackElement: <div>Loading</div>,
      element: <SessionProbe />,
    },
  ])

  try {
    render(
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    )
    expect(await screen.findByRole('status')).toHaveTextContent('same / authenticated / Alex')
    act(() => browserSession.logout())
    expect(screen.getByRole('status')).toHaveTextContent('changed / guest / none')
    await act(async () => {
      await router.revalidate()
    })
    expect(screen.getByRole('status')).toHaveTextContent('same / guest / none')
  } finally {
    router.dispose()
    if (browserSession.getSnapshot().user) act(() => browserSession.logout())
  }
})
