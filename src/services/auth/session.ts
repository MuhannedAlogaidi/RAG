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

type CheckResult = Exclude<Session, { status: 'checking' }>

export function createSessionStore() {
  let current: Session = { status: 'guest', user: null }
  const listeners = new Set<() => void>()

  function publish(next: Session) {
    current = next
    listeners.forEach((notify) => notify())
  }

  function subscribe(notify: () => void) {
    listeners.add(notify)
    return () => {
      listeners.delete(notify)
    }
  }

  function beginCheck() {
    const checking = { status: 'checking', user: null } as const
    publish(checking)
    // Logout, account changes and newer checks invalidate this result.
    return (result: CheckResult) => {
      if (current === checking) publish(result)
    }
  }

  function login(name: string) {
    // Existing local demo only. No server session or privileges are granted.
    publish({
      status: 'authenticated',
      user: { id: crypto.randomUUID(), name },
      roles: [],
      expiresAt: null,
    })
  }

  function logout() {
    publish({ status: 'guest', user: null })
  }

  return { getSnapshot: () => current, subscribe, beginCheck, login, logout }
}

// One instance for this browser app, available before React mounts.
export const browserSession = createSessionStore()
