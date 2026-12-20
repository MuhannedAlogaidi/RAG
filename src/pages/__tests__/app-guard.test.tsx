import { act } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'

vi.hoisted(() => vi.stubEnv('VITE_SESSION_PATH', '/session'))
import { router } from '../../router'
import { browserSession } from '../../services/auth/session'

const active = {
  user: { id: '1', name: 'Alex' },
  roles: ['user'],
  expiresAt: '2099-01-01T00:00:00Z',
}

function open(path: string, lookup: ReturnType<typeof vi.fn>) {
  vi.stubGlobal('fetch', lookup)
  browserSession.beginCheck()({ status: 'guest', user: null })
  const current = createMemoryRouter(router.routes, { initialEntries: [path] })
  render(<RouterProvider router={current} />)
  return current
}

afterEach(() => {
  cleanup()
  adminRender.mockClear()
  browserSession.logout()
  vi.unstubAllGlobals()
})

it.each(['dashboard', 'profile', 'settings'])(
  'sends guests to login from %s with just the approved pathname',
  async (page) => {
    const path = '/app/' + page
    const current = open(
      path + '?returnTo=//example.org&private=1#secret',
      vi.fn().mockResolvedValue(new Response(null, { status: 401 }))
    )
    expect(await screen.findByRole('heading', { name: 'Login' })).toBeInTheDocument()
    expect(current.state.location).toMatchObject({
      pathname: '/auth/login',
      search: '?returnTo=' + encodeURIComponent(path),
      hash: '',
    })
    expect(current.state.historyAction).toBe('REPLACE')
  }
)

it('redirects an expired session on client navigation from a public page', async () => {
  const lookup = vi
    .fn()
    .mockResolvedValue(Response.json({ ...active, expiresAt: '2000-01-01T00:00:00Z' }))
  const current = open('/about', lookup)
  expect(lookup).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('link', { name: 'Settings' }))
  expect(await screen.findByRole('heading', { name: 'Login' })).toBeInTheDocument()
  expect(current.state.location.search).toBe('?returnTo=%2Fapp%2Fsettings')
  expect(lookup).toHaveBeenCalledTimes(1)
})

it('hides the current page during a new check and redirects to the requested page on 401', async () => {
  let reply!: (response: Response) => void
  const pending = new Promise<Response>((resolve) => {
    reply = resolve
  })
  const current = open(
    '/app/profile',
    vi.fn().mockResolvedValueOnce(Response.json(active)).mockReturnValueOnce(pending)
  )
  expect(await screen.findByRole('heading', { name: 'Profile' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('link', { name: 'Settings' }))
  expect(await screen.findByText('Checking session…')).toBeInTheDocument()
  expect(screen.queryByRole('heading')).not.toBeInTheDocument()
  reply(new Response(null, { status: 401 }))
  expect(await screen.findByRole('heading', { name: 'Login' })).toBeInTheDocument()
  expect(current.state.location.search).toBe('?returnTo=%2Fapp%2Fsettings')
})

it('allows retry after an outage without exposing content or looping through login', async () => {
  const lookup = vi
    .fn()
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(Response.json(active))
  const current = open('/app/dashboard', lookup)
  expect(await screen.findByRole('alert')).toHaveTextContent('session')
  expect(screen.queryByRole('heading')).not.toBeInTheDocument()
  expect(current.state.location.pathname).toBe('/app/dashboard')
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
  expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument()
  expect(lookup).toHaveBeenCalledTimes(2)
})

it('removes the mounted page when its session expires', async () => {
  const current = open('/app/profile', vi.fn().mockResolvedValue(Response.json(active)))
  expect(await screen.findByRole('heading', { name: 'Profile' })).toBeInTheDocument()
  vi.useFakeTimers()
  try {
    act(() => {
      browserSession.beginCheck()({
        ...active,
        status: 'authenticated',
        expiresAt: new Date(Date.now() + 1000).toISOString(),
      })
    })
    act(() => {
      vi.advanceTimersByTime(1000)
    })
  } finally {
    vi.useRealTimers()
  }
  expect(await screen.findByRole('heading', { name: 'Login' })).toBeInTheDocument()
  expect(current.state.location.search).toBe('?returnTo=%2Fapp%2Fprofile')
})

const adminRender = vi.hoisted(() => vi.fn())
vi.mock('../../pages/admin/AdminUsersPage', async (importOriginal) => {
  const { default: Page } = await importOriginal<typeof import('../admin/AdminUsersPage')>()
  return {
    default: function AdminProbe() {
      adminRender()
      return <Page />
    },
  }
})

it('redirects an admin bookmark for a guest without forwarding arbitrary parameters', async () => {
  const current = open(
    '/admin/users?role=admin&returnTo=//example.org#data',
    vi.fn().mockResolvedValue(new Response(null, { status: 401 }))
  )
  expect(await screen.findByRole('heading', { name: 'Login' })).toBeInTheDocument()
  expect(current.state.location.search).toBe('?returnTo=%2Fadmin%2Fusers')
  expect(screen.queryByRole('link', { name: 'Admin Users' })).not.toBeInTheDocument()
  expect(adminRender).not.toHaveBeenCalled()
})

it.each([{ roles: ['user'] }, { roles: [] }, { roles: ['Admin'] }, { roles: ['superadmin'] }])(
  'never mounts user management for $roles',
  async ({ roles }) => {
    const current = open(
      '/admin/users?role=admin',
      vi.fn().mockImplementation(() => Promise.resolve(Response.json({ ...active, roles })))
    )
    expect(await screen.findByRole('heading', { name: 'Access denied' })).toBeInTheDocument()
    expect(current.state.location.pathname).toBe('/admin/users')
    expect(screen.queryByRole('link', { name: 'Admin Users' })).not.toBeInTheDocument()
    expect(adminRender).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('link', { name: 'Return to dashboard' }))
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument()
  }
)

it('withholds the admin page during an outage and removes it when privileges change', async () => {
  const lookup = vi
    .fn()
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(Response.json({ ...active, roles: ['user', 'admin'] }))
  open('/admin/users', lookup)
  expect(await screen.findByRole('alert')).toHaveTextContent('session')
  expect(adminRender).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
  expect(await screen.findByRole('heading', { name: 'Admin Users' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Admin Users' })).toBeInTheDocument()
  let finish!: ReturnType<typeof browserSession.beginCheck>
  act(() => {
    finish = browserSession.beginCheck()
  })
  expect(screen.queryByTestId('page-admin-users')).not.toBeInTheDocument()
  adminRender.mockClear()
  act(() => finish({ ...active, status: 'authenticated' }))
  expect(screen.getByRole('heading', { name: 'Access denied' })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Admin Users' })).not.toBeInTheDocument()
  expect(adminRender).not.toHaveBeenCalled()
})
