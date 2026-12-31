import { afterEach, beforeAll, afterAll, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
vi.hoisted(() => vi.stubEnv('MODE', 'demo'))
import { router } from '../../router'
import { browserSession } from '../../services/auth/session'
import { enter } from '../store'
import { readRecords } from '../../records/model'
import { blank, describe, normalize, validate, readDraft, saveDraft } from './model'
import { fileProblem, loadFiles, maxSize, persistFiles, readFile, textContent } from './fileStore'

const dialog = HTMLDialogElement.prototype
const original = { showModal: dialog.showModal, close: dialog.close }
beforeAll(() => {
  dialog.showModal = function () {
    this.open = true
  }
  dialog.close = function () {
    this.open = false
  }
})
afterAll(() => Object.assign(dialog, original))
afterEach(() => {
  cleanup()
  browserSession.logout()
  sessionStorage.clear()
  vi.restoreAllMocks()
})
const guest = 'orbit.wizard.v1.guest.request'
function visit(path = '/forms') {
  const memory = createMemoryRouter(router.routes, { initialEntries: [path] })
  render(<RouterProvider router={memory} />)
}
function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }))
}
function fill(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}
function select(label: string) {
  fireEvent.click(screen.getByLabelText(label))
}
function details() {
  fill('Request title', 'Rehearsal')
  fill('Description', 'Test the latest form')
  click('Continue')
}
it('clears hidden values and their validation on the same change', () => {
  visit()
  click('Continue')
  expect(screen.getByLabelText('Description')).toHaveAttribute('aria-invalid', 'true')
  details()
  select('Team')
  select('Support')
  select('Updates')
  fill('Team name', 'Hidden answer')
  fill('Team size', '1')
  click('Continue')
  expect(screen.getAllByRole('alert')).toHaveLength(2)
  select('Individual')
  select('Support')
  expect(screen.queryByLabelText('Team name')).toBeNull()
  expect(screen.queryByRole('alert')).toBeNull()
  expect(readDraft(guest)?.answers).toMatchObject({
    size: '',
    team: '',
    interests: ['Updates'],
    support: '',
  })
  click('Continue')
  click('Review answers')
  expect(screen.queryByText(/Hidden answer/)).toBeNull()
  expect(screen.getByText('Interests · Updates')).toBeVisible()
})
it('reopens a saved step, supports review edits and saves a single planned record', async () => {
  visit()
  details()
  select('Team')
  fill('Team name', 'Design')
  fill('Team size', '3')
  click('Continue')
  cleanup()
  visit()
  expect(screen.getByText('Draft restored')).toBeVisible()
  click('Review answers')
  click('Edit Details')
  expect(screen.getByLabelText('Request title')).toHaveValue('Rehearsal')
  fill('Request title', 'Updated request')
  click('Continue')
  click('Continue')
  click('Review answers')
  click('Submit request')
  await screen.findByText('Request submitted')
  expect(readDraft(guest)).toBeNull()
  const rows = readRecords().filter((r) => r.title === 'Updated request')
  expect(rows).toHaveLength(1)
  expect(rows[0].notes).toContain('Team · Design (3 people)')
  expect(rows[0].phase).toBe('Planned')
})
it('keeps drafts available after failed submission and supports explicit discard', async () => {
  visit()
  details()
  click('Continue')
  click('Review answers')
  click('Demo tools')
  select('Fail the next save')
  click('Close')
  click('Submit request')
  await screen.findByText(/Simulated request failed/)
  expect(readDraft(guest)?.step).toBe(3)
  click('Discard draft')
  click('Keep draft')
  expect(readDraft(guest)).not.toBeNull()
  click('Discard draft')
  click('Discard answers')
  expect(readDraft(guest)).toBeNull()
  expect(screen.getByLabelText('Request title')).toHaveValue('')
})
it('separates drafts by account and opportunity', () => {
  enter('applicant')
  visit('/applicant?opportunity=Project%20Access')
  fill('About You', 'Only for project access')
  fill('Opportunity', 'Learning Circle')
  expect(screen.getByLabelText('About You')).toHaveValue('')
  fill('Opportunity', 'Project Access')
  expect(screen.getByLabelText('About You')).toHaveValue('Only for project access')
  cleanup()
  enter('lee')
  visit('/applicant?opportunity=Project%20Access')
  expect(screen.getByLabelText('About You')).toHaveValue('')
})
it('checks conditional limits and only describes visible answers', () => {
  const values = {
    ...blank,
    audience: 'Team' as const,
    team: 'Finance',
    size: '2.5',
    support: 'Other',
    interests: ['Support'],
  }
  expect(validate(values, 1, false)).toHaveProperty('size')
  expect(validate({ ...values, size: '100' }, 1, false)).toEqual({})
  expect(validate({ ...values, size: '101' }, 1, false)).toHaveProperty('size')
  const hidden = normalize({ ...values, audience: 'Individual', interests: [] })
  expect(describe(hidden, [])).toEqual(['Individual'])
  expect(validate({ ...blank, email: 'real@invalid.invalid' }, 0, true)).toHaveProperty('email')
})
it('handles invalid drafts and unavailable browser storage', () => {
  sessionStorage.setItem(guest, 'invalid')
  expect(readDraft(guest)).toBeNull()
  sessionStorage.setItem(guest, JSON.stringify({ step: 3, answers: {} }))
  expect(readDraft(guest)).toBeNull()
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw Error('blocked')
  })
  expect(saveDraft(guest, { step: 0, answers: blank })).toBe(false)
  expect(persistFiles('guest', [])).toBe(false)
  visit()
  fill('Request title', 'Still editable')
  expect(screen.getByText(/Draft not saved/)).toBeVisible()
  expect(screen.getByText('Unsaved changes')).toBeVisible()
  expect(window.dispatchEvent(new Event('beforeunload', { cancelable: true }))).toBe(false)
  cleanup()
  expect(window.dispatchEvent(new Event('beforeunload', { cancelable: true }))).toBe(true)
})
it('rejects empty, mismatched, oversize and duplicate files', async () => {
  const file = new File(['Résumé'], 'note.txt', { type: 'text/plain' })
  const saved = await readFile(file)
  expect(textContent(saved)).toBe('Résumé')
  expect(fileProblem(file, [saved])).toMatch(/already/)
  expect(fileProblem(new File([], 'empty.txt', { type: 'text/plain' }), [])).toMatch(/content/)
  expect(fileProblem(new File(['text'], 'wrong.jpg', { type: 'text/plain' }), [])).toMatch(/PNG/)
  expect(
    fileProblem(new File([new Uint8Array(maxSize + 1)], 'big.txt', { type: 'text/plain' }), [])
  ).toMatch(/512 KB/)
  await expect(readFile(new File(['wrong'], 'not.png', { type: 'image/png' }))).rejects.toThrow(
    /image/
  )
})
it('disables moving forward during upload and cancels without storing a file', () => {
  visit()
  details()
  click('Continue')
  click('Try a sample')
  expect(screen.getByRole('progressbar')).toBeVisible()
  expect(screen.getByText('Review answers')).toBeDisabled()
  click('Cancel upload')
  expect(screen.getByText('Review answers')).toBeEnabled()
  expect(loadFiles('guest')).toEqual([])
})
it('uploads and attaches a sample, previews the content and supports deletion', async () => {
  visit()
  details()
  click('Continue')
  click('Try a sample')
  const preview = await screen.findByRole(
    'button',
    { name: 'Preview brief-1.txt' },
    { timeout: 4500 }
  )
  expect(readDraft(guest)?.answers.attachments).toHaveLength(1)
  fireEvent.click(preview)
  const popup = within(screen.getByRole('dialog'))
  expect(popup.getByText(/Orbit · Sample brief/)).toBeVisible()
  expect(popup.getByRole('link')).toHaveAttribute('download', 'brief-1.txt')
  click('Close')
  click('Detach brief-1.txt')
  expect(readDraft(guest)?.answers.attachments).toHaveLength(0)
  click('Attach brief-1.txt')
  click('Delete brief-1.txt')
  click('Cancel')
  expect(loadFiles('guest')).toHaveLength(1)
  click('Delete brief-1.txt')
  click('Delete file')
  expect(loadFiles('guest')).toHaveLength(0)
  expect(readDraft(guest)?.answers.attachments).toHaveLength(0)
}, 8000)
it('separates file libraries and rechecks removed attachments on review', async () => {
  const item = await readFile(new File(['ok'], 'note.txt', { type: 'text/plain' }))
  persistFiles('guest', [item])
  expect(loadFiles('applicant')).toHaveLength(0)
  visit()
  details()
  click('Continue')
  click('Attach note.txt')
  click('Review answers')
  cleanup()
  persistFiles('guest', [])
  visit()
  expect(screen.getByRole('alert')).toHaveTextContent('unavailable')
  click('Submit request')
  expect(screen.getByRole('heading', { name: 'Supporting files' })).toBeVisible()
  expect(readDraft(guest)?.answers.attachments).toHaveLength(0)
})
