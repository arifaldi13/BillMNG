import { api } from "./client"
import type { ProductCreate, ProductRead } from "../types/api"

export const productsApi = {
  async create(data: ProductCreate): Promise<ProductRead> {
    const response = await api.post<ProductRead>("/products/", data)
    return response.data
  },

  async list(skip = 0, limit = 100, onlyActive = true): Promise<ProductRead[]> {
    const response = await api.get<ProductRead[]>("/products/", {
      params: { skip, limit, only_active: onlyActive },
    })
    return response.data
  },

  async get(productId: string): Promise<ProductRead> {
    const response = await api.get<ProductRead>(`/products/${productId}`)
    return response.data
  },

  async update(productId: string, data: Partial<ProductCreate>): Promise<ProductRead> {
    const response = await api.patch<ProductRead>(`/products/${productId}`, data)
    return response.data
  },
}
