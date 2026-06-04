import { apiClient } from "@/api/client"
import type { DailyReport, DepartmentReport } from "@/types"

export async function getDailyReport() {
  const response = await apiClient.get<DailyReport>("/reports/daily")
  return response.data
}

export async function getDepartmentReports() {
  const response = await apiClient.get<DepartmentReport[]>("/reports/departments")
  return response.data
}