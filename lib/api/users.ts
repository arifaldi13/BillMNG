import { api } from "./client"
import type { UserCreate, UserRead } from "../types/api"

export const usersApi = {
  async create(data: UserCreate): Promise<UserRead> {
    const response = await api.post<UserRead>("/users/", data)
    return response.data
  },

  async list(skip = 0, limit = 100): Promise<UserRead[]> {
    const response = await api.get<UserRead[]>("/users/", {
      params: { skip, limit },
    })
    return response.data
  },

  async get(userId: string): Promise<UserRead> {
    const response = await api.get<UserRead>(`/users/${userId}`)
    return response.data
  },

  async update(userId: string, data: Partial<UserCreate>): Promise<UserRead> {
    const response = await api.patch<UserRead>(`/users/${userId}`, data)
    return response.data
  },
}
