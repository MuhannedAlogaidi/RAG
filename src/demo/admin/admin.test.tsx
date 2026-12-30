import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen, fireEvent, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
vi.hoisted(() => vi.stubEnv('MODE', 'demo'))
import { router } from '../../router'
import { browserSession } from '../../services/auth/session'
import {
  accounts,
  enter,
  invite,
  changeRole,
  setAccess,
  configure,
  reportRows,
  apply,
  current,
} from '../store'
import { defaults, allows } from './policy'
import { compare, filtered, shift } from './periods'
import { requestLink, linkOwner } from '../auth/simulation'

afterEach(() => {
  cleanup()
  browserSession.logout()
  vi.restoreAllMocks()
})
function open(path: string) {
  const memory = createMemoryRouter(router.routes, { initialEntries: [path] })
  render(<RouterProvider router={memory} />)
  return memory
}
function fill(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}
function click(name: string | RegExp) {
  fireEvent.click(screen.getByRole('button', { name }))
}
it('keeps the destination after admin verification and rejects ordinary users', async () => {
  const memory = open('/admin/analytics')
  await screen.findByLabelText('Sample account')
  fill('Sample account', 'reviewer')
  click('Continue')
  fill('Verification code', screen.getByTestId('demo-code').textContent!)
  click('Verify')
  await screen.findByText('Submission trends')
  expect(memory.state.location.pathname).toBe('/admin/analytics')
  cleanup()
  enter('applicant')
  open('/admin/reports')
  expect(await screen.findByRole('heading', { name: 'Access denied' })).toBeVisible()
  expect(screen.queryByText('Generate report')).toBeNull()
})
it('checks each management action and prevents self changes', () => {
  enter('applicant')
  expect(() => invite('Test', 'test@example.test', true)).toThrow()
  expect(() => changeRole('lee')).toThrow()
  expect(() => setAccess('lee', 'Suspended')).toThrow()
  expect(() => configure(defaults)).toThrow()
  expect(() => reportRows()).toThrow()
  expect(allows(current(), 'applications', defaults)).toBe(true)
  enter('reviewer')
  expect(() => setAccess('reviewer', 'Suspended')).toThrow()
  expect(() => changeRole('reviewer')).toThrow()
  expect(() => invite('Test', ' MAYA@EXAMPLE.TEST ', false)).toThrow()
  expect(() => invite('Test', 'test@example.org', false)).toThrow()
})
it('creates an invitation, requires activation and blocks suspended sign-in and recovery', async () => {
  enter('reviewer')
  open('/admin/users')
  await screen.findByText('All users')
  click('Invite user')
  fill('Full name', 'Ada Park')
  fill('Invitation email', 'ada@example.test')
  click('Create invitation')
  await screen.findByText(/Invitation created for Ada/)
  const account = accounts().find((p) => p.email === 'ada@example.test')!
  expect(account.status).toBe('Invited')
  expect(() => enter(account.id)).toThrow()
  expect(() => changeRole(account.id)).toThrow()
  click('Activate')
  click('Confirm activation')
  await screen.findByText(/Ada Park is active/)
  const ticket = requestLink(accounts().find((p) => p.id === account.id)!)
  fill('Search people', 'Ada Park')
  click('Suspend')
  click('Cancel')
  expect(linkOwner(ticket)).toBeDefined()
  click('Suspend')
  click('Confirm suspension')
  await screen.findByText(/Ada Park is suspended/)
  expect(linkOwner(ticket)).toBeUndefined()
  expect(() => enter(account.id)).toThrow()
  expect(() => requestLink(account)).toThrow()
  click('Reactivate')
  click('Confirm activation')
  await screen.findByText(/Ada Park is active/)
  cleanup()
  enter(account.id)
  expect(current().name).toBe('Ada Park')
})
it('reviews and discards or commits settings, then applies the flags in views and writes', async () => {
  enter('reviewer')
  open('/admin/system')
  await screen.findByLabelText('Workspace name')
  fill('Workspace name', 'Team North')
  click('Review changes')
  expect(document.querySelector('.demo')).toHaveTextContent('Demo workspace')
  click('Discard changes')
  expect(screen.getByLabelText('Workspace name')).toHaveValue('Demo workspace')
  fill('Workspace name', 'Team North')
  for (const field of screen.getAllByRole('switch')) fireEvent.click(field)
  click('Review changes')
  click('Confirm changes')
  await screen.findByText('Workspace settings saved.')
  expect(document.querySelector('.demo')).toHaveTextContent('Team North')
  expect(() => invite('Test', 'other@example.test', false)).toThrow()
  expect(() => reportRows()).toThrow()
  expect(() => apply('Pilot Program', 'Hi', [], 'sam@example.test', 'Sam')).toThrow()
  fireEvent.click(screen.getByRole('link', { name: 'Permissions' }))
  expect(await screen.findAllByText(/Paused/)).toHaveLength(4)
  fireEvent.click(screen.getByRole('link', { name: 'Analytics' }))
  expect(await screen.findByText(/Analytics paused/)).toBeVisible()
  cleanup()
  configure(defaults)
})
it('filters an inclusive report, prints the snapshot and handles an empty selection', async () => {
  const print = vi.spyOn(window, 'print').mockImplementation(() => {})
  enter('reviewer')
  open('/admin/reports')
  await screen.findByText('Generate report')
  fill('From', '2025-12-12')
  fill('Through', '2025-12-08')
  expect(screen.getByText('Generate report')).toBeDisabled()
  fill('From', '2025-12-08')
  click('Generate report')
  expect(screen.getByText('A-102')).toBeVisible()
  expect(screen.queryByText('A-101')).toBeNull()
  click('Print report')
  expect(print).toHaveBeenCalledOnce()
  fill('Current status', 'Approved')
  expect(screen.getByText(/Filters changed/)).toBeVisible()
  click('Generate report')
  expect(screen.getByText(/No applications match/)).toBeVisible()
})
it('compares adjacent UTC periods and drills into a selected day and its application', async () => {
  enter('reviewer')
  open('/admin/analytics')
  await screen.findByText('Submission trends')
  const records = screen.getByRole('region', { name: 'Matching applications' })
  expect(within(records).getAllByRole('link')).toHaveLength(2)
  click(/2025-12-04 · 1 application/)
  expect(within(records).getByText('A-101')).toBeVisible()
  expect(within(records).queryByText('A-102')).toBeNull()
  click('Reset selection')
  fill('Period length', '14')
  expect(within(records).getAllByRole('link')).toHaveLength(3)
  fireEvent.click(within(records).getByText('A-102'))
  expect(await screen.findByRole('heading', { name: 'Learning Circle' })).toBeVisible()
})
it('groups by first submission across leap days without counting replies twice', () => {
  enter('reviewer')
  const first = reportRows()[0]
  const event = first.timeline![0]
  const rows = [
    {
      ...first,
      timeline: [
        { ...event, at: '2024-02-29T23:30:00Z' },
        { ...event, at: '2024-03-02T10:00:00Z' },
      ],
    },
  ]
  expect(shift('2024-03-01', -1)).toBe('2024-02-29')
  const [now, previous] = compare(rows, '2024-03-07', 7)
  expect(now.items).toHaveLength(0)
  expect(previous.items).toHaveLength(1)
  expect(previous.buckets[6].items).toHaveLength(1)
  expect(
    filtered(rows, { from: '2024-03-01', to: '2024-03-07', stage: 'All statuses' })
  ).toHaveLength(0)
})
