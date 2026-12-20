import { expect, it, vi } from 'vitest'

it('blocks stale session recovery after a reload until the server confirms logout', async () => {
  vi.stubEnv('VITE_SESSION_PATH', '/session')
  vi.stubEnv('VITE_LOGOUT_PATH', '/logout')
  const token = document.createElement('meta')
  token.name = 'csrf-token'
  token.content = 'test-token'
  const fetcher = vi
    .fn()
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce(new Response(null, { status: 204 }))
  vi.stubGlobal('fetch', fetcher)
  sessionStorage.setItem('rag.logoutPending', '1')
  try {
    const { signOut, logoutState } = await import('./signOut')
    const { browserSession } = await import('./session')
    expect(logoutState()).toBe('failed')
    expect(await browserSession.resolve()).toEqual({ status: 'guest', user: null })
    await signOut()
    expect(fetcher).not.toHaveBeenCalled()
    document.head.append(token)
    await signOut()
    expect(logoutState()).toBe('failed')
    await signOut()
    expect(logoutState()).toBe('idle')
    expect(sessionStorage.getItem('rag.logoutPending')).toBeNull()
  } finally {
    sessionStorage.removeItem('rag.logoutPending')
    token.remove()
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  }
})
