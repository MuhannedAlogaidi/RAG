import { readSession } from './readSession'

export type SessionUser = Readonly<{ id: string; name: string }>

export type Session =
  | { readonly status: 'checking'; readonly user: null }
  | { readonly status: 'guest'; readonly user: null }
  | { readonly status: 'unavailable'; readonly user: null }
  | {
      readonly status: 'authenticated'
      readonly user: SessionUser
      readonly roles: readonly string[]
      readonly expiresAt: string | null
    }

export type CheckResult = Exclude<Session, { status: 'checking' }>

type SessionReader = () => Promise<CheckResult>
const guest = { status: 'guest', user: null } as const
const unavailable = { status: 'unavailable', user: null } as const

export function createSessionStore(read?: SessionReader) {
  let current: Session = guest
  let pending: Promise<Session> | undefined
  let expiryTimer: ReturnType<typeof setTimeout> | undefined
  let signedOut = false
  const listeners = new Set<() => void>()

  function scheduleExpiry(deadline: number) {
    const remaining = deadline - Date.now()
    if (remaining <= 0) {
      publish(guest)
      return
    }
    // Browser timers cannot represent delays longer than a signed 32-bit integer.
    expiryTimer = setTimeout(() => scheduleExpiry(deadline), Math.min(remaining, 2_147_483_647))
  }

  function publish(next: Session, request?: Promise<Session>) {
    clearTimeout(expiryTimer)
    pending = request
    current = next
    if (next.status === 'authenticated' && next.expiresAt !== null) {
      const deadline = Date.parse(next.expiresAt)
      if (!Number.isFinite(deadline)) current = unavailable
      else if (deadline <= Date.now()) current = guest
      else scheduleExpiry(deadline)
    }
    listeners.forEach((notify) => notify())
  }

  function subscribe(notify: () => void) {
    listeners.add(notify)
    return () => {
      listeners.delete(notify)
    }
  }

  function beginCheck() {
    signedOut = false
    const checking = { status: 'checking', user: null } as const
    publish(checking)
    // Logout, account changes and newer checks invalidate this result.
    return (result: CheckResult) => {
      if (current === checking) publish(result)
    }
  }

  function resolve(): Promise<Session> {
    if (pending) return pending
    if (!read || signedOut) return Promise.resolve(current)

    const checking = { status: 'checking', user: null } as const
    const request = Promise.resolve()
      .then(read)
      .catch(() => unavailable)
      .then((result) => {
        if (current === checking) publish(result)
        return current
      })
    publish(checking, request)
    return request
  }

  function login(name: string) {
    if (read) throw new Error('Demo login is disabled with a session API')
    signedOut = false
    // Existing local demo only. No server session or privileges are granted.
    publish({
      status: 'authenticated',
      user: { id: crypto.randomUUID(), name },
      roles: [],
      expiresAt: null,
    })
  }

  function logout() {
    signedOut = true
    publish(guest)
  }

  return { getSnapshot: () => current, subscribe, beginCheck, resolve, login, logout }
}

// One instance for this browser app, available before React mounts.
const path = import.meta.env.VITE_SESSION_PATH
export const browserSession = createSessionStore(path ? () => readSession(path) : undefined)
