export type Department = {
  id: number
  name: string
  code: string
  description: string | null
  is_active: boolean
  created_at: string
}

export type Patient = {
  id: number
  name: string
  age: number
  gender: string
  phone: string
  created_at: string
}

export type Token = {
  id: number
  token_number: string
  patient_id: number
  department_id: number
  status: "waiting" | "serving" | "completed" | "skipped" | "cancelled"
  priority: "normal" | "emergency"
  queue_position: number
  estimated_wait_minutes: number
  issued_at: string
  called_at: string | null
  completed_at: string | null
  patient: Patient
  department: Department
}

export type DailyReport = {
  total_patients: number
  waiting: number
  serving: number
  completed: number
  skipped: number
  cancelled: number
  emergency: number
  average_wait_minutes: number
}

export type DepartmentReport = {
  department_id: number
  department_name: string
  department_code: string
  total_tokens: number
  waiting: number
  serving: number
  completed: number
  skipped: number
  cancelled: number
  emergency: number
}

export type DisplayToken = {
  token_id: number
  token_number: string
  department_id: number
  department_name: string
  department_code: string
  patient_name: string
  status: string
  priority: string
  queue_position: number
}

export type DepartmentDisplayStatus = {
  department_id: number
  department_name: string
  department_code: string
  current_token: string | null
  waiting_count: number
  next_tokens: string[]
}

export type DisplayResponse = {
  currently_serving: DisplayToken[]
  upcoming_tokens: DisplayToken[]
  departments: DepartmentDisplayStatus[]
}