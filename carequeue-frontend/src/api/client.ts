import axios from "axios"

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
})

export function getApiErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail

    if (typeof detail === "string") {
      return detail
    }

    if (Array.isArray(detail) && detail.length > 0) {
      return detail[0]?.msg || "Validation error"
    }

    if (error.code === "ECONNABORTED") {
      return "Request timed out. Please try again."
    }

    if (!error.response) {
      return "Backend server is not reachable."
    }
  }

  return "Something went wrong. Please try again."
}