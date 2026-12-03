"use client"

import * as React from "react"
import { getToken, setToken, UNAUTHORIZED_EVENT } from "@/lib/api"
import { userApi } from "@/lib/services"
import type { NewUser, User } from "@/lib/types"

interface AuthContextValue {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  signup: (data: NewUser) => Promise<void>
  logout: () => void
}

const AuthContext = React.createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | null>(null)
  const [loading, setLoading] = React.useState(true)

  const logout = React.useCallback(() => {
    setToken(null)
    setUser(null)
  }, [])

  // Al caricamento: se c'è un token salvato recupero il profilo
  React.useEffect(() => {
    const loadProfile = getToken() ? userApi.me() : Promise.resolve(null)
    loadProfile
      .then(setUser)
      .catch(() => setToken(null))
      .finally(() => setLoading(false))
  }, [])

  // Token scaduto / non valido → logout
  React.useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, logout)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, logout)
  }, [logout])

  const login = React.useCallback(async (email: string, password: string) => {
    const { access_token } = await userApi.login({ email, password })
    setToken(access_token)
    setUser(await userApi.me())
  }, [])

  const signup = React.useCallback(
    async (data: NewUser) => {
      await userApi.signup(data)
      await login(data.email, data.password)
    },
    [login]
  )

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = React.useContext(AuthContext)
  if (!ctx) throw new Error("useAuth deve essere usato dentro AuthProvider")
  return ctx
}

/** Restituisce l'utente loggato (da usare solo nelle pagine protette) */
export function useCurrentUser(): User {
  const { user } = useAuth()
  if (!user) throw new Error("Utente non autenticato")
  return user
}
