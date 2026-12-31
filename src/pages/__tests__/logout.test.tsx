import { act } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'

vi.hoisted(() => {
  vi.stubEnv('VITE_SESSION_PATH', '/session')
  vi.stubEnv('VITE_LOGOUT_PATH', '/logout')
})
import { router } from '../../router'
import { browserSession } from '../../services/auth/session'
import { signOut } from '../../services/auth/signOut'

const csrf = document.createElement('meta')
csrf.name = 'csrf-token'
csrf.content = 'test-token'

afterEach(() => {
  cleanup()
  csrf.remove()
  browserSession.logout()
  vi.unstubAllGlobals()
})

async function openAdmin(fetcher: ReturnType<typeof vi.fn>) {
  browserSession.beginCheck()({ status: 'guest', user: null })
  document.head.append(csrf)
  vi.stubGlobal('fetch', fetcher)
  const current = createMemoryRouter(router.routes, {
    initialEntries: ['/app/profile', '/admin/users'],
  })
  render(<RouterProvider router={current} />)
  await screen.findByRole('heading', { name: 'Admin Users' })
  fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Confirm sign out' }))
  })
  expect(browserSession.getSnapshot()).toEqual({ status: 'guest', user: null })
  expect(screen.queryByTestId('page-admin-users')).not.toBeInTheDocument()
  return current
}

function sessionResponse() {
  return Response.json({
    user: { id: '1', name: 'Alex' },
    roles: ['admin'],
    expiresAt: '2099-01-01T00:00:00Z',
  })
}

it('clears protected state immediately and blocks Back and bookmarks after logout', async () => {
  let finish!: (response: Response) => void
  const pending = new Promise<Response>((resolve) => {
    finish = resolve
  })
  const fetcher = vi.fn().mockResolvedValueOnce(sessionResponse()).mockReturnValueOnce(pending)
  const current = await openAdmin(fetcher)
  expect(screen.getByRole('status')).toHaveTextContent('Signing out')
  await signOut()
  expect(fetcher).toHaveBeenCalledTimes(2)
  expect(fetcher).toHaveBeenLastCalledWith(
    new URL('/logout', location.origin),
    expect.objectContaining({
      method: 'POST',
      credentials: 'same-origin',
      redirect: 'error',
      headers: expect.objectContaining({ 'X-CSRF-Token': 'test-token' }),
    })
  )
  finish(new Response(null, { status: 204 }))
  await screen.findByRole('heading', { name: 'Login' })
  await act(async () => {
    await current.navigate(-1)
  })
  expect(current.state.location.search).toBe('?returnTo=%2Fapp%2Fprofile')
  await act(async () => {
    await current.navigate('/admin/users')
  })
  expect(current.state.location.pathname).toBe('/auth/login')
  expect(fetcher).toHaveBeenCalledTimes(2)
})

it.each([403, 503, 200])('requires retry after unconfirmed logout (%s)', async (status) => {
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(sessionResponse())
    .mockResolvedValueOnce(new Response(null, { status }))
    .mockResolvedValueOnce(new Response(null, { status: 401 }))
  await openAdmin(fetcher)
  expect(await screen.findByRole('alert')).toHaveTextContent('unconfirmed')
  expect(sessionStorage.getItem('rag.logoutPending')).toBe('1')
  expect(await browserSession.resolve()).toEqual({ status: 'guest', user: null })
  fireEvent.click(screen.getByRole('button', { name: 'Retry sign out' }))
  await screen.findByRole('heading', { name: 'Login' })
  expect(sessionStorage.getItem('rag.logoutPending')).toBeNull()
  expect(fetcher).toHaveBeenCalledTimes(3)
})

it('cancels sign-out without clearing the session or sending a logout request', async () => {
  const fetcher = vi.fn().mockResolvedValue(sessionResponse())
  vi.stubGlobal('fetch', fetcher)
  browserSession.beginCheck()({ status: 'guest', user: null })
  const memory = createMemoryRouter(router.routes, { initialEntries: ['/admin/users'] })
  render(<RouterProvider router={memory} />)
  const trigger = await screen.findByRole('button', { name: 'Sign out' })
  const before = fetcher.mock.calls.length
  for (const escape of [false, true]) {
    fireEvent.click(trigger)
    const dialog = screen.getByRole('dialog', { name: 'Sign out of Orbit?' })
    if (escape) fireEvent(dialog, new Event('cancel'))
    else fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(browserSession.getSnapshot().status).toBe('authenticated')
    expect(fetcher).toHaveBeenCalledTimes(before)
  }
})
