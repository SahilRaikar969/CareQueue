import { apiClient } from "@/api/client"
import type { Department, Token } from "@/types"

export type GenerateTokenPayload = {
  department_id: number
  patient: {
    name: string
    age: number
    gender: string
    phone: string
  }
}

export async function getDepartments() {
  const response = await apiClient.get<Department[]>("/departments")
  return response.data
}

export async function generateToken(payload: GenerateTokenPayload) {
  const response = await apiClient.post<Token>("/tokens/generate", payload)
  return response.data
}