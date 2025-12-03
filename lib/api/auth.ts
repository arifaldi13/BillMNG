import { apiClient } from "./client"
import type { LoginRequest, LoginResponse, UserRead } from "../types/api"

// TODO: Mock login - replace with actual backend auth endpoint
export const authApi = {
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    // TODO: Replace this mock with actual API call
    // const response = await api.post<LoginResponse>('/auth/login', credentials);
    // return response.data;

    // Mock implementation for now
    const mockToken = "mock-jwt-token-" + Date.now()
    const mockUser: UserRead = {
      id: "user-1",
      email: credentials.email,
      full_name: "Test User",
      role: credentials.email.includes("admin")
        ? "ADMIN"
        : credentials.email.includes("sales")
          ? "SALES"
          : credentials.email.includes("finance")
            ? "FINANCE"
            : "CLIENT",
      client_id: credentials.email.includes("client") ? "client-1" : null,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ user: mockUser, token: mockToken })
      }, 500)
    })
  },

  async logout() {
    apiClient.clearToken()
  },

  getCurrentUser(): UserRead | null {
    if (typeof window === "undefined") return null
    const userStr = localStorage.getItem("current_user")
    return userStr ? JSON.parse(userStr) : null
  },

  setCurrentUser(user: UserRead) {
    if (typeof window !== "undefined") {
      localStorage.setItem("current_user", JSON.stringify(user))
    }
  },
}
