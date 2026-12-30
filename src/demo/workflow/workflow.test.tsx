import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
vi.hoisted(() => vi.stubEnv('MODE', 'demo'))
import { router } from '../../router'
import { browserSession } from '../../services/auth/session'
import { enter, apply, setStage, updateInbox, changeRole, profile } from '../store'

afterEach(() => {
  cleanup()
  browserSession.logout()
})
function open(path: string) {
  const memory = createMemoryRouter(router.routes, { initialEntries: [path] })
  render(<RouterProvider router={memory} />)
}
function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }))
}
it('shows an example to guests and protects other owners’ links and notifications', () => {
  open('/workflow?application=A-101')
  expect(screen.queryByText('Resource Request')).toBeNull()
  expect(screen.getByText('Workshop registration')).toBeVisible()
  expect(() => updateInbox('readAll')).toThrow()
  cleanup()
  enter('applicant')
  open('/workflow?application=A-101')
  expect(screen.getByRole('alert')).toHaveTextContent('Application unavailable')
  expect(screen.queryByText('Resource Request')).toBeNull()
  expect(() => updateInbox('read', '101.1')).toThrow()
  expect(() => setStage('A-101', 'In review')).toThrow()
})
it('updates the other account’s inbox, supports archive and preserves dated activity after resubmission', async () => {
  enter('reviewer')
  open('/workflow?application=A-103')
  fireEvent.change(screen.getByLabelText('Application status'), {
    target: { value: 'Action required' },
  })
  expect(screen.getByText('Update status')).toBeDisabled()
  fireEvent.change(screen.getByLabelText('Requested changes'), {
    target: { value: 'Confirm your time zone.' },
  })
  click('Update status')
  await screen.findByText('Status updated.')
  cleanup()
  enter('applicant')
  open('/notifications')
  expect(screen.getByRole('link', { name: 'Notifications, 3 unread' })).toBeVisible()
  const first = screen.getAllByRole('article')[0]
  expect(first).toHaveTextContent('Confirm your time zone.')
  fireEvent.click(within(first).getByText('Mark read'))
  fireEvent.click(within(first).getByText('Mark unread'))
  fireEvent.click(within(first).getByText('Archive'))
  click('Mark all as read')
  click('Archived')
  expect(screen.getAllByRole('article')).toHaveLength(1)
  click('Restore')
  click('Inbox')
  expect(screen.getByRole('link', { name: 'Notifications, 0 unread' })).toBeVisible()
  fireEvent.click(screen.getByRole('link', { name: 'Community Workshop · Action required' }))
  fireEvent.change(await screen.findByLabelText('Your response'), {
    target: { value: ' Eastern time. ' },
  })
  click('Send response')
  await screen.findByText('Status updated.')
  const list = screen.getByRole('list', { name: 'Application timeline' })
  const rows = within(list).getAllByRole('listitem')
  expect(rows).toHaveLength(4)
  expect(rows[2]).toHaveTextContent('Sam Rivera')
  expect(rows[3]).toHaveTextContent('Maya Chen')
  expect(rows[3]).toHaveTextContent('Eastern time.')
  const dates = rows.map((r) => Date.parse(r.querySelector('time')!.dateTime))
  expect(dates).toEqual([...dates].sort((a, b) => a - b))
  cleanup()
  enter('reviewer')
  open('/notifications')
  expect(screen.getAllByRole('article')[0]).toHaveTextContent('Eastern time.')
  expect(screen.queryByText('Confirm your time zone.')).toBeNull()
})
it('requires review before approval and a reason for decline, and locks the decision', () => {
  enter('reviewer')
  expect(() => setStage('A-101', 'Approved')).toThrow()
  expect(() => setStage('A-101', 'Action required', ' ')).toThrow()
  setStage('A-101', 'In review')
  expect(() => setStage('A-101', 'Declined', '   ')).toThrow()
  expect(() => setStage('A-101', 'Declined', 'a'.repeat(401))).toThrow()
  setStage('A-101', 'Declined', 'No seats available.')
  expect(() => setStage('A-101', 'Approved')).toThrow()
  enter('lee')
  expect(() => setStage('A-101', 'Withdrawn')).toThrow()
  open('/notifications')
  expect(screen.getByText('No seats available.')).toBeVisible()
})
it('captures the original author, prevents self-review and revokes access after a role change', () => {
  enter('lee')
  apply('Project Access', 'Test', [], 'lee@example.test', 'Jordan Lee')
  profile('New name', '')
  enter('reviewer')
  changeRole('lee')
  enter('lee')
  expect(() => setStage('A-104', 'In review')).toThrow()
  enter('reviewer')
  changeRole('lee')
  setStage('A-104', 'In review')
  setStage('A-104', 'Approved')
  open('/workflow?application=A-104')
  expect(screen.getByRole('list', { name: 'Application timeline' })).toHaveTextContent('Jordan Lee')
  cleanup()
  enter('lee')
  expect(() => setStage('A-104', 'Withdrawn')).toThrow()
  expect(() => updateInbox('read', '102.2')).toThrow()
})
