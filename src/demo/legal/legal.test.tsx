import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, fireEvent, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
vi.hoisted(() => vi.stubEnv('MODE', 'demo'))
import { router } from '../../router'
import { readChoices, saveChoices, requiredOnly, allChoices } from './preferences'
import { savedList, storeList } from '../hub/data'
import { lastEmail, rememberEmail } from '../auth/simulation'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  sessionStorage.clear()
  localStorage.clear()
})
function open(path = '/legal/cookies') {
  const app = createMemoryRouter(router.routes, { initialEntries: [path] })
  render(<RouterProvider router={app} />)
  return app
}
function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }))
}
const historyKey = 'orbit.find.guest'
const widgetKey = 'orbit.widgets.dashboard.applicant'
it('opens the public demo policies from the landing page and supports printing', async () => {
  const print = vi.spyOn(window, 'print').mockImplementation(() => {})
  open('/')
  fireEvent.click(screen.getByRole('link', { name: 'Terms' }))
  await screen.findByRole('heading', { name: 'Terms of use' })
  click('Print')
  expect(print).toHaveBeenCalledOnce()
  fireEvent.click(screen.getByText('Read the privacy notice'))
  await screen.findByRole('heading', { name: 'Privacy notice' })
  fireEvent.click(screen.getByText('Manage cookie settings'))
  await screen.findByRole('heading', { name: 'Cookie settings' })
})
it('keeps both optional categories off until a choice is committed', () => {
  open()
  const search = screen.getByRole('switch', { name: 'Recent searches' })
  expect(search).not.toBeChecked()
  expect(screen.getByRole('switch', { name: 'Dashboard layouts' })).not.toBeChecked()
  fireEvent.click(search)
  expect(readChoices()).toEqual(requiredOnly)
  storeList(historyKey, ['Query'])
  expect(sessionStorage.getItem(historyKey)).toBeNull()
  click('Save choices')
  storeList(historyKey, ['Query'])
  storeList(widgetKey, ['Status'])
  expect(savedList(historyKey, [])).toEqual(['Query'])
  expect(sessionStorage.getItem(widgetKey)).toBeNull()
  cleanup()
  open()
  expect(screen.getByRole('switch', { name: 'Recent searches' })).toBeChecked()
})
it('removes revoked categories for all accounts without changing drafts or unrelated data', () => {
  open()
  click('Allow all')
  expect(readChoices()).toEqual(allChoices)
  const searches = [historyKey, 'orbit.find.applicant', 'orbit.find.lee']
  for (const key of searches) storeList(key, ['Sample'])
  storeList(widgetKey, ['Visible'])
  storeList(widgetKey + '.chart', ['shown'])
  sessionStorage.setItem('orbit.records.v1', 'keep')
  sessionStorage.setItem('unrelated', 'keep')
  fireEvent.click(screen.getByRole('switch', { name: 'Recent searches' }))
  click('Save choices')
  for (const key of searches) expect(sessionStorage.getItem(key)).toBeNull()
  expect(savedList(widgetKey, [])).toEqual(['Visible'])
  click('Reject optional')
  expect(readChoices()).toEqual(requiredOnly)
  expect(sessionStorage.getItem(widgetKey + '.chart')).toBeNull()
  expect(sessionStorage.getItem(widgetKey)).toBeNull()
  expect(sessionStorage.getItem('orbit.records.v1')).toBe('keep')
  expect(sessionStorage.getItem('unrelated')).toBe('keep')
})
it('clears a remembered email separately without exposing the address', () => {
  rememberEmail('maya@example.test')
  open()
  expect(screen.queryByText(/maya@example.test/)).toBeNull()
  click('Forget email')
  expect(lastEmail()).toBe('')
  expect(screen.getByText('Remembered email cleared.')).toBeVisible()
})
it('ignores malformed choices and never reads optional data without permission', () => {
  sessionStorage.setItem(historyKey, '["previous"]')
  for (const value of ['{', 'null', '{"searches":true}', '{"searches":"false","layouts":true}']) {
    sessionStorage.setItem('orbit.consent.v1', value)
    expect(readChoices()).toEqual(requiredOnly)
    expect(savedList(historyKey, [])).toEqual([])
  }
})
it('reports blocked browser storage without claiming success', () => {
  saveChoices(allChoices)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw Error('Disabled')
  })
  open()
  click('Reject optional')
  expect(screen.getByRole('alert')).toHaveTextContent('could not be saved')
  expect(screen.getByRole('switch', { name: 'Recent searches' })).not.toBeChecked()
})
it('keeps registration agreement separate from optional storage', async () => {
  open('/auth/register')
  const main = within(screen.getByRole('main'))
  expect(main.getByRole('checkbox')).not.toBeChecked()
  fireEvent.click(main.getByRole('link', { name: 'Terms of use' }))
  await screen.findByRole('heading', { name: 'Terms of use' })
  expect(readChoices()).toEqual(requiredOnly)
})
it('lets the user retry if the browser blocks removing a remembered address', () => {
  rememberEmail('maya@example.test')
  open()
  vi.spyOn(Storage.prototype, 'removeItem').mockImplementationOnce(() => {
    throw Error('Disabled')
  })
  click('Forget email')
  expect(screen.getByRole('alert')).toHaveTextContent('could not be cleared')
  expect(lastEmail()).toBe('maya@example.test')
  click('Forget email')
  expect(lastEmail()).toBe('')
  expect(screen.queryByRole('alert')).toBeNull()
})
