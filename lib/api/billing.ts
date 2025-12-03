import { api } from "./client"
import type { BillingCycleRead, InvoiceUploadRequest } from "../types/api"

export const billingApi = {
  async uploadInvoice(data: InvoiceUploadRequest): Promise<BillingCycleRead> {
    const response = await api.post<BillingCycleRead>("/billing/invoice-upload", data)
    return response.data
  },

  async list(subscriptionId?: string, skip = 0, limit = 100): Promise<BillingCycleRead[]> {
    const response = await api.get<BillingCycleRead[]>("/billing/", {
      params: { subscription_id: subscriptionId, skip, limit },
    })
    return response.data
  },

  async get(billingCycleId: string): Promise<BillingCycleRead> {
    const response = await api.get<BillingCycleRead>(`/billing/${billingCycleId}`)
    return response.data
  },

  // TODO: Extension point for n8n - trigger invoice email
  async triggerInvoiceEmail(billingCycleId: string): Promise<void> {
    // TODO: Call n8n webhook to send invoice email with payment link
    // await axios.post(process.env.N8N_WEBHOOK_INVOICE_EMAIL_URL, { billing_cycle_id: billingCycleId });
    console.log("[n8n Extension Point] Would trigger invoice email workflow for:", billingCycleId)
  },
}
