import { useEffect, useMemo, useState } from "react"
import type { FormEvent } from "react"
import toast from "react-hot-toast"
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  PhoneCall,
  RefreshCw,
  SkipForward,
  Users,
  XCircle,
} from "lucide-react"

import { getApiErrorMessage } from "@/api/client"
import {
  callNextPatient,
  cancelToken,
  completeToken,
  createEmergencyToken,
  getDepartmentQueue,
  skipToken,
} from "@/api/queue"
import { getDepartments } from "@/api/tokens"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { Input } from "@/components/ui/Input"
import { Select } from "@/components/ui/Select"
import type { Department, Token } from "@/types"

type EmergencyForm = {
  name: string
  age: string
  gender: string
  phone: string
}

const initialEmergencyForm: EmergencyForm = {
  name: "",
  age: "",
  gender: "",
  phone: "",
}

function getStatusVariant(status: Token["status"]) {
  if (status === "completed") return "success"
  if (status === "serving") return "info"
  if (status === "skipped") return "warning"
  if (status === "cancelled") return "danger"
  return "default"
}

export function StaffDashboardPage() {
  const [departments, setDepartments] = useState<Department[]>([])
  const [selectedDepartmentId, setSelectedDepartmentId] = useState("")
  const [tokens, setTokens] = useState<Token[]>([])
  const [loading, setLoading] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  const [emergencyForm, setEmergencyForm] =
    useState<EmergencyForm>(initialEmergencyForm)

  const selectedDepartment = departments.find(
    (department) => department.id === Number(selectedDepartmentId),
  )

  const stats = useMemo(() => {
    return {
      total: tokens.length,
      waiting: tokens.filter((token) => token.status === "waiting").length,
      serving: tokens.filter((token) => token.status === "serving").length,
      completed: tokens.filter((token) => token.status === "completed").length,
      skipped: tokens.filter((token) => token.status === "skipped").length,
      emergency: tokens.filter((token) => token.priority === "emergency").length,
    }
  }, [tokens])

  async function loadQueue(departmentId: string) {
    if (!departmentId) return

    setLoading(true)

    try {
      const data = await getDepartmentQueue(Number(departmentId))
      setTokens(data)
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    async function initializeDepartments() {
      try {
        const data = await getDepartments()
        setDepartments(data)

        if (data.length > 0) {
          const firstDepartmentId = String(data[0].id)
          setSelectedDepartmentId(firstDepartmentId)

          const queueData = await getDepartmentQueue(data[0].id)
          setTokens(queueData)
        }
      } catch (error) {
        toast.error(getApiErrorMessage(error))
      }
    }

    initializeDepartments()
  }, [])

  useEffect(() => {
    async function refreshQueue() {
      if (!selectedDepartmentId) return

      setLoading(true)

      try {
        const data = await getDepartmentQueue(Number(selectedDepartmentId))
        setTokens(data)
      } catch (error) {
        toast.error(getApiErrorMessage(error))
      } finally {
        setLoading(false)
      }
    }

    refreshQueue()
  }, [selectedDepartmentId])

  async function handleCallNext() {
    if (!selectedDepartmentId) return

    setActionLoading(true)

    try {
      await callNextPatient(Number(selectedDepartmentId))
      toast.success("Next patient called")
      await loadQueue(selectedDepartmentId)
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    } finally {
      setActionLoading(false)
    }
  }

  async function handleTokenAction(
    tokenId: number,
    action: "complete" | "skip" | "cancel",
  ) {
    setActionLoading(true)

    try {
      if (action === "complete") await completeToken(tokenId)
      if (action === "skip") await skipToken(tokenId)
      if (action === "cancel") await cancelToken(tokenId)

      toast.success(`Token ${action}d`)
      await loadQueue(selectedDepartmentId)
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    } finally {
      setActionLoading(false)
    }
  }

  function updateEmergencyField(field: keyof EmergencyForm, value: string) {
    setEmergencyForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  async function handleEmergencySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (
      !selectedDepartmentId ||
      !emergencyForm.name ||
      !emergencyForm.age ||
      !emergencyForm.gender ||
      !emergencyForm.phone
    ) {
      toast.error("Fill emergency patient details")
      return
    }

    if (emergencyForm.name.trim().length < 2) {
      toast.error("Patient name must be at least 2 characters")
      return
    }

    if (Number(emergencyForm.age) < 0 || Number(emergencyForm.age) > 120) {
      toast.error("Age must be between 0 and 120")
      return
    }

    if (emergencyForm.phone.trim().length < 7) {
      toast.error("Phone number is too short")
      return
    }

    setActionLoading(true)

    try {
      await createEmergencyToken({
        department_id: Number(selectedDepartmentId),
        patient: {
          name: emergencyForm.name.trim(),
          age: Number(emergencyForm.age),
          gender: emergencyForm.gender,
          phone: emergencyForm.phone.trim(),
        },
      })

      setEmergencyForm(initialEmergencyForm)
      toast.success("Emergency token created")
      await loadQueue(selectedDepartmentId)
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 pb-28 md:pb-8">
      <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-sm font-semibold text-teal-600">Staff Portal</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Queue Management Dashboard
          </h1>
          <p className="mt-2 text-slate-600">
            Manage department queues, call patients, and handle emergency tokens.
          </p>
        </div>

        <div className="w-full max-w-sm">
          <Select
            id="department"
            label="Active Department"
            value={selectedDepartmentId}
            onChange={(event) => setSelectedDepartmentId(event.target.value)}
          >
            {departments.map((department) => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card>
          <Users className="h-6 w-6 text-teal-600" />
          <p className="mt-3 text-sm text-slate-500">Total</p>
          <p className="text-3xl font-bold text-slate-950">{stats.total}</p>
        </Card>

        <Card>
          <Clock className="h-6 w-6 text-blue-600" />
          <p className="mt-3 text-sm text-slate-500">Waiting</p>
          <p className="text-3xl font-bold text-slate-950">{stats.waiting}</p>
        </Card>

        <Card>
          <PhoneCall className="h-6 w-6 text-indigo-600" />
          <p className="mt-3 text-sm text-slate-500">Serving</p>
          <p className="text-3xl font-bold text-slate-950">{stats.serving}</p>
        </Card>

        <Card>
          <CheckCircle2 className="h-6 w-6 text-emerald-600" />
          <p className="mt-3 text-sm text-slate-500">Completed</p>
          <p className="text-3xl font-bold text-slate-950">{stats.completed}</p>
        </Card>

        <Card>
          <AlertTriangle className="h-6 w-6 text-red-600" />
          <p className="mt-3 text-sm text-slate-500">Emergency</p>
          <p className="text-3xl font-bold text-slate-950">{stats.emergency}</p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card>
          <CardHeader>
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <CardTitle>
                  {selectedDepartment?.name || "Department Queue"}
                </CardTitle>
                <CardDescription>
                  View and manage all tokens for the selected department.
                </CardDescription>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => loadQueue(selectedDepartmentId)}
                  disabled={loading}
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Refresh
                </Button>

                <Button onClick={handleCallNext} disabled={actionLoading}>
                  <PhoneCall className="mr-2 h-4 w-4" />
                  Call Next
                </Button>
              </div>
            </div>
          </CardHeader>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500">
                  <th className="py-3 pr-4 font-semibold">Token</th>
                  <th className="py-3 pr-4 font-semibold">Patient</th>
                  <th className="py-3 pr-4 font-semibold">Phone</th>
                  <th className="py-3 pr-4 font-semibold">Position</th>
                  <th className="py-3 pr-4 font-semibold">Priority</th>
                  <th className="py-3 pr-4 font-semibold">Status</th>
                  <th className="py-3 pr-4 font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody>
                {tokens.map((token) => (
                  <tr key={token.id} className="border-b border-slate-100">
                    <td className="py-4 pr-4 font-bold text-slate-950">
                      {token.token_number}
                    </td>
                    <td className="py-4 pr-4">
                      <p className="font-semibold text-slate-900">
                        {token.patient.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {token.patient.age} yrs · {token.patient.gender}
                      </p>
                    </td>
                    <td className="py-4 pr-4 text-slate-600">
                      {token.patient.phone}
                    </td>
                    <td className="py-4 pr-4 text-slate-600">
                      {token.queue_position}
                    </td>
                    <td className="py-4 pr-4">
                      <Badge
                        variant={
                          token.priority === "emergency" ? "danger" : "default"
                        }
                      >
                        {token.priority}
                      </Badge>
                    </td>
                    <td className="py-4 pr-4">
                      <Badge variant={getStatusVariant(token.status)}>
                        {token.status}
                      </Badge>
                    </td>
                    <td className="py-4 pr-4">
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={actionLoading || token.status !== "serving"}
                          onClick={() => handleTokenAction(token.id, "complete")}
                        >
                          <CheckCircle2 className="mr-1 h-4 w-4" />
                          Complete
                        </Button>

                        <Button
                          size="sm"
                          variant="outline"
                          disabled={
                            actionLoading ||
                            ["completed", "cancelled"].includes(token.status)
                          }
                          onClick={() => handleTokenAction(token.id, "skip")}
                        >
                          <SkipForward className="mr-1 h-4 w-4" />
                          Skip
                        </Button>

                        <Button
                          size="sm"
                          variant="danger"
                          disabled={
                            actionLoading ||
                            ["completed", "cancelled"].includes(token.status)
                          }
                          onClick={() => handleTokenAction(token.id, "cancel")}
                        >
                          <XCircle className="mr-1 h-4 w-4" />
                          Cancel
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {!loading && tokens.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500">
                No tokens found for this department.
              </div>
            ) : null}

            {loading ? (
              <div className="py-12 text-center text-sm text-slate-500">
                Loading queue...
              </div>
            ) : null}
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Emergency Token</CardTitle>
            <CardDescription>
              Create a priority token for urgent patients.
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleEmergencySubmit} className="grid gap-4">
            <Input
              id="emergency-name"
              label="Patient Name"
              value={emergencyForm.name}
              onChange={(event) =>
                updateEmergencyField("name", event.target.value)
              }
            />

            <Input
              id="emergency-age"
              label="Age"
              type="number"
              value={emergencyForm.age}
              onChange={(event) =>
                updateEmergencyField("age", event.target.value)
              }
            />

            <Select
              id="emergency-gender"
              label="Gender"
              value={emergencyForm.gender}
              onChange={(event) =>
                updateEmergencyField("gender", event.target.value)
              }
            >
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </Select>

            <Input
              id="emergency-phone"
              label="Phone"
              value={emergencyForm.phone}
              onChange={(event) =>
                updateEmergencyField("phone", event.target.value)
              }
            />

            <Button variant="danger" type="submit" disabled={actionLoading}>
              <AlertTriangle className="mr-2 h-5 w-5" />
              Add Emergency
            </Button>
          </form>
        </Card>
      </div>
    </main>
  )
}