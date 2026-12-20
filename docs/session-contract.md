# Shared browser session · RPA-60

The browser app creates one in-memory store before the router mounts. React subscribes through AuthProvider. Loaders read the same store without hooks. A fresh page starts as a guest in the demo. This store belongs to one browser app and must never be shared across server requests.

## States and transitions

| State         | Meaning                                                                      | Next step                                                                                    |
| ------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| checking      | A check is pending. No identity or roles are exposed.                        | Resolve to guest, authenticated or unavailable. A newer check supersedes the previous check. |
| guest         | No current user, including after local logout.                               | Begin a check or use the demo login.                                                         |
| authenticated | A user is present. Only this state carries roles and expiry metadata.        | Recheck, switch accounts or log out.                                                         |
| unavailable   | The check could not establish session status. No stale identity is retained. | Retry with a new check. Keep outages distinct from signed-out users.                         |

```ts
import type { Session } from '../src/services/auth/session'

const examples = [
  { status: 'checking', user: null },
  { status: 'guest', user: null },
  {
    status: 'authenticated',
    user: { id: 'u1', name: 'Alex' },
    roles: ['user'],
    expiresAt: '2030-01-01T00:00:00Z',
  },
  { status: 'unavailable', user: null },
] satisfies Session[]
```

## Using the same snapshot

```tsx
import { browserSession } from '../src/services/auth/session'
import { useAuth } from '../src/contexts'

export function loader() {
  return browserSession.getSnapshot()
}

export function SessionStatus() {
  const { session } = useAuth()
  return <output>{session.status}</output>
}
```

The loader reads once. A component using useAuth subscribes to changes. Revalidate the router when loader data must reflect a change. Never treat old loader data as proof of access. The integration test in src/services/auth/session.test.tsx covers this distinction.

Calling beginCheck() clears the previous identity and returns a completion function. Only the current check can finish, once. Logout, another check or a new login invalidates that function. A missing AuthProvider throws. A null user alone cannot distinguish checking, guest and unavailable.

## Proposed API decisions awaiting owner confirmation

- **Role source** — Accept validated roles from the server session. Confirm role names and casing. Demo login creates a local user with no roles. The API must independently authorize protected operations.
- **Expiry** — Propose a UTC ISO timestamp for expiresAt. The demo uses null because there is no server expiry. Confirm the expiry signal and refresh policy. Treat a confirmed missing or expired session as guest and a failed lookup as unavailable.
- **Logout** — Clear local identity immediately. Confirm the server revocation endpoint and recovery if revocation fails. Local logout alone does not revoke a server session.
- **Invalidation** — Revalidate route data and clear account-specific caches on logout or account change. Confirm the server signal for role changes and cross-tab expiry.

RPA-62 covers initial resolution, concurrent requests and reload behavior. RPA-66 covers server logout and cache cleanup. This contract adds no network calls, persistence, automatic expiry timer or route guards.

[React external store reference](https://react.dev/reference/react/useSyncExternalStore) · [OWASP session management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
