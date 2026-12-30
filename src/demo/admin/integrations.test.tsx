import { afterEach, expect, it, vi } from 'vitest'
import { act, cleanup, render, renderHook, screen, fireEvent } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
vi.hoisted(() => vi.stubEnv('MODE', 'demo'))
import { router } from '../../router'
import { browserSession } from '../../services/auth/session'
import { enter, changeConnection, useConnections, exportAudit } from '../store'
import { sampleConnections, transition, describeChange } from './connections'
import { emptyFilters } from './audit'
import { parseCsv } from '../../records/transfer/csv'

afterEach(() => {
  cleanup()
  browserSession.logout()
})
function open() {
  const memory = createMemoryRouter(router.routes, { initialEntries: ['/admin/integrations'] })
  render(<RouterProvider router={memory} />)
}
function click(name: string | RegExp) {
  fireEvent.click(screen.getByRole('button', { name }))
}
function select(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}
const at = '2026-12-30T10:22:12.000Z'
const config = { target: 'Review schedule', action: 'All reminders' }

it('keeps destinations and activities specific to each service', () => {
  const [chat, storage, calendar] = sampleConnections()
  expect(() =>
    transition(calendar, { type: 'connect', config: { ...config, target: '#general' } }, at)
  ).toThrow(/listed/)
  expect(() =>
    transition(calendar, { type: 'connect', config: { ...config, action: 'All uploads' } }, at)
  ).toThrow(/listed/)
  expect(() => transition(chat, { type: 'edit', config }, at)).toThrow(/unavailable/)
  expect(() => transition(storage, { type: 'reconnect' }, at)).toThrow(/unavailable/)
  expect(() => transition(calendar, { type: 'check' }, at)).toThrow(/unavailable/)
})
it('keeps settings on expiry and reconnect and removes them on disconnect', () => {
  const calendar = sampleConnections()[2]
  const connected = transition(calendar, { type: 'connect', config }, at)
  const expired = transition(connected, { type: 'expire' }, at)
  const tested = transition(expired, { type: 'check' }, at)
  expect(tested).toMatchObject({ status: 'Expired', config })
  const restored = transition(tested, { type: 'reconnect' }, at)
  expect(restored).toMatchObject({ status: 'Healthy', config, checked: at })
  expect(describeChange(expired, restored)).toEqual([
    { field: 'Health', before: 'Expired', after: 'Healthy' },
  ])
  expect(transition(restored, { type: 'disconnect' }, at)).toEqual(calendar)
  expect(() => transition(restored, { type: 'edit', config }, at)).toThrow(/Change a setting/)
})
it('denies read and write access to ordinary accounts', async () => {
  enter('applicant')
  expect(renderHook(() => useConnections()).result.current).toEqual([])
  expect(() => changeConnection(sampleConnections()[0], { type: 'reconnect' })).toThrow(
    /unavailable/
  )
  open()
  expect(await screen.findByText('Access denied')).toBeVisible()
  expect(screen.queryByText('Team chat')).toBeNull()
})
it('rejects a stale operation without duplicating the audit entry', () => {
  enter('reviewer')
  const { result } = renderHook(() => useConnections())
  const original = result.current.find((item) => item.id === 'storage')!
  const filters = { ...emptyFilters, area: 'Integrations', query: 'Cloud storage' }
  act(() => changeConnection(original, { type: 'check' }))
  const csv = exportAudit(filters)
  expect(parseCsv(csv).rows[0].cells.slice(2, 7)).toEqual([
    'Sam Rivera',
    'reviewer',
    'Integrations',
    'Health check · Healthy',
    'Cloud storage',
  ])
  expect(() => changeConnection(original, { type: 'disconnect' })).toThrow(/Connection changed/)
  expect(exportAudit(filters)).toBe(csv)
})
it('reports a failed check and restores chat with the same settings', async () => {
  enter('reviewer')
  open()
  await screen.findByText('Access expired')
  click('Test connection')
  expect(screen.getByRole('button', { name: 'Reconnect' })).toBeDisabled()
  await screen.findByText(/Health check failed/)
  click('Reconnect')
  await screen.findByText('Reconnected with your saved settings.')
  expect(screen.getByText('#reviews')).toBeVisible()
  expect(screen.getByText('Connection healthy')).toBeVisible()
  const csv = exportAudit({ ...emptyFilters, area: 'Integrations', query: 'Team chat' })
  expect(csv).toContain('Expired → Healthy')
  expect(csv).toContain('Health check · Expired')
})
it('sets up and edits a service and requires confirmation before disconnecting', async () => {
  enter('reviewer')
  open()
  await screen.findByText('Connections')
  click(/Calendar/)
  select('Calendar', config.target)
  select('Activity', config.action)
  click('Connect')
  await screen.findByText('Connected and checked successfully.')
  click('Edit settings')
  expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled()
  select('Calendar', 'Operations')
  click('Save changes')
  await screen.findByText('Settings saved and connection verified.')
  click('Disconnect')
  click('Cancel')
  expect(screen.getByText('Operations')).toBeVisible()
  click('Disconnect')
  click('Confirm disconnect')
  await screen.findByText('Disconnected. Saved settings removed.')
  expect(screen.getByLabelText('Calendar')).toHaveValue('Team calendar')
  expect(screen.getByLabelText('Activity')).toHaveValue('Review reminders')
  const csv = exportAudit({ ...emptyFilters, area: 'Integrations', query: 'Calendar' })
  expect(csv).toContain('Review schedule → Operations')
  expect(csv).toContain('Service disconnected')
})
