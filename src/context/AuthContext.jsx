/**
 * AuthContext.jsx — Global Authentication Context
 * Provides login/logout state across the entire app
 */

import React, { createContext, useContext, useState, useEffect } from 'react'
import { findUser, setSession, getSession, clearSession } from '../data/db'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // On mount: restore session from localStorage
  useEffect(() => {
    const session = getSession()
    if (session) setUser(session)
    setLoading(false)
  }, [])

  /** Login: returns { success, error } */
  const login = async (email, password) => {
    try {
      const found = await findUser(email, password)
      if (!found) return { success: false, error: 'Invalid email or password.' }
      setSession(found)
      setUser(found)
      return { success: true, role: found.role }
    } catch (err) {
      return { success: false, error: err.message }
    }
  }

  /** Logout */
  const logout = () => {
    clearSession()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
