import { apiClient } from "@/api/client"
import type { DisplayResponse } from "@/types"

export async function getDisplayData() {
  const response = await apiClient.get<DisplayResponse>("/display")
  return response.data
}