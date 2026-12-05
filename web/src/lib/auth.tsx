import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import type { Me, Role } from '@shared/types'
import { api, tokenStore } from './api'
import { FullSpinner } from '../components/ui'

interface AuthState {
  user: Me | null
  loading: boolean
  login: (code: string) => Promise<Me>
  logout: () => void
  refresh: () => Promise<void>
}

const AuthCtx = createContext<AuthState>(null!)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Me | null>(null)
  const [loading, setLoading] = useState(!!tokenStore.get())

  const refresh = useCallback(async () => {
    if (!tokenStore.get()) {
      setUser(null)
      setLoading(false)
      return
    }
    try {
      setUser(await api<Me>('/auth/me'))
    } catch {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
    const onLogout = () => setUser(null)
    window.addEventListener('auth:logout', onLogout)
    return () => window.removeEventListener('auth:logout', onLogout)
  }, [refresh])

  const login = async (code: string) => {
    const r = await api<{ token: string; user: Me }>('/auth/verify', 'POST', { code })
    tokenStore.set(r.token)
    setUser(r.user)
    return r.user
  }

  const logout = () => {
    tokenStore.clear()
    setUser(null)
  }

  return <AuthCtx.Provider value={{ user, loading, login, logout, refresh }}>{children}</AuthCtx.Provider>
}

export const useAuth = () => useContext(AuthCtx)

export const homeFor = (role: Role) =>
  role === 'ADMIN' ? '/admin' : role === 'CENTER_ADMIN' || role === 'TEACHER' ? '/center' : '/app'

export function RequireAuth({ roles, children }: { roles?: Role[]; children: ReactNode }) {
  const { user, loading } = useAuth()
  const loc = useLocation()
  if (loading) return <FullSpinner />
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />
  return <>{children}</>
}

export const ROLE_LABEL: Record<Role, string> = {
  ADMIN: 'Administrator',
  CENTER_ADMIN: 'Markaz admini',
  TEACHER: 'O‘qituvchi',
  STUDENT: 'Talaba',
}
