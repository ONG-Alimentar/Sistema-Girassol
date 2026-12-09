import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import * as authApi from '../api/auth.ts'
import type { Credenciais, Usuario } from '../api/auth.ts'
import { setUnauthorizedHandler } from '../api/client.ts'
import { AuthContext } from './auth-context.ts'
import type { AuthValue } from './auth-context.ts'
import { hasPermission } from './permissions.ts'
import type { Permission } from './permissions.ts'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Usuario | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null)
    })
    return () => setUnauthorizedHandler(null)
  }, [])

  useEffect(() => {
    let active = true
    authApi
        .me()
        .then((u) => active && setUser(u))
        .catch(() => active && setUser(null))
        .finally(() => {
          if (active) setLoading(false)
        })
    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (credenciais: Credenciais) => {
    const u = await authApi.login(credenciais)
    setUser(u)
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } finally {
      setUser(null)
    }
  }, [])

  const can = useCallback(
      (required: Permission | Permission[]) => hasPermission(user?.permissions, required),
      [user],
  )

  const value = useMemo<AuthValue>(
      () => ({ user, loading, login, logout, can }),
      [user, loading, login, logout, can],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}