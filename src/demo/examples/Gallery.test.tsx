import { it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, matchRoutes } from 'react-router-dom'
vi.hoisted(() => vi.stubEnv('MODE', 'demo'))
import { router } from '../../router'
import { Gallery, examples } from './Gallery'
import { catalog } from './catalog'
it('keeps all 80 destinations and their usage notes available', () => {
  expect(catalog.map((row) => Number(row.id))).toEqual(Array.from({ length: 80 }, (_, i) => i + 1))
  for (const row of catalog) {
    const matches = matchRoutes(router.routes, row.path)
    expect(matches?.at(-1)?.route.path, row.title).not.toBe('*')
    expect(matches, row.title).toBeTruthy()
    if (!row.hint) {
      expect(row.path).toBe('/ui?example=' + row.id)
      expect(examples.find((e) => e.id === row.id)?.note.length).toBeGreaterThan(20)
    }
  }
})
it('selects the matching example and shows its usage notes', () => {
  render(
    <MemoryRouter initialEntries={['/ui?example=80']}>
      <Gallery />
    </MemoryRouter>
  )
  fireEvent.change(screen.getByLabelText('Find a feature'), { target: { value: '79' } })
  expect(screen.getByText('1 of 80 features')).toBeVisible()
  expect(screen.getByRole('link', { name: '79 API behavior' })).toHaveAttribute(
    'href',
    '/ui?example=79'
  )
  fireEvent.change(screen.getByLabelText('Choose example'), { target: { value: '79' } })
  expect(screen.getByText('Send update')).toBeVisible()
})
