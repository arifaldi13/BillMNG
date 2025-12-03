import { api } from "./client"
import type { QuotationCreateRequest, QuotationRead } from "../types/api"

export const quotationsApi = {
  async create(data: QuotationCreateRequest): Promise<QuotationRead> {
    const response = await api.post<QuotationRead>("/quotations/", data)
    return response.data
  },

  async list(clientId?: string, skip = 0, limit = 100): Promise<QuotationRead[]> {
    const response = await api.get<QuotationRead[]>("/quotations/", {
      params: { client_id: clientId, skip, limit },
    })
    return response.data
  },

  async get(quotationId: string): Promise<QuotationRead> {
    const response = await api.get<QuotationRead>(`/quotations/${quotationId}`)
    return response.data
  },

  async generateCosmic(quotationId: string): Promise<QuotationRead> {
    const response = await api.post<QuotationRead>(`/quotations/${quotationId}/generate-cosmic`)
    return response.data
  },

  async send(quotationId: string): Promise<QuotationRead> {
    const response = await api.post<QuotationRead>(`/quotations/${quotationId}/send`)
    return response.data
  },

  async accept(quotationId: string): Promise<QuotationRead> {
    const response = await api.post<QuotationRead>(`/quotations/${quotationId}/accept`)
    return response.data
  },

  // TODO: Extension point for n8n - send quotation email
  // This would trigger n8n workflow to generate email with LLM and send via Gmail
  async triggerEmailWorkflow(quotationId: string): Promise<void> {
    // TODO: Call n8n webhook
    // await axios.post(process.env.N8N_WEBHOOK_QUOTATION_EMAIL_URL, { quotation_id: quotationId });
    console.log("[n8n Extension Point] Would trigger quotation email workflow for:", quotationId)
  },
}
