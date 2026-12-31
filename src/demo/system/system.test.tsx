import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest'
vi.hoisted(() => vi.stubEnv('MODE', 'demo'))
import { router } from '../../router'
import { ConnectionMonitor } from '../../pages/system/ConnectionMonitor'

const prototype = HTMLDialogElement.prototype
const original = { showModal: prototype.showModal, close: prototype.close }
beforeAll(() => {
  prototype.showModal = function () {
    this.open = true
  }
  prototype.close = function () {
    this.open = false
  }
})
afterAll(() => Object.assign(prototype, original))
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.useRealTimers()
  sessionStorage.clear()
})

function visit(path: string) {
  const memory = createMemoryRouter(router.routes, { initialEntries: [path] })
  render(
    <>
      <RouterProvider router={memory} />
      <ConnectionMonitor />
    </>
  )
  return memory
}
function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }))
}
function tick(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}
function signal(type: 'offline' | 'online') {
  act(() => {
    window.dispatchEvent(new Event(type))
  })
}

it('checks the simulated network without changing browser connectivity and can replay', () => {
  vi.useFakeTimers()
  visit('/system/offline')
  expect(screen.getByRole('link', { name: 'Offline' })).toHaveAttribute('aria-current', 'page')
  click('Check connection')
  expect(screen.getByRole('button', { name: 'Checking…' })).toBeDisabled()
  tick(550)
  expect(screen.getByText(/Still offline/)).toBeVisible()
  click('Simulate reconnect')
  expect(screen.getByText('Connection restored')).toBeVisible()
  expect(screen.getByRole('link', { name: 'Open workspace' })).toHaveAttribute('href', '/home')
  click('Run again')
  expect(screen.getByRole('heading', { name: 'You’re offline' })).toBeVisible()
  expect(screen.queryByRole('dialog')).toBeNull()
})

it('checks maintenance and recovers automatically at the deadline or manually', () => {
  vi.useFakeTimers()
  visit('/system/maintenance')
  expect(screen.getByRole('timer')).toHaveTextContent('00:30')
  click('Check status')
  tick(1000)
  expect(screen.getByText(/Maintenance is still/)).toBeVisible()
  expect(screen.getByRole('timer')).toHaveTextContent('00:29')
  tick(29000)
  expect(screen.getByText('Maintenance complete')).toBeVisible()
  click('Run again')
  expect(screen.getByRole('timer')).toHaveTextContent('00:30')
  click('End maintenance')
  expect(screen.getByText('Maintenance complete')).toBeVisible()
})

it('discards pending checks and countdowns when leaving a scenario', async () => {
  vi.useFakeTimers()
  const memory = visit('/system/maintenance')
  click('Check status')
  await act(async () => {
    await memory.navigate('/system/offline')
  })
  tick(35000)
  expect(screen.getByRole('heading', { name: 'You’re offline' })).toBeVisible()
  expect(screen.queryByText(/Maintenance is still/)).toBeNull()
})

it('resumes the same record draft after both simulations', () => {
  vi.useFakeTimers()
  const memory = visit('/records/1041/edit?q=1041')
  const title = screen.getByLabelText('Record title')
  fireEvent.change(title, { target: { value: 'Work in progress' } })
  click('Demo tools')
  click('offline')
  expect(title).not.toBeVisible()
  click('Simulate reconnect')
  expect(title).toBeVisible()
  click('Demo tools')
  click('maintenance')
  expect(title).not.toBeVisible()
  tick(30000)
  expect(screen.getByLabelText('Record title')).toHaveValue('Work in progress')
  expect(title).toBeVisible()
  expect(memory.state.location).toMatchObject({ pathname: '/records/1041/edit', search: '?q=1041' })
})

it('responds to browser events without replacing the current page and clears the notice', () => {
  vi.useFakeTimers()
  const network = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true)
  render(
    <>
      <input aria-label="Draft" defaultValue="Keep this" />
      <ConnectionMonitor />
    </>
  )
  const input = screen.getByLabelText('Draft')
  network.mockReturnValue(false)
  signal('offline')
  click('Check connection')
  expect(within(screen.getByRole('dialog')).getByText(/Still offline/)).toBeVisible()
  click('Dismiss')
  expect(screen.queryByRole('dialog')).toBeNull()
  click('Offline · Check connection')
  expect(screen.getByRole('dialog')).toBeVisible()
  network.mockReturnValue(true)
  signal('online')
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(screen.getByRole('status')).toHaveTextContent('Connection restored')
  expect(screen.getByLabelText('Draft')).toBe(input)
  expect(input).toHaveValue('Keep this')
  tick(3500)
  expect(screen.queryByRole('status')).toBeNull()
})

it('opens when already offline and supports a manual recheck without an online event', () => {
  const network = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
  render(<ConnectionMonitor />)
  const dialog = screen.getByRole('dialog')
  fireEvent(dialog, new Event('cancel'))
  click('Offline · Check connection')
  network.mockReturnValue(true)
  click('Check connection')
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(screen.getByText('Connection restored')).toBeVisible()
})
