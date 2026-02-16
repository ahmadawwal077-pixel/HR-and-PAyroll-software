import React, { createContext, useContext, useState } from 'react'

interface AuthCtx {
  user: any | null
  token: string | null
  setAuth: (user: any, token: string) => void
  logout: () => void
}

const AuthContext = createContext<AuthCtx | undefined>(undefined)

export function AuthProvider({ children }: { children: JSX.Element }){
  const [user, setUser] = useState<any>(null)
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'))

  const setAuth = (u: any, t: string) => { setUser(u); setToken(t); localStorage.setItem('token', t) }
  const logout = () => { setUser(null); setToken(null); localStorage.removeItem('token') }

  return <AuthContext.Provider value={{ user, token, setAuth, logout }}>{children}</AuthContext.Provider>
}

export function useAuth(){
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be in AuthProvider')
  return ctx
}
