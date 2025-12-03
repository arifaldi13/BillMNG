import { api } from "./client"
import type { PaymentCreate, PaymentRead } from "../types/api"

export const paymentsApi = {
  async create(data: PaymentCreate): Promise<PaymentRead> {
    const response = await api.post<PaymentRead>("/payments/", data)
    return response.data
  },

  async get(paymentId: string): Promise<PaymentRead> {
    const response = await api.get<PaymentRead>(`/payments/${paymentId}`)
    return response.data
  },
}
