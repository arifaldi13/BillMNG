"use client"

import { create } from "zustand"
import type { UserRead } from "../types/api"
import { authApi } from "../api/auth"

interface AuthStore {
  user: UserRead | null
  isLoading: boolean
  isAuthenticated: boolean
  initialize: () => void
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

export const useAuth = create<AuthStore>((set) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,

  initialize: () => {
    const user = authApi.getCurrentUser()
    set({ user, isAuthenticated: !!user, isLoading: false })
  },

  login: async (email: string, password: string) => {
    const { user, token } = await authApi.login({ email, password })
    authApi.setCurrentUser(user)
    set({ user, isAuthenticated: true })
  },

  logout: () => {
    authApi.logout()
    set({ user: null, isAuthenticated: false })
  },
}))
