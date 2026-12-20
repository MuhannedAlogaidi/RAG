import React, { useMemo, useSyncExternalStore } from 'react'
import { browserSession } from '../../services/auth/session'
import { AuthContext } from './AuthContext'

type Props = {
  children: React.ReactNode
}

export function AuthProvider({ children }: Readonly<Props>) {
  const session = useSyncExternalStore(browserSession.subscribe, browserSession.getSnapshot)
  const value = useMemo(
    () => ({
      session,
      user: session.user,
      login: browserSession.login,
      logout: browserSession.logout,
    }),
    [session]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
