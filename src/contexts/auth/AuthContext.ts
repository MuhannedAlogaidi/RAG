// Auth context
import { createContext, useContext } from 'react'
import type { Session } from '../../services/auth/session'

export type AuthUser = Session['user']

export type AuthContextValue = {
  session: Session
  user: AuthUser
  login: (name: string) => void
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
