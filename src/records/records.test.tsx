import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { applyChange, project, defaults, readRecords, seed, storageKey } from './model'
import Workspace from './Workspace'

afterEach(() => {
  cleanup()
  sessionStorage.clear()
})
describe('Record lifecycle', () => {
  it('adds, edits and tracks a record without mutating its source', () => {
    const rows = applyChange(seed, { type: 'save', fields: { ...defaults, title: '  Pilot  ' } })
    expect(rows).toHaveLength(seed.length + 1)
    const updated = applyChange(rows, {
      type: 'save',
      id: rows[0].id,
      fields: { ...defaults, title: 'Revised' },
    })
    expect(updated[0].title).toBe('Revised')
    expect(updated[0].history).toHaveLength(2)
    expect(rows[0].title).toBe('Pilot')
  })
  it('preserves stars through soft deletion and restore', () => {
    const ids = [seed[1].id]
    const starred = applyChange(seed, { type: 'star', ids })
    expect(project(starred, 'Starred', 'rec-' + ids[0], '')).toHaveLength(1)
    const removed = applyChange(starred, { type: 'trash', ids })
    expect(project(removed, 'Trash', '', '')).toHaveLength(1)
    expect(project(removed, 'Starred', 'rec-' + ids[0], '')).toHaveLength(0)
    expect(() =>
      applyChange(removed, { type: 'save', id: ids[0], fields: { ...defaults, title: 'Rename' } })
    ).toThrow()
    const restored = applyChange(removed, { type: 'restore', ids })
    expect(project(restored, 'Starred', 'rec-' + ids[0], '')).toHaveLength(1)
  })
  it('blocks duplicate names, whitespace and out-of-range estimates', () => {
    for (const fields of [
      { title: seed[0].title.toUpperCase() },
      { title: '  ' },
      { title: 'Pilot', estimate: 101 },
      { title: 'Pilot', estimate: 0.5 },
    ]) {
      expect(() =>
        applyChange(seed, { type: 'save', fields: { ...defaults, ...fields } })
      ).toThrow()
    }
  })
  it('recovers from invalid storage and reads valid data', () => {
    sessionStorage.setItem(storageKey, 'bad json')
    expect(readRecords()).toEqual(seed)
    sessionStorage.setItem(storageKey, JSON.stringify(seed.slice(0, 2)))
    expect(readRecords()).toHaveLength(2)
  })
})
function visit(url = '/records') {
  const router = createMemoryRouter([{ path: '/records/:id?/:action?', element: <Workspace /> }], {
    initialEntries: [url],
  })
  render(<RouterProvider router={router} />)
  return userEvent.setup()
}
describe('Record workspace', () => {
  it('preserves the status and query while switching views', async () => {
    const user = visit('/records?q=1041&phase=In+progress')
    for (const view of ['Grid', 'List', 'Table']) {
      await user.click(screen.getByRole('button', { name: view + ' view' }))
      expect(screen.getByRole('link', { name: seed[0].title })).toBeVisible()
      expect(screen.getByLabelText('Search records')).toHaveValue('1041')
      expect(screen.getByLabelText('Filter status')).toHaveValue('In progress')
    }
  })
  it('keeps selection across pages and clears it on search', async () => {
    const user = visit()
    await user.click(screen.getByLabelText('Select this page'))
    await user.click(screen.getByLabelText('Next page'))
    await user.click(screen.getByLabelText('Select ' + seed[7].title))
    expect(screen.getByText('8 selected')).toBeVisible()
    await user.type(screen.getByLabelText('Search records'), 'x')
    expect(screen.queryByText('Clear selection')).toBeNull()
  })
  it('supports direct detail links and keyboard navigation', async () => {
    const user = visit('/records/1041')
    const tabs = within(screen.getByRole('tablist'))
    await user.click(tabs.getByText('Overview'))
    await user.keyboard('{ArrowRight}')
    expect(tabs.getByText('Related')).toHaveFocus()
    expect(screen.getByRole('tabpanel').querySelector('a')).toBeTruthy()
    await user.keyboard('{End}')
    expect(tabs.getByText('Activity')).toHaveAttribute('aria-selected', 'true')
  })
  it('recovers from a missing record', async () => {
    const user = visit('/records/999')
    await user.click(screen.getByText('Resume workspace'))
    expect(screen.getByRole('table')).toBeVisible()
  })
  it('supports prefilling, masking and multi-select', async () => {
    const user = visit('/records/1041/edit')
    expect(screen.getByLabelText('Record title')).toHaveValue(seed[0].title)
    const save = screen.getByText('Save changes')
    expect(save).toBeDisabled()
    const ref = screen.getByLabelText('Reference (optional)')
    await user.type(ref, '12a34')
    expect(save).toBeDisabled()
    await user.type(ref, '5678')
    expect(ref).toHaveValue('123-456')
    expect(save).toBeEnabled()
    await user.click(screen.getByLabelText('Choose labels'))
    await user.click(screen.getByText('Internal'))
    await user.keyboard('{Escape}')
    expect(screen.getByLabelText('Choose labels')).toHaveFocus()
    await user.click(screen.getByLabelText('Remove Internal'))
    expect(screen.queryByLabelText('Remove Internal')).toBeNull()
  })
})
