import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
vi.hoisted(() => vi.stubEnv('MODE', 'demo'))
import { router } from '../../router'

function visit(path: string) {
  const memory = createMemoryRouter(router.routes, { initialEntries: [path] })
  render(<RouterProvider router={memory} />)
  return memory
}
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})
it('switches error examples with addressable links and a current selection', async () => {
  const memory = visit('/errors/404')
  for (const code of ['400', '401', '403', '404', '500', '503']) {
    const choices = within(screen.getByRole('navigation', { name: 'Preview an error' }))
    fireEvent.click(choices.getByRole('link', { name: new RegExp('^' + code) }))
    expect(await screen.findByText('HTTP ' + code)).toBeVisible()
    expect(memory.state.location.pathname).toBe('/errors/' + code)
    expect(screen.getByRole('link', { name: new RegExp('^' + code) })).toHaveAttribute(
      'aria-current',
      'page'
    )
  }
})
it('cancels a pending demo retry when switching examples', async () => {
  const memory = visit('/errors/503')
  vi.useFakeTimers()
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
  expect(screen.getByRole('button', { name: 'Trying again…' })).toBeDisabled()
  await act(async () => {
    await memory.navigate('/errors/401')
  })
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1000)
  })
  expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
    'href',
    '/auth/login?returnTo=%2Fapp%2Fdashboard'
  )
  expect(memory.state.location.pathname).toBe('/errors/401')
})
it('gives an unknown demo address a way back to the landing page', async () => {
  const memory = visit('/errors/999')
  expect(await screen.findByTestId('page-not-found')).toBeVisible()
  fireEvent.click(screen.getByRole('link', { name: 'Return home' }))
  expect((await screen.findAllByText('Open workspace')).length).toBeGreaterThan(0)
  expect(memory.state.location.pathname).toBe('/')
})
