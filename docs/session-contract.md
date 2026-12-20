# Shared browser session · RPA-60 and RPA-62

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

## Optional session lookup

The default demo stays in memory. Reloading it starts a guest session. For a development server that supports the proposed contract, set `VITE_SESSION_PATH=/api/session` before starting Vite or building. This path is an example. Do not put credentials in it. Leave it unset until the API owner confirms the endpoint and response format.

The app and admin layout loaders await `browserSession.resolve()` on direct entry, refresh and navigation inside those groups. Public pages do not initiate lookups. Concurrent callers share one pending request. The loader returns null to avoid retaining user details in router data. A future child loader that needs the session must await the same resolver itself. The app loader requires a session for dashboard, profile and settings. The admin routes use the same session loader. The admin layout checks the current role before mounting any child page.

For guests and expired sessions the app loader replaces the current entry with login and a single approved return pathname. Query strings and fragments are discarded. The layout listens for expiry and sign-out while a page is open and hides the outlet during checks. If lookup fails, Retry revalidates the current route without sending the visitor to login. Server authorization is still required on every protected API request.

With the option enabled, the browser sends a same-origin GET using the existing cookie, disables caching, rejects redirects and times out after ten seconds. Demo login is disabled. A new page can recover an active session only if the server recognizes the cookie. No identity or token is saved in Web Storage.

| Response                                                    | Result                                                              |
| ----------------------------------------------------------- | ------------------------------------------------------------------- |
| 200 with a valid active session                             | Keep only the user ID, name, roles and expiry in memory.            |
| 401 or a past expiry                                        | Clear the identity and show guest state.                            |
| Other status, malformed payload, timeout or network failure | Clear the identity and report unavailable. The next lookup retries. |

The proposed 200 body uses a UTC timestamp with seconds and optional three-digit milliseconds.

```json
{
  "user": { "id": "u1", "name": "Alex" },
  "roles": ["user"],
  "expiresAt": "2030-01-01T00:00:00Z"
}
```

The expiry timer clears the in-memory identity. A new check cancels the old timer. Logout drops pending results and suppresses further automatic reads in the current page until a new explicit check. Reloading creates a new store. See the logout recovery rules below. No live backend has been verified.

[React external store reference](https://react.dev/reference/react/useSyncExternalStore) · [OWASP session management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)

## Login and return destinations (RPA-63)

With both paths unset, the login form accepts a display name for an in-memory demo with no roles. Never use the demo as proof of identity. Setting either path disables the demo. Server login requires both paths and a server-issued CSRF token. The following contract is provisional pending API owner confirmation.

- Set `VITE_LOGIN_PATH` and `VITE_SESSION_PATH` to same-origin paths. The server must supply a fresh token in a meta element named `csrf-token`. Never bake tokens into the build.
- POST JSON containing `username` and `password` with the `X-CSRF-Token` header. The server must validate the token and origin, establish a secure session cookie on success and return 401 for invalid credentials. A successful response triggers a session lookup. Only a confirmed active session allows the redirect.
- Use one `returnTo` parameter, for example `/auth/login?returnTo=%2Fapp%2Fprofile`. Exact dashboard, profile and settings paths are allowed. The users page requires the server role `admin`. Missing, duplicate or rejected values use the dashboard. Navigation replaces the login history entry.
- The destination loader checks the session again. Canceling a request or clearing local state cannot revoke a server cookie.

## User management (RPA-65)

Guests visiting `/admin/users` return through login. An authenticated user needs the exact role `admin` from the session. Other users see Access denied with a dashboard link. The admin link and page disappear when the session loses that role. Demo accounts have no roles. Query parameters cannot grant access.

User management is currently a placeholder. Before connecting real data, confirm the role and denial contract with the API owner. Any future data loader must check access itself before fetching. Verify the API independently with sanitized evidence for a missing or expired session (401), a signed-in non-admin (403 without user data) and an authorized administrator (success). Repeat after revoking the role. These server checks remain unverified.

## Sign out and recovery (RPA-66)

The navigation button and AuthProvider call the same sign-out function. It drops the current identity, roles, expiry timer and pending lookup result immediately. The protected outlet unmounts. No separate account-specific query cache exists in this version. Add eviction here before introducing any such cache. The demo needs no server request.

In API mode, set `VITE_LOGOUT_PATH` to the confirmed same-origin endpoint. The proposed contract sends a CSRF-protected POST with an empty JSON object and a ten-second timeout. The server must invalidate the session and expire its cookie. Confirm 204 for successful revocation and 401 for an already absent session. Other responses, missing configuration, redirects and network errors leave sign-out unconfirmed.

On failure, keep the device private and retry once connectivity or server configuration is restored. A non-sensitive `rag.logoutPending` flag in session storage blocks automatic recovery in the same tab after reload until retry succeeds. The flag cannot protect other tabs, closed tabs or browsers with storage disabled. Do not assume a server cookie is invalid until the API confirms it. Before release, verify revocation against the real API and confirm that Back, reload and protected bookmarks require a fresh login.
