import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, renderHook, screen, fireEvent, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
vi.hoisted(() => vi.stubEnv('MODE', 'demo'))
import { router } from '../../router'
import { browserSession } from '../../services/auth/session'
import { enter, submitTicket, postTicket, useTickets, exportAudit } from '../store'
import { createTicket, sampleTickets, updateTicket } from './model'
import { emptyFilters } from '../admin/audit'

afterEach(() => {
  cleanup()
  browserSession.logout()
})
function open(path = '/app/support') {
  const memory = createMemoryRouter(router.routes, { initialEntries: [path] })
  render(<RouterProvider router={memory} />)
  return memory
}
function tickets(queue = false) {
  const hook = renderHook(() => useTickets(queue))
  const rows = hook.result.current
  hook.unmount()
  return rows
}
function click(name: string | RegExp) {
  fireEvent.click(screen.getByRole('button', { name }))
}
function fill(name: string, value: string) {
  fireEvent.change(screen.getByLabelText(name), { target: { value } })
}
const sample = { category: 'Feedback', subject: 'Custom topic', message: 'Private message' }
const user = { id: 'applicant', name: 'Maya Chen' }
it('checks allowed categories and trimmed length limits', () => {
  for (const invalid of [
    { category: 'Other' },
    { subject: ' ' },
    { subject: 'x'.repeat(101) },
    { message: ' ' },
    { message: 'x'.repeat(2001) },
  ]) {
    expect(() => createTicket(user, 'T-1', { ...sample, ...invalid })).toThrow()
  }
  const row = createTicket(user, 'T-1', { ...sample, subject: '  Trimmed ' })
  expect(row.subject).toBe('Trimmed')
  expect(() => updateTicket(row, user, 'resolve', '  ')).toThrow()
  expect(() => updateTicket(row, user, 'reopen', 'Reason')).toThrow()
})
it('redirects guests to login and blocks ticket creation until sign-in', async () => {
  expect(() => submitTicket(sample)).toThrow()
  expect(tickets()).toEqual([])
  const memory = open()
  await screen.findByLabelText('Sample account')
  expect(new URLSearchParams(memory.state.location.search).get('returnTo')).toBe('/app/support')
})
it('prevents a user from seeing or changing another person’s ticket', async () => {
  enter('applicant')
  const own = tickets()
  expect(own.length).toBeGreaterThan(0)
  expect(tickets(true)).toEqual([])
  enter('lee')
  expect(tickets().some((t) => t.id === own[0].id)).toBe(false)
  expect(() => postTicket(own[0], 'reply', 'Not allowed')).toThrow(/unavailable/)
  open('/admin/support')
  expect(await screen.findByText('Access denied')).toBeVisible()
})
it('tracks the same ticket across accounts without exposing private text in audit logs', () => {
  enter('applicant')
  const id = submitTicket(sample)
  const original = tickets()[0]
  enter('reviewer')
  expect(tickets(true)[0].id).toBe(id)
  postTicket(original, 'reply', 'Checking now')
  expect(tickets(true)[0].status).toBe('In progress')
  expect(() => postTicket(original, 'resolve', 'Stale')).toThrow(/changed/)
  postTicket(tickets(true)[0], 'resolve', 'Issue fixed')
  enter('applicant')
  const closed = tickets()[0]
  expect(closed.status).toBe('Resolved')
  expect(() => postTicket(closed, 'reply', 'Closed')).toThrow()
  postTicket(closed, 'reopen', 'Issue returned')
  expect(tickets()[0]).toMatchObject({ id, status: 'Open' })
  expect(tickets()[0].posts.map((p) => p.action)).toEqual([
    'Created',
    'Replied',
    'Resolved',
    'Reopened',
  ])
  expect(original.posts).toHaveLength(1)
  enter('reviewer')
  const csv = exportAudit({ ...emptyFilters, area: 'Support', query: id })
  expect(csv).toContain('Resolved → Open')
  expect(csv).not.toMatch(/Private message|Custom topic|Checking now|Issue fixed|Issue returned/)
})
it('requires a reason for reopening and a current ticket reference', () => {
  enter('applicant')
  const row = tickets().find((t) => t.status === 'Resolved')!
  expect(() => postTicket(row, 'reopen', ' ')).toThrow(/message/)
  expect(() => postTicket({ ...row }, 'reopen', 'Try again')).toThrow(/changed/)
  expect(sampleTickets().at(-1)?.posts).toHaveLength(2)
})
it('submits feedback and keeps the created ticket selected through resolution and reopening', async () => {
  enter('applicant')
  open()
  await screen.findByText('My tickets')
  click('New ticket')
  fill('Category', 'Feedback')
  fill('Subject', 'Keyboard navigation')
  fill('Message', 'Improve keyboard navigation.')
  click('Submit ticket')
  await screen.findByText(/Ticket submitted/)
  const thread = () => within(screen.getByRole('region', { name: 'Ticket details' }))
  expect(thread().getByText('Keyboard navigation')).toBeVisible()
  click('Resolve ticket')
  fill('Resolution', 'Found the shortcut')
  click('Confirm resolution')
  await screen.findByText(/Ticket resolved/)
  expect(screen.getByRole('button', { name: 'Reopen ticket' })).toBeDisabled()
  fill('Reason for reopening', 'Shortcut stopped working')
  click('Reopen ticket')
  await screen.findByText(/Ticket reopened/)
  expect(thread().getByText('Open')).toBeVisible()
  expect(thread().getByText('Found the shortcut')).toBeVisible()
})
it('filters by status and ID and preserves separate reply drafts', async () => {
  enter('applicant')
  open()
  await screen.findByText('My tickets')
  click(/T-1002/)
  fill('Reply', 'First draft')
  click(/T-1004/)
  expect(screen.getByLabelText('Reply')).toHaveValue('')
  fill('Search tickets', 'T-1002')
  expect(screen.getByLabelText('Reply')).toHaveValue('First draft')
  fill('Ticket status', 'Resolved')
  expect(screen.getByText('No matching tickets')).toBeVisible()
  click('Clear filters')
  expect(screen.getByRole('button', { name: /T-1004/ })).toBeVisible()
})
