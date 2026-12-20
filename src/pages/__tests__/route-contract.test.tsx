import { act, isValidElement } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, matchRoutes, RouterProvider, type RouteObject } from 'react-router-dom'
import { browserSession } from '../../services/auth/session'
import { afterEach, describe, expect, it } from 'vitest'
import AdminLayout from '../../layouts/AdminLayout'
import AppLayout from '../../layouts/AppLayout'
import PublicLayout from '../../layouts/PublicLayout'
import { router } from '../../router'

// Literal URLs keep the public contract independent of the route constants.
const destinations: [
  string,
  string,
  typeof PublicLayout | typeof AppLayout | typeof AdminLayout | null,
][] = [
  ['/', 'Home', PublicLayout],
  ['/about', 'About', PublicLayout],
  ['/applicant', 'Applicant', PublicLayout],
  ['/auth/login', 'Login', PublicLayout],
  ['/auth/register', 'Register', PublicLayout],
  ['/app/dashboard', 'Dashboard', AppLayout],
  ['/app/profile', 'Profile', AppLayout],
  ['/app/settings', 'Settings', AppLayout],
  ['/admin/users', 'Admin Users', AdminLayout],
  ['/error', 'Error', null],
]

function signInAdmin() {
  browserSession.beginCheck()({
    status: 'authenticated',
    user: { id: '1', name: 'Alex' },
    roles: ['admin'],
    expiresAt: null,
  })
}

function openAt(path: string) {
  const memoryRouter = createMemoryRouter(router.routes, { initialEntries: [path] })
  render(<RouterProvider router={memoryRouter} />)
  return memoryRouter
}

describe('production route contract', () => {
  afterEach(() => {
    cleanup()
    browserSession.logout()
  })
  it.each(destinations)('renders %s without redirecting', async (path, heading, layout) => {
    if (layout === AppLayout) browserSession.login('Alex')
    if (layout === AdminLayout) signInAdmin()
    const current = openAt(path)
    expect(await screen.findByRole('heading', { name: heading })).toBeInTheDocument()
    expect(current.state.location.pathname).toBe(path)
    const layouts = (matchRoutes<RouteObject>(router.routes, path) ?? [])
      .map(({ route }) => route.element)
      .filter(isValidElement)
      .map((element) => element.type)
      .filter((type) => type === PublicLayout || type === AppLayout || type === AdminLayout)
    expect(layouts).toEqual(layout ? [layout] : [])
    expect(screen.getByRole('navigation')).toBeInTheDocument()
    expect(screen.getByRole('main')).toBeInTheDocument()
  })

  it('renders the root 404 boundary for an unknown URL', async () => {
    openAt('/this-route-does-not-exist')
    expect(await screen.findByRole('heading', { name: 'Not Found' })).toBeInTheDocument()
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  })

  it('keeps the root navigation mounted across groups and Back', async () => {
    signInAdmin()
    const current = openAt('/auth/login')
    const navigation = screen.getByRole('navigation')
    fireEvent.click(screen.getByRole('link', { name: 'Profile' }))
    expect(await screen.findByRole('heading', { name: 'Profile' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('link', { name: 'Admin Users' }))
    expect(await screen.findByRole('heading', { name: 'Admin Users' })).toBeInTheDocument()
    await act(async () => {
      await current.navigate(-1)
    })
    expect(current.state.location.pathname).toBe('/app/profile')
    expect(screen.getByRole('heading', { name: 'Profile' })).toBeInTheDocument()
    expect(screen.getByRole('navigation')).toBe(navigation)
  })
})
