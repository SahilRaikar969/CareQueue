import { apiClient } from "@/api/client"
import type { Token } from "@/types"
import type { GenerateTokenPayload } from "@/api/tokens"

export async function getDepartmentQueue(departmentId: number) {
  const response = await apiClient.get<Token[]>(`/queue/${departmentId}`)
  return response.data
}

export async function callNextPatient(departmentId: number) {
  const response = await apiClient.post<Token>(`/queue/${departmentId}/call-next`)
  return response.data
}

export async function completeToken(tokenId: number) {
  const response = await apiClient.patch<Token>(`/tokens/${tokenId}/complete`)
  return response.data
}

export async function skipToken(tokenId: number) {
  const response = await apiClient.patch<Token>(`/tokens/${tokenId}/skip`)
  return response.data
}

export async function cancelToken(tokenId: number) {
  const response = await apiClient.patch<Token>(`/tokens/${tokenId}/cancel`)
  return response.data
}

export async function createEmergencyToken(payload: GenerateTokenPayload) {
  const response = await apiClient.post<Token>("/tokens/emergency", payload)
  return response.data
}