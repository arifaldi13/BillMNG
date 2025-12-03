import { api } from "./client"
import type { ProvisioningTaskRead } from "../types/api"

export const provisioningApi = {
  async list(
    subscriptionId?: string,
    subscriptionItemId?: string,
    skip = 0,
    limit = 100,
  ): Promise<ProvisioningTaskRead[]> {
    const response = await api.get<ProvisioningTaskRead[]>("/provisioning/", {
      params: {
        subscription_id: subscriptionId,
        subscription_item_id: subscriptionItemId,
        skip,
        limit,
      },
    })
    return response.data
  },

  async updateStatus(
    taskId: string,
    data: {
      status: string
      external_reference?: string
      error_message?: string
    },
  ): Promise<ProvisioningTaskRead> {
    const response = await api.post<ProvisioningTaskRead>(`/provisioning/${taskId}/status`, data)
    return response.data
  },

  // TODO: Extension point for n8n - trigger provisioning workflow
  async triggerProvisioningWorkflow(taskId: string): Promise<void> {
    // TODO: Call n8n webhook to handle GWS/GCP provisioning
    // await axios.post(process.env.N8N_WEBHOOK_PROVISIONING_URL, { task_id: taskId });
    console.log("[n8n Extension Point] Would trigger provisioning workflow for task:", taskId)
  },
}
