import { describe, it, expect } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider, Outlet, Form } from 'react-router-dom'

import RouteErrorPage from '../RouteErrorPage'
beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
})

function RootWithOutlet() {
  return (
    <div>
      root
      <Outlet />
    </div>
  )
}

describe('RouteErrorPage (integration)', () => {
  it('renders Not Found for unknown routes (404)', async () => {
    const router = createMemoryRouter(
      [
        {
          path: '/',
          element: <RootWithOutlet />,
          errorElement: <RouteErrorPage />,
          children: [{ index: true, element: <div>home</div> }],
        },
      ],
      { initialEntries: ['/this-route-does-not-exist'] }
    )

    render(<RouterProvider router={router} />)

    expect(await screen.findByTestId('page-not-found')).toBeInTheDocument()
  })

  it('renders generic error when a route throws', async () => {
    const Thrower = () => {
      throw new Error('boom')
    }

    const router = createMemoryRouter(
      [
        {
          path: '/',
          element: <RootWithOutlet />,
          errorElement: <RouteErrorPage />,
          children: [{ path: 'boom', element: <Thrower /> }],
        },
      ],
      { initialEntries: ['/boom'] }
    )

    render(<RouterProvider router={router} />)

    expect(await screen.findByTestId('page-route-error')).toBeInTheDocument()
    expect(screen.getByText('HTTP 500')).toBeVisible()
    expect(screen.queryByText('boom')).toBeNull()
  })

  it('keeps arbitrary rejected values private', async () => {
    const router = createMemoryRouter([
      {
        path: '/',
        loader: () => Promise.reject('Service unavailable'),
        hydrateFallbackElement: <div>Loading</div>,
        element: <div>home</div>,
        errorElement: <RouteErrorPage />,
      },
    ])

    render(<RouterProvider router={router} />)
    expect(await screen.findByText('HTTP 500')).toBeVisible()
    expect(screen.queryByText('Service unavailable')).toBeNull()
  })
})

function failingPage(status: number, path = '/app/profile', failures = Infinity) {
  let calls = 0
  const router = createMemoryRouter(
    [
      {
        path: '/app/profile',
        element: <div>Profile restored</div>,
        errorElement: <RouteErrorPage />,
        hydrateFallbackElement: <div>Loading</div>,
        loader: ({ request }) => {
          expect(request.method).toBe('GET')
          if (++calls <= failures)
            throw new Response('Private details', { status, statusText: 'Internal text' })
          return null
        },
      },
      { path: '/', element: <div>Home loaded</div> },
      { path: '/auth/login', element: <div>Login loaded</div> },
      { path: '/app/dashboard', element: <div>Dashboard loaded</div> },
    ],
    { initialEntries: [path] }
  )
  render(<RouterProvider router={router} />)
  return router
}

it.each([400, 401, 403, 404, 500, 503])(
  'maps a real %i response and offers a safe way home',
  async (status) => {
    failingPage(status)
    expect(await screen.findByText('HTTP ' + status)).toBeVisible()
    expect(screen.queryByText(/Private details|Internal text/)).toBeNull()
    fireEvent.click(screen.getByRole('link', { name: 'Return home' }))
    expect(await screen.findByText('Home loaded')).toBeVisible()
  }
)

it('clears a malformed query and fragment on a 400', async () => {
  const router = failingPage(400, '/app/profile?bad=1#broken', 1)
  fireEvent.click(await screen.findByRole('link', { name: 'Open clean link' }))
  expect(await screen.findByText('Profile restored')).toBeVisible()
  expect(router.state.location).toMatchObject({ pathname: '/app/profile', search: '', hash: '' })
})
it('preserves only the approved destination for sign-in', async () => {
  const router = failingPage(401, '/app/profile?returnTo=untrusted')
  fireEvent.click(await screen.findByRole('link', { name: 'Sign in' }))
  expect(await screen.findByText('Login loaded')).toBeVisible()
  expect(router.state.location.search).toBe('?returnTo=%2Fapp%2Fprofile')
})
it('offers a dashboard after denied access', async () => {
  failingPage(403)
  fireEvent.click(await screen.findByRole('link', { name: 'Return to dashboard' }))
  expect(await screen.findByText('Dashboard loaded')).toBeVisible()
})
it.each([500, 503])('retries the same page after repeated %i responses', async (status) => {
  const router = failingPage(status, '/app/profile?view=summary#top', 2)
  fireEvent.click(await screen.findByRole('button', { name: 'Try again' }))
  await screen.findByRole('button', { name: 'Try again' })
  expect(screen.getByText('HTTP ' + status)).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
  expect(await screen.findByText('Profile restored')).toBeVisible()
  expect(router.state.location).toMatchObject({
    pathname: '/app/profile',
    search: '?view=summary',
    hash: '#top',
  })
})

it('retries a read without repeating a failed form submission', async () => {
  const save = vi.fn(() => {
    throw new Response('', { status: 503 })
  })
  const read = vi.fn(() => null)
  const router = createMemoryRouter([
    {
      path: '/',
      action: save,
      loader: read,
      hydrateFallbackElement: <div>Loading</div>,
      element: (
        <Form method="post">
          <button>Save profile</button>
        </Form>
      ),
      errorElement: <RouteErrorPage />,
    },
  ])
  render(<RouterProvider router={router} />)
  fireEvent.click(await screen.findByRole('button', { name: 'Save profile' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Try again' }))
  expect(await screen.findByRole('button', { name: 'Save profile' })).toBeVisible()
  expect(save).toHaveBeenCalledOnce()
  expect(read).toHaveBeenCalledTimes(2)
})
