import { afterEach, expect, it, vi, beforeAll, afterAll } from 'vitest'
import { cleanup, render, screen, fireEvent, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
vi.hoisted(() => vi.stubEnv('MODE', 'demo'))
import { saveChoices, allChoices } from '../legal/preferences'
import { router } from '../../router'
import { browserSession } from '../../services/auth/session'
import { enter } from '../store'
import { seed, storageKey } from '../../records/model'
import { findMatches, searchIndex, recordStats } from './data'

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
  sessionStorage.clear()
  browserSession.logout()
})
function visit(path = '/') {
  const memory = createMemoryRouter(router.routes, { initialEntries: [path] })
  render(<RouterProvider router={memory} />)
  return memory
}
function button(name: string) {
  fireEvent.click(screen.getByRole('button', { name }))
}
function fill(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}
function search(text: string) {
  button('Search')
  const input = screen.getByRole('combobox', { name: 'Search Orbit' })
  fireEvent.change(input, { target: { value: text } })
  return input
}
it('links the landing page to the home overview and the earlier portal', async () => {
  visit()
  expect(screen.getByRole('heading', { name: 'Explore Orbit' })).toBeVisible()
  fireEvent.click(screen.getAllByText('Open workspace')[0])
  expect(await screen.findByText('Announcements')).toBeVisible()
  expect(screen.getByText('Design system refresh')).toBeVisible()
  fireEvent.click(screen.getByText('Find opportunities'))
  expect(await screen.findByLabelText('Search opportunities')).toBeVisible()
})
it('uses live rows and excludes deleted entries in charts, home and search', () => {
  const rows = seed.map((r, i) => ({ ...r, deleted: i === 0 }))
  sessionStorage.setItem(storageKey, JSON.stringify(rows))
  expect(recordStats(rows).reduce((a, b) => a + b.count, 0)).toBe(rows.length - 1)
  expect(searchIndex(rows, []).some((item) => item.to === '/records/1041')).toBe(false)
  visit('/home')
  expect(screen.queryByText('Design system refresh')).toBeNull()
  expect(screen.getByText(/15 active records/)).toBeVisible()
})
it('opens only records matching the selected collection and phase', async () => {
  const memory = visit('/dashboard')
  fill('Dashboard collection', 'Design')
  const overview = within(screen.getByRole('region', { name: 'Record overview' }))
  fireEvent.click(overview.getAllByText('In review')[0])
  await screen.findByRole('table')
  expect(memory.state.location.search).toBe('?folder=Design&phase=In+review')
  expect(screen.getByText('Mobile navigation')).toBeVisible()
  expect(screen.queryByText('Workspace permissions')).toBeNull()
})
it('allows cancel, save, persistence and restoring dashboard defaults', () => {
  saveChoices(allChoices)
  visit('/dashboard')
  button('Customize')
  fireEvent.click(screen.getByLabelText('Status chart'))
  button('Cancel')
  expect(screen.getByText('Status breakdown')).toBeVisible()
  button('Customize')
  fireEvent.click(screen.getByLabelText('Status chart'))
  fireEvent.click(screen.getByLabelText('Planned'))
  button('Save layout')
  cleanup()
  visit('/dashboard')
  expect(screen.queryByText('Status breakdown')).toBeNull()
  expect(screen.getByText('Planned')).toBeVisible()
  button('Customize')
  button('Reset defaults')
  button('Save layout')
  expect(screen.getByText('Status breakdown')).toBeVisible()
})
it('prevents empty layouts and handles an empty dataset', () => {
  sessionStorage.setItem(storageKey, '[]')
  visit('/dashboard')
  expect(screen.getByText('No data to chart yet.')).toBeVisible()
  button('Customize')
  for (const value of ['All records', 'In progress', 'In review', 'Complete'])
    fireEvent.click(screen.getByRole('checkbox', { name: value }))
  expect(screen.getByText('Save layout')).toBeDisabled()
})
it('uses keyboard suggestions and remembers only searches that were opened', async () => {
  saveChoices(allChoices)
  visit('/home')
  fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
  const field = screen.getByRole('combobox', { name: 'Search Orbit' })
  expect(field).toHaveFocus()
  fireEvent.change(field, { target: { value: 'records' } })
  fireEvent.keyDown(field, { key: 'ArrowDown' })
  expect(screen.getAllByRole('option')[1]).toHaveAttribute('aria-selected', 'true')
  fireEvent.change(field, { target: { value: 'REC-1041' } })
  fireEvent.keyDown(field, { key: 'Enter' })
  expect(await screen.findByRole('heading', { name: 'Design system refresh' })).toBeVisible()
  button('Search')
  expect(screen.getByRole('button', { name: 'REC-1041' })).toBeVisible()
  button('Clear history')
  expect(screen.queryByText('Recent searches')).toBeNull()
})
it('filters by type, collection and status and lets users clear empty results', () => {
  visit('/records')
  search('')
  const dialog = within(screen.getByRole('dialog'))
  button('Records')
  fill('Search collection', 'Operations')
  fill('Search status', 'In progress')
  expect(dialog.getByText('Release checklist')).toBeVisible()
  expect(dialog.queryByText('API response guidelines')).toBeNull()
  fireEvent.change(dialog.getByRole('combobox', { name: 'Search Orbit' }), {
    target: { value: 'nonsense' },
  })
  button('Reset search')
  expect(dialog.getByText('Suggested')).toBeVisible()
})
it('keeps application results and search history scoped to the active demo account', async () => {
  saveChoices(allChoices)
  enter('applicant')
  visit('/home')
  const input = search('A-103')
  fireEvent.keyDown(input, { key: 'Enter' })
  expect(sessionStorage.getItem('orbit.find.applicant')).toBe(JSON.stringify(['A-103']))
  const note = await screen.findByText(/I would like to join/, {}, { timeout: 3000 })
  expect(note.closest('details')).toHaveAttribute('open')
  cleanup()
  enter('lee')
  visit('/home')
  search('A-103')
  expect(screen.queryByRole('option')).toBeNull()
  button('Clear query')
  expect(screen.queryByText('Recent searches')).toBeNull()
})
it('searches titles, metadata and multiple keywords without exposing the admin link to guests', () => {
  const all = searchIndex(seed, [])
  expect(
    findMatches(all, 'refresh priority', 'Records', 'Design', 'In progress').map((i) => i.to)
  ).toEqual(['/records/1041'])
  expect(findMatches(all, 'admin users', 'Pages', '', '')).toEqual([])
  expect(findMatches(all, 'access project', 'Opportunities', '', '')[0].title).toBe(
    'Project Access'
  )
  expect(searchIndex([], [], true).some((i) => i.to === '/admin/users')).toBe(true)
})
