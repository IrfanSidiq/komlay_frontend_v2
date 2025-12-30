"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

export interface User {
  user_id: number
  role: "ADMIN" | "SALES" | "FINANCE" | "PROCUREMENT" | "MANAGER"
  exp: number
}

interface AuthContextType {
  user: User | null
  login: (token: string) => void
  logout: () => void
  isAuthenticated: boolean
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

function decodeToken(token: string): User | null {
  try {
    const parts = token.split(".")
    if (parts.length !== 3) return null
    const payload = JSON.parse(atob(parts[1]))
    return payload as User
  } catch {
    return null
  }
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (token) {
      try {
        const decoded = decodeToken(token)
        if (!decoded || decoded.exp * 1000 < Date.now()) {
          localStorage.removeItem("token")
          setUser(null)
        } else {
          setUser(decoded)
        }
      } catch {
        localStorage.removeItem("token")
        setUser(null)
      }
    }
    setIsLoading(false)
  }, [])

  const login = (token: string) => {
    localStorage.setItem("token", token)
    const decoded = decodeToken(token)
    setUser(decoded)
  }

  const logout = () => {
    localStorage.removeItem("token")
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used within AuthProvider")
  return context
}
