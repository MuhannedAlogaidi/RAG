import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
vi.hoisted(() => vi.stubEnv('MODE', 'demo'))
import { router } from '../../router'
import { browserSession } from '../../services/auth/session'
import {
  attempts,
  challenge,
  linkOwner,
  lookup,
  matches,
  recoveryCodes,
  requestLink,
  resetPassword,
  verify,
} from './simulation'

afterEach(() => {
  cleanup()
  browserSession.logout()
  localStorage.clear()
})
function visit(path = '/auth/login') {
  const memory = createMemoryRouter(router.routes, { initialEntries: [path] })
  render(<RouterProvider router={memory} />)
  return memory
}
function fill(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}
function click(name: string | RegExp) {
  fireEvent.click(screen.getByRole('button', { name }))
}
function verifyShown() {
  fill('Verification code', screen.getByTestId('demo-code').textContent!)
  click('Verify')
}
it('requires fictional details and agreement before creating a verified user', async () => {
  visit('/auth/register')
  fill('Email', 'rejected@invalid.invalid')
  click('Create demo account')
  expect(screen.getAllByRole('alert')).toHaveLength(4)
  fill('Full name', 'Blair Park')
  fill('Email', ' Blair@Example.test ')
  fill('Demo password', 'demo-blair')
  fireEvent.click(screen.getByRole('checkbox'))
  click('Create demo account')
  expect(lookup('blair@example.test')).toBeUndefined()
  expect(browserSession.getSnapshot().status).toBe('guest')
  click('Back to registration')
  expect(screen.getByLabelText('Full name')).toHaveValue('Blair Park')
  click('Create demo account')
  verifyShown()
  expect(await screen.findByText('Email verified')).toBeVisible()
  expect(matches(lookup('blair@example.test')!, 'demo-blair')).toBe(true)
})
it('keeps the session signed out until the latest code succeeds and restores a permitted destination', async () => {
  const memory = visit('/auth/login?returnTo=%2Fapp%2Fprofile')
  fill('Sample account', 'applicant')
  fireEvent.click(screen.getByLabelText('Remember email'))
  click('Continue')
  const old = screen.getByTestId('demo-code').textContent!
  click('Resend code')
  expect(screen.getByTestId('demo-code').textContent).not.toEqual(old)
  fill('Verification code', old)
  click('Verify')
  expect(screen.getByRole('alert')).toHaveTextContent('Incorrect code')
  expect(browserSession.getSnapshot().status).toBe('guest')
  expect(localStorage.length).toBe(0)
  verifyShown()
  await screen.findByRole('heading', { name: 'Profile' })
  expect(memory.state.location.pathname).toBe('/app/profile')
  expect(localStorage.length).toBe(1)
  expect(localStorage.getItem(localStorage.key(0)!)).toBe('maya@example.test')
  click('Sign out')
  fireEvent.click(screen.getByRole('button', { name: 'Confirm sign out' }))
  expect(await screen.findByLabelText('Demo email')).toHaveValue('maya@example.test')
  expect(screen.getByLabelText('Demo password')).toHaveValue('')
  fireEvent.click(screen.getByLabelText('Remember email'))
  expect(localStorage.length).toBe(0)
})
it.each(['Google', 'Microsoft'])(
  'simulates %s, lets users cancel, and routes a verified admin to Users',
  async (provider) => {
    visit()
    click(provider)
    click('Back to login')
    click(provider)
    click(/Sam Rivera/)
    expect(browserSession.getSnapshot().status).toBe('guest')
    verifyShown()
    expect(await screen.findByRole('heading', { name: 'Admin Users' })).toBeVisible()
  }
)
it('rejects incorrect passwords and guards against unexpected redirect targets', async () => {
  const memory = visit('/auth/login?returnTo=https%3A%2F%2Fexample.test')
  fill('Demo email', 'maya@example.test')
  fill('Demo password', 'demo-wrong')
  click('Continue')
  expect(screen.getByRole('alert')).toHaveTextContent('Check your demo')
  fill('Demo password', 'demo-orbit')
  click('Continue')
  verifyShown()
  await screen.findByRole('heading', { name: 'Dashboard' })
  expect(memory.state.location.pathname).toBe('/app/dashboard')
})
it('handles invalid links, checks password confirmation and replaces the demo password once', async () => {
  const memory = visit('/auth/reset/invalid')
  fireEvent.click(screen.getByText('Request another link'))
  await screen.findByLabelText('Demo email')
  fill('Demo email', 'unknown@example.test')
  click('Send demo link')
  expect(screen.getByRole('alert')).toBeVisible()
  fill('Demo email', 'lee@example.test')
  click('Send demo link')
  fireEvent.click(screen.getByText('Open reset link'))
  await screen.findByLabelText('New demo password')
  const ticket = memory.state.location.pathname.split('/').pop()!
  fill('New demo password', 'demo-updated')
  fill('Confirm demo password', 'demo-other')
  click('Update password')
  expect(screen.getByRole('alert')).toHaveTextContent('Passwords must match')
  fill('Confirm demo password', 'demo-updated')
  click('Update password')
  expect(screen.getByText('Password updated')).toBeVisible()
  expect(linkOwner(ticket)).toBeUndefined()
  expect(matches(lookup('lee@example.test')!, 'demo-orbit')).toBe(false)
  expect(matches(lookup('lee@example.test')!, 'demo-updated')).toBe(true)
})
it('invalidates an older reset link and expires its replacement after five minutes', () => {
  const account = lookup('maya@example.test')!
  const first = requestLink(account, 0),
    second = requestLink(account, 10)
  expect(linkOwner(first, 11)).toBeUndefined()
  expect(linkOwner(second, 300009)).toEqual(account)
  expect(resetPassword(second, 'demo-replaced', 300010)).toBe(false)
})
it('expires verification codes and rejects reuse', () => {
  const old = challenge('verify:expiry', '', 0)
  expect(verify(old, old.code, false, 120000)).toMatch(/expired/)
  const fresh = challenge('verify:expiry', old.code, 120001)
  expect(verify(fresh, fresh.code, false, 120002)).toBe('')
  expect(verify(fresh, fresh.code, false, 120003)).toMatch(/already been used/)
})
it('enforces the same cooldown across retries, new challenges and recovery codes', () => {
  const key = 'login:retry'
  const current = challenge(key, '', 0)
  for (let i = 0; i < 3; i++) verify(current, 'incorrect', false, 0)
  expect(attempts(key, 1).left).toBe(0)
  const replacement = challenge(key, current.code, 10)
  expect(verify(replacement, replacement.code, false, 100)).toMatch(/Too many/)
  expect(verify(replacement, recoveryCodes(key)[0], true, 29999)).toMatch(/Too many/)
  expect(verify(replacement, replacement.code, false, 30000)).toBe('')
  expect(attempts(key, 30001).left).toBe(3)
})
it('allows a recovery code once for its own account', () => {
  const key = 'login:backup'
  const code = recoveryCodes(key)[0]
  expect(verify(challenge(key), code, true)).toBe('')
  expect(recoveryCodes(key)).toHaveLength(1)
  expect(verify(challenge(key), code, true)).toMatch(/Incorrect/)
  expect(verify(challenge('verify:email'), code, true)).toMatch(/Incorrect/)
})
