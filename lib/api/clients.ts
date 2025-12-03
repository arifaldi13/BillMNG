import { api } from "./client"
import type { ClientCreate, ClientRead } from "../types/api"

export const clientsApi = {
  async create(data: ClientCreate): Promise<ClientRead> {
    const response = await api.post<ClientRead>("/clients/", data)
    return response.data
  },

  async list(skip = 0, limit = 100): Promise<ClientRead[]> {
    const response = await api.get<ClientRead[]>("/clients/", {
      params: { skip, limit },
    })
    return response.data
  },

  async get(clientId: string): Promise<ClientRead> {
    const response = await api.get<ClientRead>(`/clients/${clientId}`)
    return response.data
  },

  async update(clientId: string, data: Partial<ClientCreate>): Promise<ClientRead> {
    const response = await api.patch<ClientRead>(`/clients/${clientId}`, data)
    return response.data
  },
}
