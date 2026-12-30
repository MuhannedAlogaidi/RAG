import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { router } from '../../router'
import { applyChange, defaults, readRecords, seed } from '../model'
import {
  encodeCsv,
  matchHeaders,
  parseCsv,
  review,
  readCsv,
  mappingIssue,
  recordsCsv,
  sample,
} from './csv'
import { ExportPanel } from './ExportPanel'

vi.hoisted(() => vi.stubEnv('MODE', 'demo'))
afterEach(() => {
  cleanup()
  sessionStorage.clear()
  vi.restoreAllMocks()
})

it('preserves source line numbers, multiline descriptions and escaped quotes', () => {
  const sheet = parseCsv(
    '\uFEFFTitle,Notes\r\n"Paper, 2","A ""quote""\r\nand more"\r\n\r\nReport,\r\n'
  )
  expect(sheet.rows).toEqual([
    { line: 2, cells: ['Paper, 2', 'A "quote"\nand more'] },
    { line: 5, cells: ['Report', ''] },
  ])
})
it('rejects malformed, ambiguous and oversized sheets', () => {
  for (const text of [
    'Title',
    'Title,Title\na,b',
    'Name,\na,b',
    'Name\n"x',
    'Name\n"x"a',
    'Name\na"b',
    'Name\n' + 'A\n'.repeat(501),
    'x,'.repeat(40) + 'y\nz',
  ]) {
    expect(() => parseCsv(text)).toThrow()
  }
  expect(parseCsv('Title\n' + 'A\n'.repeat(500)).rows).toHaveLength(500)
})
it('rejects invalid extensions, size and encoding', async () => {
  for (const file of [
    new File(['name\ntest'], 'name.txt'),
    new File([], 'a.csv'),
    new File([new Uint8Array(1048577)], 'a.csv'),
  ]) {
    await expect(readCsv(file)).rejects.toThrow('1 MB')
  }
  await expect(readCsv(new File([new Uint8Array([255, 254])], 'a.csv'))).rejects.toThrow('UTF-8')
})
it('requires a unique title mapping and normalizes references and known values', () => {
  const map = matchHeaders(['Item', 'Notes'])
  expect(mappingIssue(map)).toMatch(/title/)
  expect(mappingIssue({ ...map, title: 1 })).toMatch(/only once/)
  const sheet = parseCsv('Title,Team,Labels,Ref\nOne,research,internal|Internal,012345')
  expect(review(sheet, matchHeaders(sheet.headers), [])[0]).toEqual({
    line: 2,
    fields: {
      ...defaults,
      title: 'One',
      group: 'Research',
      tags: ['Internal'],
      reference: '012-345',
    },
    issues: [],
  })
})
it('checks for duplicates in the batch and trash and reports all field issues', () => {
  const sheet = parseCsv(
    'Title,Team,Status,Hours,Labels,Ref\nOne,,,,,\n ONE ,,,,,\nTwo,,,,,\nThree,Other,Unknown,2.5,typo,10\nFour'
  )
  const rows = review(sheet, matchHeaders(sheet.headers), [
    { ...seed[0], title: 'Two', deleted: true },
  ])
  expect(rows.map((r) => r.issues.length)).toEqual([0, 1, 1, 5, 1])
  expect(rows[4].issues[0]).toMatch(/columns/)
})
it('checks every row again on save and leaves existing rows intact on failure', () => {
  const sheet = parseCsv(sample)
  const records = review(sheet, matchHeaders(sheet.headers), seed).map((r) => r.fields)
  const rows = applyChange(seed, { type: 'import', records })
  expect(rows.slice(3)).toEqual(seed)
  expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length)
  expect(() =>
    applyChange(rows, { type: 'import', records: [{ ...defaults, title: 'New' }, records[2]] })
  ).toThrow(/Duplicate/)
  expect(rows.some((r) => r.title === 'New')).toBe(false)
})
it('exports editable columns and protects spreadsheet cells from formulas', () => {
  const sheet = parseCsv(recordsCsv(seed))
  expect(review(sheet, matchHeaders(sheet.headers), []).map((r) => r.issues)).toEqual(
    seed.map(() => [])
  )
  const csv = encodeCsv([
    ['Title', 'Notes'],
    ['=2+2', '  @SUM(A1)'],
  ])
  expect(parseCsv(csv).rows[0].cells).toEqual(["'=2+2", "'  @SUM(A1)"])
})
it('requires explicit consent before saving only valid rows', async () => {
  const memory = createMemoryRouter(router.routes, { initialEntries: ['/transfer'] })
  render(<RouterProvider router={memory} />)
  const file = new File(['Item,Hours\nHandbook,8\nBroken,0'], 'batch.csv', { type: 'text/csv' })
  fireEvent.change(screen.getByLabelText('CSV file'), { target: { files: [file] } })
  fireEvent.change(await screen.findByLabelText('Map Record title'), { target: { value: '0' } })
  fireEvent.click(screen.getByRole('button', { name: 'Review import' }))
  const confirm = screen.getByRole('button', { name: 'Confirm import (1)' })
  expect(confirm).toBeDisabled()
  fireEvent.click(screen.getByLabelText(/Skip 1 invalid/))
  expect(readRecords()).toEqual(seed)
  fireEvent.click(confirm)
  await screen.findByText('Import complete', {}, { timeout: 3000 })
  expect(readRecords()).toHaveLength(seed.length + 1)
  expect(readRecords()[0]).toMatchObject({ title: 'Handbook', estimate: 8 })
})
it('excludes trash and disables downloads when filtering removes the selection', () => {
  const rows = applyChange(seed, { type: 'trash', ids: [seed[1].id] })
  render(<ExportPanel rows={rows} selection={[seed[0].id, seed[1].id]} />)
  expect(screen.getByText(seed[0].title)).toBeInTheDocument()
  expect(screen.queryByText(seed[1].title)).toBeNull()
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'nothing matches' } })
  expect(screen.getByRole('button', { name: 'Download CSV' })).toBeDisabled()
  expect(screen.getByRole('button', { name: 'Download PDF' })).toBeDisabled()
})
