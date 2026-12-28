import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { expect, it } from 'vitest'
import RootLayout from '../RootLayout'

it('lets keyboard users skip the header and reach main content', async () => {
  const user = userEvent.setup()
  const router = createMemoryRouter([
    { path: '/', element: <RootLayout />, children: [{ index: true, element: <h1>Home</h1> }] },
  ])
  render(<RouterProvider router={router} />)
  await user.tab()
  expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveFocus()
  await user.keyboard('{Enter}')
  expect(screen.getByRole('main')).toHaveFocus()
})
