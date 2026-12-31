import { demoEmail, validEmail } from './email'
import {
  logPasswordReset,
  removeCurrentAccount,
  accounts,
  register,
  simulated,
  current,
  saveSecurityChange,
} from '../store'

// Fictional credentials only. This simulator never contacts a provider or a mail service.
export const samplePassword = 'demo-orbit'
const rememberedKey = 'orbit.demo.rememberedEmail'
const passwords = new Map<string, string>()
const resetLinks = new Map<string, { ticket: string; expires: number }>()
const retries = new Map<string, { left: number; unlock: number }>()
const recovery = new Map<string, string[]>()
const retryLimit = 3
export type Account = ReturnType<typeof accounts>[number]
export { demoEmail, validEmail }
export function lookup(email: string) {
  return accounts().find((p) => demoEmail(p.email) === demoEmail(email))
}
export function passwordProblem(value: string) {
  return value.startsWith('demo-') && value.trim().length >= 8 && value === value.trim()
    ? ''
    : 'Use at least 8 characters starting with demo- and no outer spaces.'
}
export function lastEmail() {
  try {
    const value = localStorage.getItem(rememberedKey) ?? ''
    return validEmail(value) ? value : ''
  } catch {
    return ''
  }
}
export function rememberEmail(email: string) {
  if (!simulated) return false
  try {
    if (validEmail(email)) localStorage.setItem(rememberedKey, demoEmail(email))
    else localStorage.removeItem(rememberedKey)
    return true
  } catch {
    return false
  }
}
export function matches(account: Account, password: string) {
  return simulated && (passwords.get(account.id) ?? samplePassword) === password
}
export function createAccount(name: string, email: string, password: string) {
  if (!validEmail(email) || passwordProblem(password)) throw Error('Use fictional details only.')
  const id = register(name, demoEmail(email))
  passwords.set(id, password)
}
export function requestLink(account: Account, now = Date.now()) {
  if (lookup(account.email)?.status !== 'Active') throw Error('Account unavailable.')
  const ticket = crypto.randomUUID()
  resetLinks.set(account.id, { ticket, expires: now + 5 * 60_000 })
  return ticket
}
export function linkOwner(ticket: string, now = Date.now()) {
  return accounts().find((p) => {
    const link = resetLinks.get(p.id)
    return p.status === 'Active' && link?.ticket === ticket && link.expires > now
  })
}
export function resetPassword(ticket: string, password: string, now = Date.now()) {
  const owner = linkOwner(ticket, now)
  if (!owner || passwordProblem(password) || matches(owner, password)) return false
  passwords.set(owner.id, password)
  logPasswordReset(owner.id)
  resetLinks.delete(owner.id)
  return true
}
function digits() {
  const [n] = crypto.getRandomValues(new Uint32Array(1))
  return String(n % 1000000).padStart(6, '0')
}
export function recoveryCodes(id: string) {
  if (!recovery.has(id)) recovery.set(id, ['A-' + digits(), 'B-' + digits()])
  return recovery.get(id)!
}
export function attempts(key: string, now = Date.now()) {
  const state = retries.get(key)
  return state && (!state.unlock || state.unlock > now) ? state : { left: retryLimit, unlock: 0 }
}
export function challenge(key: string, previous = '', now = Date.now()) {
  let code = digits()
  if (code === previous) code = String((Number(code) + 1) % 1000000).padStart(6, '0')
  return { key, code, expires: now + 120_000, used: false }
}
export function verify(
  current: ReturnType<typeof challenge>,
  input: string,
  alternative = false,
  now = Date.now()
) {
  const { key } = current
  if (current.used) return 'This code has already been used.'
  const { left } = attempts(key, now)
  if (!left) return 'Too many attempts. Wait before trying again.'
  if (!alternative && now >= current.expires) return 'This code expired. Request another code.'
  const value = input.trim().toUpperCase()
  const codes = alternative && key.startsWith('login:') ? recoveryCodes(key) : []
  const valid = alternative ? codes.includes(value) : value === current.code
  if (!valid) {
    retries.set(key, { left: left - 1, unlock: left === 1 ? now + 30_000 : 0 })
    return left === 1
      ? 'Too many attempts. Wait 30 seconds.'
      : 'Incorrect code. You have ' +
          (left - 1) +
          (left === 2 ? ' attempt left.' : ' attempts left.')
  }
  if (alternative)
    recovery.set(
      key,
      codes.filter((code) => code !== value)
    )
  retries.delete(key)
  current.used = true
  return ''
}

function confirmPassword(password: string) {
  const account = current()
  if (!matches(account, password)) throw Error('Check your current demo password.')
  return account
}
export function prepareEmail(email: string, password: string) {
  const account = confirmPassword(password)
  const address = demoEmail(email)
  if (!validEmail(address) || address.length > 120)
    throw Error('Enter a fictional email ending in @example.test.')
  if (lookup(address)) throw Error('That email is already in use.')
  return { address, owner: account.id, code: challenge('email:' + account.id) }
}
export function changeEmail(pending: ReturnType<typeof prepareEmail>, input: string) {
  const account = current()
  if (account.id !== pending.owner || !validEmail(pending.address))
    throw Error('Start the email change again.')
  const error = verify(pending.code, input)
  if (error) throw Error(error)
  saveSecurityChange({ email: pending.address })
  resetLinks.delete(account.id)
  if (lastEmail() === account.email) rememberEmail(pending.address)
}
export function changePassword(password: string, next: string, confirmation: string) {
  const account = confirmPassword(password)
  const issue = passwordProblem(next)
  if (issue || next.length > 64) throw Error(issue || 'Use up to 64 characters.')
  if (next !== confirmation) throw Error('The new passwords do not match.')
  if (password === next) throw Error('Choose a different password.')
  passwords.set(account.id, next)
  resetLinks.delete(account.id)
  saveSecurityChange('password')
}
export function toggleMfa(password: string) {
  const account = confirmPassword(password)
  recovery.delete('login:' + account.id)
  saveSecurityChange({ mfa: !account.mfa })
}

export function deleteDemoAccount(expectedId: string, password: string) {
  const account = confirmPassword(password)
  if (expectedId !== account.id) throw Error('Verify the current account again.')
  removeCurrentAccount(expectedId)
  passwords.delete(expectedId)
  resetLinks.delete(expectedId)
  recovery.delete('login:' + expectedId)
  for (const key of ['login:' + expectedId, 'email:' + expectedId, 'verify:' + account.email])
    retries.delete(key)
  let cleared = true
  if (lastEmail() === account.email) cleared = rememberEmail('')
  try {
    for (const key of Object.keys(sessionStorage)) {
      if (
        key === 'orbit.files.' + expectedId ||
        key === 'orbit.find.' + expectedId ||
        key.startsWith('orbit.wizard.v1.' + expectedId + '.') ||
        key.startsWith('orbit.example.media.' + expectedId + '.') ||
        ['records', 'applications'].some((area) =>
          ['', '.chart'].some(
            (suffix) => key === 'orbit.widgets.' + area + '.' + expectedId + suffix
          )
        )
      )
        sessionStorage.removeItem(key)
    }
  } catch {
    cleared = false
  }
  return cleared
}
