import { expect, it, vi } from 'vitest'

it('waits for a shared session before app navigation and checks again across pages', async () => {
  vi.stubEnv('VITE_SESSION_PATH', '/session')
  let reply!: (response: Response) => void
  const first = new Promise<Response>((resolve) => {
    reply = resolve
  })
  const read = vi
    .fn()
    .mockReturnValueOnce(first)
    .mockResolvedValueOnce(new Response(null, { status: 401 }))
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
  vi.stubGlobal('fetch', read)
  const { router } = await import('../../router')
  const { browserSession } = await import('../../services/auth/session')
  try {
    const navigation = router.navigate('/app/profile')
    await vi.waitFor(() => expect(read).toHaveBeenCalledTimes(1))
    const shared = browserSession.resolve()
    expect(browserSession.getSnapshot().status).toBe('checking')
    expect(router.state.location.pathname).toBe('/')
    reply(
      Response.json({
        user: { id: 'u1', name: 'Alex' },
        roles: ['user'],
        expiresAt: '2099-01-01T00:00:00.000Z',
      })
    )
    await navigation
    expect(await shared).toBe(browserSession.getSnapshot())
    expect(browserSession.getSnapshot().status).toBe('authenticated')
    expect(read).toHaveBeenCalledTimes(1)
    expect(router.state.location.pathname).toBe('/app/profile')
    expect(Object.values(router.state.loaderData)).toEqual([null])

    await router.navigate('/app/settings')
    expect(router.state.location.pathname).toBe('/auth/login')
    expect(router.state.location.search).toBe('?returnTo=%2Fapp%2Fsettings')
    expect(browserSession.getSnapshot()).toEqual({ status: 'guest', user: null })
    await router.navigate('/admin/users')
    expect(browserSession.getSnapshot()).toEqual({ status: 'unavailable', user: null })
    await router.navigate('/about')
    expect(read).toHaveBeenCalledTimes(3)
  } finally {
    browserSession.logout()
    router.dispose()
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  }
})
