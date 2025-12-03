import { api } from "./client"
import type { WalletWithTransactions, WalletTransactionRead } from "../types/api"

export const walletApi = {
  async get(clientId: string): Promise<WalletWithTransactions> {
    const response = await api.get<WalletWithTransactions>(`/wallet/${clientId}`)
    return response.data
  },

  async topup(clientId: string, amount: number): Promise<WalletTransactionRead> {
    const response = await api.post<WalletTransactionRead>(`/wallet/${clientId}/topup`, {
      amount,
    })
    return response.data
  },

  async charge(clientId: string, amount: number, subscriptionId: string): Promise<WalletTransactionRead> {
    const response = await api.post<WalletTransactionRead>(`/wallet/${clientId}/charge`, {
      amount,
      subscription_id: subscriptionId,
    })
    return response.data
  },
}
