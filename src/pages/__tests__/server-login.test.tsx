import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'

vi.hoisted(() => {
  vi.stubEnv('VITE_SESSION_PATH', '/session')
  vi.stubEnv('VITE_LOGIN_PATH', '/login')
})
import { router } from '../../router'
import { browserSession } from '../../services/auth/session'

const active = {
  user: { id: '1', name: 'Alex' },
  roles: ['admin'],
  expiresAt: '2099-01-01T00:00:00Z',
}
const csrf = document.createElement('meta')
csrf.name = 'csrf-token'
csrf.content = 'test-token'

afterEach(() => {
  cleanup()
  csrf.remove()
  browserSession.logout()
  vi.unstubAllGlobals()
})

function start(fetcher: ReturnType<typeof vi.fn>, token = true) {
  vi.stubGlobal('fetch', fetcher)
  if (token) document.head.append(csrf)
  const current = createMemoryRouter(router.routes, {
    initialEntries: ['/auth/login?returnTo=/admin/users'],
  })
  const view = render(<RouterProvider router={current} />)
  fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'Alex' } })
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'test-only' } })
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
  return view
}

it('waits for server confirmation before returning an admin to the users page', async () => {
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(new Response(null, { status: 204 }))
    .mockImplementation(() => Promise.resolve(Response.json(active)))
  start(fetcher)
  expect(screen.getByRole('status')).toHaveTextContent('Signing in')
  expect(screen.getByRole('button')).toBeDisabled()
  fireEvent.click(screen.getByRole('button'))
  expect(fetcher).toHaveBeenCalledTimes(1)
  expect(fetcher).toHaveBeenCalledWith(
    new URL('/login', location.origin),
    expect.objectContaining({
      method: 'POST',
      mode: 'same-origin',
      redirect: 'error',
      headers: expect.objectContaining({ 'X-CSRF-Token': 'test-token' }),
      body: JSON.stringify({ username: 'Alex', password: 'test-only' }),
    })
  )
  expect(await screen.findByRole('heading', { name: 'Admin Users' })).toBeInTheDocument()
  expect(browserSession.getSnapshot().status).toBe('authenticated')
})

it.each([401, 503, 204])(
  'clears existing identity and password when login or verification fails (%s)',
  async (status) => {
    browserSession.beginCheck()({ ...active, status: 'authenticated' })
    start(
      vi
        .fn()
        .mockResolvedValueOnce(new Response(null, { status }))
        .mockResolvedValueOnce(Response.json({ ...active, expiresAt: '2000-01-01T00:00:00Z' }))
    )
    expect(await screen.findByRole('alert')).toHaveTextContent(/try again/i)
    expect(screen.getByLabelText('Password')).toHaveValue('')
    expect(screen.getByRole('button')).toBeEnabled()
    expect(browserSession.getSnapshot().user).toBeNull()
  }
)

it('sends no credentials without CSRF protection', async () => {
  const fetcher = vi.fn()
  start(fetcher, false)
  expect(await screen.findByRole('alert')).toHaveTextContent('unavailable')
  expect(fetcher).not.toHaveBeenCalled()
})

it('cancels the pending check on leaving login', () => {
  const fetcher = vi.fn().mockReturnValue(new Promise(() => {}))
  start(fetcher).unmount()
  expect(fetcher.mock.calls[0][1].signal.aborted).toBe(true)
  expect(browserSession.getSnapshot().status).toBe('guest')
})

it.each(['username', 'password'])(
  'rejects a file in the %s field before sending credentials',
  async (field) => {
    const fetcher = vi.fn()
    const get = FormData.prototype.get
    const spy = vi.spyOn(FormData.prototype, 'get').mockImplementation(function (
      this: FormData,
      key
    ) {
      return key === field ? new File([], 'unexpected.txt') : get.call(this, key)
    })
    try {
      start(fetcher)
      expect(await screen.findByRole('alert')).toHaveTextContent('required')
      expect(fetcher).not.toHaveBeenCalled()
      expect(browserSession.getSnapshot().status).toBe('guest')
    } finally {
      spy.mockRestore()
    }
  }
)
