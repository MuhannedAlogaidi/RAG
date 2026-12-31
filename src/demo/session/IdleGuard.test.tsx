import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, it, expect, vi } from 'vitest'
vi.hoisted(() => vi.stubEnv('MODE', 'demo'))
import { IdleGuard, previewWarning } from './IdleGuard'
import { browserSession } from '../../services/auth/session'
afterEach(() => {
  cleanup()
  browserSession.logout()
  vi.useRealTimers()
})
function begin() {
  vi.useFakeTimers()
  browserSession.login('User')
  render(<IdleGuard />)
}
function skip(seconds: number) {
  act(() => {
    vi.advanceTimersByTime(seconds * 1000)
  })
}
it('resets on activity until the warning and requires explicit renewal', () => {
  begin()
  skip(800)
  fireEvent.keyDown(window, { key: 'Tab' })
  skip(840)
  expect(screen.getByRole('timer')).toHaveTextContent('1:00')
  fireEvent.keyDown(window, { key: 'Tab' })
  skip(59)
  expect(screen.getByRole('timer')).toHaveTextContent('0:01')
  fireEvent.click(screen.getByText('Stay signed in'))
  skip(2)
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(browserSession.getSnapshot().user?.name).toBe('User')
  skip(898)
  expect(browserSession.getSnapshot().status).toBe('guest')
})
it('cannot renew an expired session after a background pause', () => {
  begin()
  act(() => {
    previewWarning()
  })
  vi.setSystemTime(Date.now() + 61000)
  fireEvent.click(screen.getByText('Stay signed in'))
  expect(browserSession.getSnapshot().status).toBe('guest')
})
