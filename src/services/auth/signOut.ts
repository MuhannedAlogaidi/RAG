import { authPost } from './authPost'
import { browserSession } from './session'

const marker = 'rag.logoutPending'
type LogoutState = 'idle' | 'pending' | 'failed'
const listeners = new Set<() => void>()
let state: LogoutState = 'idle'

function publish(next: LogoutState) {
  state = next
  listeners.forEach((notify) => notify())
}

export function subscribeLogout(notify: () => void) {
  listeners.add(notify)
  return () => {
    listeners.delete(notify)
  }
}

export function logoutState() {
  return state
}

// Store only a retry flag. Never restore an unconfirmed cookie after a tab reload.
if (import.meta.env.VITE_SESSION_PATH) {
  try {
    if (sessionStorage.getItem(marker)) {
      browserSession.logout()
      state = 'failed'
    }
  } catch {
    // Storage can be disabled. Local sign-out and server revocation still work.
  }
}

function rememberPending(pending: boolean) {
  try {
    if (pending) sessionStorage.setItem(marker, '1')
    else sessionStorage.removeItem(marker)
  } catch {
    // Storage availability must never prevent the server request.
  }
}

export async function signOut() {
  if (state === 'pending') return
  browserSession.logout()
  if (!import.meta.env.VITE_SESSION_PATH) return
  rememberPending(true)
  publish('pending')
  try {
    const response = await authPost(import.meta.env.VITE_LOGOUT_PATH)
    if (![204, 401].includes(response.status)) throw new Error('Revocation unconfirmed')
    rememberPending(false)
    publish('idle')
  } catch {
    publish('failed')
  }
}
