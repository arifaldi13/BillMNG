import { api } from "./client"
import type { SubscriptionCreate, SubscriptionRead } from "../types/api"

export const subscriptionsApi = {
  async create(data: SubscriptionCreate): Promise<SubscriptionRead> {
    const response = await api.post<SubscriptionRead>("/subscriptions/", data)
    return response.data
  },

  async list(clientId?: string, skip = 0, limit = 100): Promise<SubscriptionRead[]> {
    const response = await api.get<SubscriptionRead[]>("/subscriptions/", {
      params: { client_id: clientId, skip, limit },
    })
    return response.data
  },

  async get(subscriptionId: string): Promise<SubscriptionRead> {
    const response = await api.get<SubscriptionRead>(`/subscriptions/${subscriptionId}`)
    return response.data
  },

  async updateStatus(subscriptionId: string, status: string): Promise<SubscriptionRead> {
    const response = await api.post<SubscriptionRead>(`/subscriptions/${subscriptionId}/status/${status}`)
    return response.data
  },

  async update(subscriptionId: string, data: Partial<SubscriptionCreate>): Promise<SubscriptionRead> {
    const response = await api.patch<SubscriptionRead>(`/subscriptions/${subscriptionId}`, data)
    return response.data
  },
}
