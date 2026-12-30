import { afterEach, expect, it, vi } from 'vitest'
import { act, cleanup, render, renderHook, screen, fireEvent } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
vi.hoisted(() => vi.stubEnv('MODE', 'demo'))
import { router } from '../../router'
import { browserSession } from '../../services/auth/session'
import { enter, changeBilling, useBilling, exportAudit } from '../store'
import {
  sampleSubscription,
  updateSubscription as update,
  type Card,
  type Plan,
} from './subscriptions'
import { emptyFilters } from './audit'

afterEach(() => {
  cleanup()
  browserSession.logout()
})
function open() {
  const memory = createMemoryRouter(router.routes, { initialEntries: ['/admin/billing'] })
  render(<RouterProvider router={memory} />)
}
const initial = sampleSubscription('2026-12-31')
function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }))
}
it('issues one invoice on the first UTC day of the next month, including leap years', () => {
  expect(initial.next).toBe('2027-01-01')
  const leap = sampleSubscription('2024-02-29')
  expect(leap.next).toBe('2024-03-01')
  const renewed = update(leap, { type: 'advance' })
  expect(renewed.invoices[0]).toMatchObject({ month: '2024-03-01', status: 'Paid', amount: 29 })
  expect(renewed.invoices.slice(1)).toEqual(leap.invoices)
})
it('defers a plan change and allows removing it before renewal', () => {
  const planned = update(initial, { type: 'plan', plan: 'Business' })
  expect(planned.plan).toBe('Team')
  expect(update(planned, { type: 'undo' })).toEqual(initial)
  const renewed = update(planned, { type: 'advance' })
  expect(renewed.invoices[0]).toMatchObject({ plan: 'Business', amount: 79, id: 'INV-202701' })
  expect(renewed.invoices[1].amount).toBe(29)
  expect(renewed.scheduled).toBeNull()
})
it('blocks new periods while overdue and retries the same invoice exactly once per request', () => {
  const failed = update(update(initial, { type: 'card', card: '0002' }), { type: 'advance' })
  expect(failed.status).toBe('Past due')
  expect(() => update(failed, { type: 'advance' })).toThrow()
  expect(() => update(failed, { type: 'cancel' })).toThrow()
  const declined = update(failed, { type: 'retry' })
  expect(declined.invoices).toEqual(failed.invoices)
  const paid = update(update(declined, { type: 'card', card: '4242' }), { type: 'retry' })
  expect(paid.invoices).toHaveLength(4)
  expect(paid.invoices[0]).toMatchObject({
    id: failed.invoices[0].id,
    card: '4242',
    status: 'Paid',
  })
  expect(paid.next).toBe(failed.next)
  expect(() => update(paid, { type: 'retry' })).toThrow()
})
it('resumes before cancellation or restarts after the period ends without billing the gap twice', () => {
  const ending = update(initial, { type: 'cancel' })
  expect(update(ending, { type: 'resume' })).toEqual(initial)
  const canceled = update(ending, { type: 'advance' })
  expect(canceled.invoices).toEqual(initial.invoices)
  expect(canceled.status).toBe('Canceled')
  const restarted = update(canceled, { type: 'plan', plan: 'Starter' })
  expect(restarted.invoices[0]).toMatchObject({ id: 'INV-202701', amount: 12 })
  expect(new Set(restarted.invoices.map((i) => i.id)).size).toBe(4)
})
it('only accepts defined demo cards and plans', () => {
  expect(() => update(initial, { type: 'card', card: 'other' as Card })).toThrow()
  expect(() => update(initial, { type: 'plan', plan: 'Unknown' as Plan })).toThrow()
  expect(() => update(initial, { type: 'plan', plan: 'Team' })).toThrow()
})
it('rejects ordinary accounts at the route, read and write boundaries', async () => {
  enter('applicant')
  expect(renderHook(() => useBilling()).result.current).toBeUndefined()
  expect(() => changeBilling(initial, { type: 'cancel' })).toThrow(/unavailable/)
  open()
  expect(await screen.findByText('Access denied')).toBeVisible()
  expect(screen.queryByText('Invoice history')).toBeNull()
})
it('rejects stale billing requests and audits committed changes only', () => {
  enter('reviewer')
  const { result } = renderHook(() => useBilling())
  const before = result.current!
  act(() => changeBilling(before, { type: 'advance' }))
  const filters = { ...emptyFilters, area: 'Billing' }
  const csv = exportAudit(filters)
  expect(csv).toContain(result.current!.invoices[0].id)
  expect(csv).toContain('Payment approved')
  expect(() => changeBilling(before, { type: 'advance' })).toThrow(/Subscription changed/)
  expect(exportAudit(filters)).toBe(csv)
})
it('reviews a plan change and keeps the invoice intact when the admin goes back', async () => {
  enter('reviewer')
  open()
  await screen.findByText('Invoice history')
  click('Change plan')
  click('Choose Starter')
  expect(screen.getByRole('button', { name: 'Simulate renewal' })).toBeDisabled()
  click('Go back')
  click('Choose Starter')
  click('Confirm simulation')
  await screen.findByText('Plan change scheduled')
  expect(screen.getByText(/Switching to Starter/)).toBeVisible()
  click('Undo change')
  await screen.findByText('Plan change removed')
  expect(screen.queryByText(/Switching to Starter/)).toBeNull()
})
