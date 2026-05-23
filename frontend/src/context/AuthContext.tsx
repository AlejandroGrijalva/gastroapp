import { createContext, useContext, useState, useEffect } from "react"
import type { ReactNode } from "react"
import type { AuthUser, Restaurant } from "../types"

interface AuthContextType {
  user: AuthUser | null
  restaurant: Restaurant | null
  login: (user: AuthUser, restaurant: Restaurant, token?: string) => void
  logout: () => void
  needsPasswordChange: boolean
  markPasswordChanged: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const stored = localStorage.getItem("gastro_user")
    return stored ? JSON.parse(stored) : null
  })

  const [restaurant, setRestaurant] = useState<Restaurant | null>(() => {
    const stored = localStorage.getItem("gastro_restaurant")
    return stored ? JSON.parse(stored) : null
  })

  // Workers need to change password on first login (flag stored separately)
  const [needsPasswordChange, setNeedsPasswordChange] = useState(() => {
    return localStorage.getItem("gastro_needs_pw_change") === "true"
  })

  const login = (u: AuthUser, r: Restaurant, token?: string) => {
    setUser(u)
    setRestaurant(r)
    localStorage.setItem("gastro_user", JSON.stringify(u))
    localStorage.setItem("gastro_restaurant", JSON.stringify(r))
    if (token) localStorage.setItem("token", token)
    // Staff (waiter/kitchen) always prompted to change password on login
    if (u.role !== "admin") {
      setNeedsPasswordChange(true)
      localStorage.setItem("gastro_needs_pw_change", "true")
    }
  }

  const logout = () => {
    setUser(null)
    setRestaurant(null)
    localStorage.removeItem("gastro_user")
    localStorage.removeItem("gastro_restaurant")
    localStorage.removeItem("gastro_needs_pw_change")
    localStorage.removeItem("token")
  }

  const markPasswordChanged = () => {
    setNeedsPasswordChange(false)
    localStorage.removeItem("gastro_needs_pw_change")
  }

  return (
    <AuthContext.Provider value={{ user, restaurant, login, logout, needsPasswordChange, markPasswordChanged }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be inside AuthProvider")
  return ctx
}
