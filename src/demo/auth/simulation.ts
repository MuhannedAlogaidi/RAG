import { accounts, register, simulated } from '../store'

// Fictional credentials only. This simulator never contacts a provider or a mail service.
export const samplePassword = 'demo-orbit'
const rememberedKey = 'orbit.demo.rememberedEmail'
const passwords = new Map<string, string>()
const resetLinks = new Map<string, { ticket: string; expires: number }>()
const retries = new Map<string, { left: number; unlock: number }>()
const recovery = new Map<string, string[]>()
const retryLimit = 3
export type Account = ReturnType<typeof accounts>[number]
export function demoEmail(value: string) {
  return value.trim().toLowerCase()
}
export function validEmail(value: string) {
  return /^[a-z0-9][a-z0-9._+-]*@example\.test$/.test(demoEmail(value))
}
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
  if (!simulated) return
  try {
    if (validEmail(email)) localStorage.setItem(rememberedKey, demoEmail(email))
    else localStorage.removeItem(rememberedKey)
  } catch {
    /* Login still works with storage disabled. */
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
  const ticket = crypto.randomUUID()
  resetLinks.set(account.id, { ticket, expires: now + 5 * 60_000 })
  return ticket
}
export function linkOwner(ticket: string, now = Date.now()) {
  return accounts().find((p) => {
    const link = resetLinks.get(p.id)
    return link?.ticket === ticket && link.expires > now
  })
}
export function resetPassword(ticket: string, password: string, now = Date.now()) {
  const owner = linkOwner(ticket, now)
  if (!owner || passwordProblem(password) || matches(owner, password)) return false
  passwords.set(owner.id, password)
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
