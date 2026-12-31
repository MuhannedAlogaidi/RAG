import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
vi.hoisted(() => vi.stubEnv('MODE', 'demo'))
import { router } from '../router'
import { browserSession } from '../services/auth/session'
import { enter, changeRole, setStage, register, apply } from './store'

afterEach(() => {
  cleanup()
  browserSession.logout()
})
function open(path: string) {
  const memory = createMemoryRouter(router.routes, { initialEntries: [path] })
  render(<RouterProvider router={memory} />)
}
function fill(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}
async function click(name: RegExp) {
  fireEvent.click(await screen.findByRole('button', { name }))
}
async function verifyCode() {
  const code = await screen.findByTestId('demo-code')
  fill('Verification code', code.textContent!)
  await click(/^Verify$/)
}
async function signIn(id: string) {
  await screen.findByLabelText('Sample account')
  fill('Sample account', id)
  await click(/^Continue$/)
  await verifyCode()
}
function link(name: string) {
  fireEvent.click(screen.getByRole('link', { name }))
}

it('filters opportunities, applies as an applicant and lets an admin review the submission', async () => {
  open('/opportunities')
  fill('Search opportunities', 'nothing')
  await click(/Clear filters/)
  fill('Filter by category', 'Resources')
  fill('Search opportunities', 'Project')
  link('View details')
  link('Choose account →')
  await signIn('applicant')
  fill('About You', 'Sample application')
  await click(/^Continue$/)
  await click(/^Continue$/)
  await click(/Review answers/)
  await click(/Submit Application/)
  await screen.findByText('Application submitted')
  link('Track application →')
  await screen.findByText('Sample application')
  await click(/Sign out/)
  fireEvent.click(screen.getByRole('button', { name: 'Confirm sign out' }))
  await signIn('reviewer')
  link('Admin Users')
  await screen.findByRole('heading', { name: 'Admin Users' })
  const details = screen.getByText('Sample application').closest('details')!
  fireEvent.click(details.querySelector('summary')!)
  fireEvent.change(within(details).getByLabelText('Application status'), {
    target: { value: 'Action required' },
  })
  fireEvent.change(within(details).getByLabelText('Requested changes'), {
    target: { value: 'Please confirm your availability.' },
  })
  fireEvent.click(within(details).getByText('Update status'))
  await screen.findByText('Status updated.')
  fill('Search people', 'Jordan')
  await click(/Make admin/)
  await screen.findByText(/Role updated/)
  await click(/Remove admin/)
  await screen.findByRole('button', { name: 'Make admin' })
  await click(/Sign out/)
  fireEvent.click(screen.getByRole('button', { name: 'Confirm sign out' }))
  await signIn('applicant')
  link('Dashboard')
  const item = (await screen.findByText('Sample application')).closest('details')!
  expect(item).toHaveTextContent('Action required')
  fireEvent.click(item.querySelector('summary')!)
  fireEvent.click(within(item).getByText('Withdraw application'))
  await click(/Confirm withdrawal/)
  await screen.findByText('Application withdrawn.')
}, 12000)

it('registers an isolated account and saves profile and appearance changes', async () => {
  open('/auth/register')
  fill('Full name', 'Rae Moss')
  fill('Email', 'maya@example.test')
  fill('Demo password', 'demo-new-user')
  fireEvent.click(screen.getByLabelText(/I agree/))
  await click(/Create demo account/)
  await screen.findByRole('alert')
  fill('Email', 'rae@example.test')
  await click(/Create demo account/)
  await verifyCode()
  link('Continue to workspace')
  await screen.findByText(/No applications yet/)
  link('Profile')
  await screen.findByLabelText('Display name')
  fill('Display name', 'Rae Jones')
  fill('Short bio', 'Sample bio')
  await click(/Save profile/)
  await screen.findByText('Profile saved.')
  link('Settings')
  fireEvent.click(await screen.findByLabelText('Dark mode'))
  fireEvent.click(screen.getByLabelText('Compact cards'))
  await click(/Save preferences/)
  await screen.findByText('Preferences saved.')
  expect(document.querySelector('.shell')).toHaveClass('dark', 'compact')
  link('Profile')
  await screen.findByDisplayValue('Sample bio')
}, 8000)

it('rejects invalid demo writes and cross-account actions', () => {
  expect(() => enter('missing')).toThrow()
  expect(() => register(' ', 'bad')).toThrow()
  enter('applicant')
  expect(() => changeRole('applicant')).toThrow()
  expect(() => apply('Missing', '', [], '', '')).toThrow()
  expect(() => apply('Community Workshop', '', [], '', '')).toThrow()
  expect(() => setStage('A-101', 'Withdrawn')).toThrow()
  enter('reviewer')
  expect(() => changeRole('reviewer')).toThrow()
})
