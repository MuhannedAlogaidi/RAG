import LoginPage from '../auth/LoginPage'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, MemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, expect, it } from 'vitest'
import { router } from '../../router'
import { loginDestination } from '../../router/loginDestination'
import { browserSession } from '../../services/auth/session'

afterEach(() => {
  cleanup()
  browserSession.logout()
})

it.each([
  '',
  'returnTo=/app/profile&returnTo=/app/settings',
  'returnTo=https://example.org',
  'returnTo=//example.org',
  'returnTo=/auth/login',
  'returnTo=/auth/register',
  'returnTo=/admin/users',
  'returnTo=/app/profile%3Fx',
  'returnTo=/app/profile%23x',
  'returnTo=%252Fapp%252Fprofile',
  'returnTo=/app/../app/profile',
  'returnTo=%ZZ',
  'returnTo=%5Cexample.org',
  'returnTo=/app/profile%0A',
])('defaults to dashboard for %s', (query) => {
  expect(loginDestination(new URLSearchParams(query), ['user'])).toBe('/app/dashboard')
})

it('replaces login with the approved destination and keeps demo users unprivileged', async () => {
  const current = createMemoryRouter(router.routes, {
    initialEntries: ['/about', '/auth/login?returnTo=%2Fapp%2Fprofile'],
  })
  render(<RouterProvider router={current} />)
  const button = screen.getByRole('button', { name: 'Start demo' })
  fireEvent.click(button)
  expect(await screen.findByRole('alert')).toHaveTextContent('required')
  expect(browserSession.getSnapshot().status).toBe('guest')
  fireEvent.change(screen.getByLabelText('Display name'), { target: { value: ' Alex ' } })
  fireEvent.click(button)
  expect(await screen.findByRole('heading', { name: 'Profile' })).toBeInTheDocument()
  expect(browserSession.getSnapshot()).toMatchObject({ user: { name: 'Alex' }, roles: [] })
  expect(current.state.historyAction).toBe('REPLACE')
  expect(current.state.location.search).toBe('')
})
describe('LoginPage', () => {
  it('renders login page', () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    )
    expect(screen.getByTestId('page-login')).toBeInTheDocument()
    expect(screen.getByText('Login')).toBeInTheDocument()
  })
})

it('signs out of the demo without calling a server', async () => {
  browserSession.login('Alex')
  const current = createMemoryRouter(router.routes, { initialEntries: ['/app/profile'] })
  render(<RouterProvider router={current} />)
  fireEvent.click(await screen.findByRole('button', { name: 'Sign out' }))
  fireEvent.click(screen.getByRole('button', { name: 'Confirm sign out' }))
  await screen.findByRole('heading', { name: 'Login' })
  expect(browserSession.getSnapshot().status).toBe('guest')
})
