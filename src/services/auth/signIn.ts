import { readSession } from './readSession'
import { browserSession, type CheckResult } from './session'

const sessionPath = import.meta.env.VITE_SESSION_PATH
const loginPath = import.meta.env.VITE_LOGIN_PATH
export const demoMode = !sessionPath && !loginPath

async function submitCredentials(
  username: string,
  password: string,
  signal: AbortSignal
): Promise<CheckResult> {
  const token = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content
  if (!token || !sessionPath || !loginPath?.startsWith('/') || loginPath.startsWith('//')) {
    throw new Error('Login configuration missing')
  }
  const url = new URL(loginPath, location.origin)
  if (url.origin !== location.origin) throw new Error('Expected same-origin login')
  const response = await fetch(url, {
    method: 'POST',
    mode: 'same-origin',
    credentials: 'same-origin',
    cache: 'no-store',
    redirect: 'error',
    headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': token },
    body: JSON.stringify({ username, password }),
    signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]),
  })
  if (response.status === 401) return { status: 'guest', user: null }
  if (!response.ok) throw new Error('Login unavailable')
  return readSession(sessionPath)
}

export async function signIn(username: string, password: string, signal: AbortSignal) {
  const finish = browserSession.beginCheck()
  const cancel = () => finish({ status: 'guest', user: null })
  signal.addEventListener('abort', cancel)
  try {
    if (!username || (!demoMode && !password)) {
      cancel()
      return 'Fill in all required fields.'
    }
    if (demoMode) {
      browserSession.login(username)
    } else {
      const result = await submitCredentials(username, password, signal)
      finish(result)
      if (result.status === 'guest') return 'Sign-in failed. Check your credentials and try again.'
      if (browserSession.getSnapshot() !== result) return 'Session not confirmed. Please try again.'
    }
    return null
  } catch {
    finish({ status: 'unavailable', user: null })
    return 'Sign-in is unavailable. Please try again later.'
  } finally {
    signal.removeEventListener('abort', cancel)
  }
}
