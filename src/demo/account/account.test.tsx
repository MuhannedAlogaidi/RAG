import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
vi.hoisted(() => vi.stubEnv('MODE', 'demo'))
import { router } from '../../router'
import { browserSession } from '../../services/auth/session'
import { enter, profile, preferences, current, revokeDevice } from '../store'
import {
  samplePassword,
  changePassword,
  prepareEmail,
  changeEmail,
  linkOwner,
  requestLink,
  lookup,
  matches,
  toggleMfa,
} from '../auth/simulation'
import { formatTime } from './model'

afterEach(() => {
  cleanup()
  browserSession.logout()
})
function visit(path: string) {
  const memory = createMemoryRouter(router.routes, { initialEntries: [path] })
  render(<RouterProvider router={memory} />)
  return memory
}
function fill(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}
function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }))
}
it('keeps the new routes protected and restores a verified security destination', async () => {
  const memory = visit('/app/settings/security')
  await screen.findByLabelText('Sample account')
  expect(memory.state.location.pathname).toBe('/auth/login')
  fill('Sample account', 'applicant')
  click('Continue')
  fill('Verification code', screen.getByTestId('demo-code').textContent!)
  click('Verify')
  await screen.findByRole('heading', { name: 'Security' })
  expect(memory.state.location.pathname).toBe('/app/settings/security')
})
it('validates profile changes and carries a selected avatar into the header', async () => {
  enter('applicant')
  visit('/app/profile')
  await screen.findByLabelText('Display name')
  fill('Display name', '   ')
  expect(screen.getByLabelText('Display name')).toHaveAttribute('aria-invalid', 'true')
  expect(() => profile('   ', '')).toThrow()
  fireEvent.change(screen.getByLabelText('Upload image'), {
    target: { files: [new File(['x'], 'test.txt', { type: 'text/plain' })] },
  })
  expect(await screen.findByText(/Choose a readable PNG or JPEG/)).toHaveAttribute('role', 'alert')
  click('Discard edits')
  click('Use Bloom')
  fill('Job title', 'Designer')
  fill('Location', 'New York')
  click('Save profile')
  await screen.findByText('Profile saved.')
  expect(current()).toMatchObject({ avatar: 'Bloom', title: 'Designer', location: 'New York' })
  expect(document.querySelector('header .avatar')).toHaveAttribute('data-art', 'Bloom')
  expect(() => profile('Maya', '', { avatar: 'invalid', title: '', location: '' })).toThrow()
})
it('previews the selected locale and time zone and scopes changes to one account', async () => {
  enter('applicant')
  visit('/app/settings')
  await screen.findByLabelText('Language')
  fill('Language', 'ar-IQ')
  fill('Time zone', 'Asia/Baghdad')
  const time = document.querySelector('time')!
  expect(time.textContent).toBe(formatTime(time.dateTime, 'ar-IQ', 'Asia/Baghdad'))
  click('Save preferences')
  await screen.findByText('Preferences saved.')
  expect(screen.getByRole('navigation', { name: 'إعدادات الحساب' })).toHaveAttribute('dir', 'rtl')
  expect(screen.getByRole('link', { name: 'الأمان' })).toHaveAttribute(
    'href',
    '/app/settings/security'
  )
  expect(current().zone).toBe('Asia/Baghdad')
  expect(() => preferences(true, false, 'en-US', 'Invalid/Zone')).toThrow()
  cleanup()
  enter('reviewer')
  expect(current().zone).toBe('America/New_York')
})
it('requires a matching current password and single-use confirmation tied to the email owner', () => {
  enter('lee')
  expect(() => prepareEmail('maya@example.test', samplePassword)).toThrow()
  expect(() => prepareEmail('new@example.org', samplePassword)).toThrow()
  expect(() => prepareEmail('new@example.test', 'bad')).toThrow()
  const link = requestLink(current())
  const pending = prepareEmail('new@example.test', samplePassword)
  expect(() => changeEmail(pending, 'bad')).toThrow()
  expect(current().email).toBe('lee@example.test')
  enter('reviewer')
  expect(() => changeEmail(pending, pending.code.code)).toThrow()
  enter('lee')
  changeEmail(pending, pending.code.code)
  expect(() => changeEmail(pending, pending.code.code)).toThrow()
  expect(lookup('lee@example.test')).toBeUndefined()
  expect(lookup('new@example.test')?.id).toBe('lee')
  expect(linkOwner(link)).toBeUndefined()
})
it('rejects mismatched passwords, invalidates reset links and ends other sample sessions', () => {
  enter('reviewer')
  const link = requestLink(current())
  expect(() => changePassword('wrong', 'demo-abcd', 'demo-abcd')).toThrow()
  expect(() => changePassword(samplePassword, 'demo-abcd', 'demo-abce')).toThrow()
  expect(() => changePassword(samplePassword, samplePassword, samplePassword)).toThrow()
  expect(() => changePassword(samplePassword, 'weak', 'weak')).toThrow()
  changePassword(samplePassword, 'demo-abcd', 'demo-abcd')
  expect(matches(current(), 'demo-abcd')).toBe(true)
  expect(matches(current(), samplePassword)).toBe(false)
  expect(current().devices).toHaveLength(0)
  expect(linkOwner(link)).toBeUndefined()
})
it('requires confirmation to revoke a device and shows the action in the activity log', async () => {
  enter('applicant')
  visit('/app/settings/security')
  await screen.findByText('Safari on iPhone')
  click('Revoke Safari on iPhone')
  click('Cancel')
  expect(current().devices).toHaveLength(2)
  click('Revoke Safari on iPhone')
  click('Confirm revoke')
  await screen.findByText('Session revoked.')
  expect(screen.queryByText('Safari on iPhone')).toBeNull()
  expect(screen.getByText('Revoked Safari on iPhone')).toBeVisible()
  expect(() => revokeDevice('current')).toThrow()
  expect(current().devices).toHaveLength(1)
})
it('honors the two-step choice at sign-in and restores the challenge when enabled', async () => {
  enter('applicant')
  expect(() => toggleMfa('bad')).toThrow()
  toggleMfa(samplePassword)
  browserSession.logout()
  visit('/auth/login')
  fill('Sample account', 'applicant')
  click('Continue')
  await screen.findByRole('heading', { name: 'Dashboard' })
  cleanup()
  toggleMfa(samplePassword)
  browserSession.logout()
  visit('/auth/login')
  fill('Sample account', 'applicant')
  click('Continue')
  expect(await screen.findByLabelText('Verification code')).toBeVisible()
  expect(browserSession.getSnapshot().status).toBe('guest')
})
it('applies contrast and accent choices to the signed-in shell', async () => {
  enter('lee')
  visit('/app/settings')
  await screen.findByLabelText('Accent color')
  fill('Accent color', 'Teal')
  fireEvent.click(screen.getByLabelText('High contrast'))
  click('Save preferences')
  await screen.findByText('Preferences saved.')
  expect(document.querySelector('.shell')).toHaveClass('strong-contrast', 'accent-Teal')
})
