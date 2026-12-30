import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen, fireEvent, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
vi.hoisted(() => vi.stubEnv('MODE', 'demo'))
import { router } from '../../router'
import { browserSession } from '../../services/auth/session'
import {
  changeRole,
  configure,
  enter,
  exportAudit,
  invite,
  profile,
  setStage,
  setAccess,
  saveSecurityChange,
  recordActor,
  logDownload,
  logRecordChange,
} from '../store'
import { emptyFilters, recordEvent } from './audit'
import { defaults } from './policy'
import { parseCsv } from '../../records/transfer/csv'
import { applyChange, seed } from '../../records/model'

afterEach(() => {
  cleanup()
  browserSession.logout()
})
function open() {
  const memory = createMemoryRouter(router.routes, { initialEntries: ['/admin/audit'] })
  render(<RouterProvider router={memory} />)
}
function fill(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}
function read(query = '') {
  return parseCsv(exportAudit({ ...emptyFilters, query })).rows.map((r) => r.cells)
}
it('requires an active administrator to render or export events', async () => {
  expect(() => exportAudit(emptyFilters)).toThrow()
  enter('applicant')
  expect(() => exportAudit(emptyFilters)).toThrow()
  open()
  expect(await screen.findByText('Access denied')).toBeVisible()
  expect(screen.queryByText('Activity history')).toBeNull()
})
it('distinguishes the actor from the target and omits rejected changes', () => {
  enter('reviewer')
  const count = read().length
  expect(() => setAccess('reviewer', 'Suspended')).toThrow()
  expect(read()).toHaveLength(count)
  changeRole('lee')
  const [row] = read()
  expect(row.slice(2)).toEqual([
    'Sam Rivera',
    'reviewer',
    'Access',
    'Role updated',
    'Jordan Lee',
    'lee',
    'Role · User → Admin',
  ])
  changeRole('lee')
  expect(read()[1]).toEqual(row)
})
it('uses inclusive UTC dates and combines actor, area, ID and change filters', () => {
  enter('reviewer')
  const csv = exportAudit({
    from: '2025-12-09',
    to: '2025-12-09',
    area: 'Applications',
    actor: 'reviewer',
    query: 'a-102',
  })
  const { rows } = parseCsv(csv)
  expect(rows).toHaveLength(1)
  expect(rows[0].cells.at(-1)).toBe('Status · Submitted → Action required')
  expect(csv).not.toContain('afternoons')
})
it('captures a committed workflow change without copying the reviewer note', () => {
  enter('reviewer')
  setStage('A-103', 'Declined', 'Confidential reason')
  const [row] = read('A-103')
  expect(row.at(-1)).toBe('Status · In review → Declined')
  expect(row.join(' ')).not.toContain('Confidential reason')
})
it('keeps sensitive profile and account data out of the export', () => {
  enter('applicant')
  profile('Maya Chen', 'Private biography')
  saveSecurityChange({ email: 'private@example.test' })
  enter('reviewer')
  invite('=2+2', 'invited@example.test', false)
  const csv = exportAudit(emptyFilters)
  expect(csv).toContain('Sign-in email changed')
  expect(csv).not.toMatch(/@example.test|Private biography/)
  expect(read()[0][6]).toBe("'=2+2")
})
it('only logs changed settings and exports every matching page', async () => {
  enter('reviewer')
  const count = read().length
  configure(defaults)
  expect(read()).toHaveLength(count)
  for (let i = 1; i <= 9; i++) configure({ ...defaults, name: 'Team ' + i })
  expect(read('Settings changed')).toHaveLength(9)
  expect(read()[0].at(-1)).toBe('Workspace name · Team 8 → Team 9')
  open()
  await screen.findByText('Activity history')
  fill('Area', 'System')
  fireEvent.click(screen.getByRole('button', { name: 'Next' }))
  expect(screen.getByText('Page 2 of 2')).toBeVisible()
  fill('Search events', 'Team 9')
  expect(screen.getByText('Settings changed')).toBeVisible()
  expect(screen.queryByText('Page 2 of 2')).toBeNull()
})
it('records guest imports and exports by ID and hides raw record values', () => {
  const actor = recordActor()
  const change = {
    type: 'import' as const,
    records: [{ ...seed[0], title: 'Private title', notes: 'Private note' }],
  }
  const next = applyChange(seed, change)
  logRecordChange(actor, change, seed, next)
  logDownload(actor, 'PDF', [next[0].id])
  enter('reviewer')
  const rows = read('REC-' + next[0].id)
  expect(rows.map((row) => [row[2], row[5]])).toEqual([
    ['Guest', 'PDF download requested'],
    ['Guest', 'CSV imported'],
  ])
  expect(JSON.stringify(rows)).not.toContain('Private')
  const edit = {
    type: 'save' as const,
    id: seed[0].id,
    fields: { ...seed[0], notes: 'Secret', estimate: 86 },
  }
  const row = recordEvent(actor, edit, seed, applyChange(seed, edit))
  expect(row.changes).toContainEqual({ field: 'Description', before: 'Hidden', after: 'Updated' })
  expect(JSON.stringify(row)).not.toContain('Secret')
})
it('expands event details, handles invalid ranges, and resets empty filters', async () => {
  enter('reviewer')
  open()
  await screen.findByText('Activity history')
  fill('Search events', 'A-102')
  fill('Actor', 'reviewer')
  const summary = screen.getByText('Status changed').closest('summary')!
  fireEvent.click(summary)
  const details = within(summary.parentElement!)
  expect(details.getByText('Before')).toBeVisible()
  expect(details.getByText('Action required')).toBeVisible()
  fill('From (UTC)', '2025-12-11')
  fill('To (UTC)', '2025-12-09')
  expect(screen.getByRole('alert')).toHaveTextContent(/end date/)
  expect(screen.getByRole('button', { name: 'Export CSV' })).toBeDisabled()
  fill('To (UTC)', '2025-12-12')
  expect(screen.getByText(/No matching events/)).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }))
  expect(screen.getByRole('button', { name: 'Export CSV' })).toBeEnabled()
})
