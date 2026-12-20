import type { CheckResult } from './session'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function nonBlank(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function utcTimestamp(value: unknown): value is string {
  if (!nonBlank(value) || !value.endsWith('Z')) return false
  const time = Date.parse(value)
  if (!Number.isFinite(time)) return false
  const iso = new Date(time).toISOString()
  return value === iso || value === iso.replace('.000Z', 'Z')
}

function parseSession(data: unknown): CheckResult {
  if (!isRecord(data) || !isRecord(data.user)) throw new Error('Missing session user')
  const { user, roles, expiresAt } = data
  if (!nonBlank(user.id) || !nonBlank(user.name)) throw new Error('Invalid session user')
  if (!Array.isArray(roles) || !roles.every(nonBlank)) throw new Error('Invalid session roles')
  if (!utcTimestamp(expiresAt)) throw new Error('Invalid session expiry')

  // Copy only the fields in the contract. Never retain the raw response.
  return {
    status: 'authenticated',
    user: { id: user.id, name: user.name },
    roles,
    expiresAt,
  }
}

export async function readSession(path: string): Promise<CheckResult> {
  const url = new URL(path, window.location.origin)
  if (!path.startsWith('/') || url.origin !== window.location.origin) {
    throw new Error('Expected a same-origin session path')
  }

  const response = await fetch(url, {
    mode: 'same-origin',
    credentials: 'same-origin',
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
  })
  if (response.status === 401) return { status: 'guest', user: null }
  if (response.status !== 200) throw new Error('Session lookup failed')
  return parseSession(await response.json())
}
