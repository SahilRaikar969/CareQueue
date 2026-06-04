import { useEffect, useMemo, useState } from "react"
import toast from "react-hot-toast"
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  RefreshCw,
  Users,
} from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { getApiErrorMessage } from "@/api/client"
import { getDailyReport, getDepartmentReports } from "@/api/reports"
import { Button } from "@/components/ui/Button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import type { DailyReport, DepartmentReport } from "@/types"

const pieColors = ["#0f766e", "#2563eb", "#16a34a", "#f59e0b", "#dc2626"]

export function ReportsPage() {
  const [dailyReport, setDailyReport] = useState<DailyReport | null>(null)
  const [departmentReports, setDepartmentReports] = useState<DepartmentReport[]>([])
  const [loading, setLoading] = useState(true)

  async function loadReports() {
    setLoading(true)

    try {
      const [dailyData, departmentData] = await Promise.all([
        getDailyReport(),
        getDepartmentReports(),
      ])

      setDailyReport(dailyData)
      setDepartmentReports(departmentData)
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    async function initializeReports() {
      setLoading(true)

      try {
        const [dailyData, departmentData] = await Promise.all([
          getDailyReport(),
          getDepartmentReports(),
        ])

        setDailyReport(dailyData)
        setDepartmentReports(departmentData)
      } catch (error) {
        toast.error(getApiErrorMessage(error))
      } finally {
        setLoading(false)
      }
    }

    initializeReports()
  }, [])

  const statusChartData = useMemo(() => {
    if (!dailyReport) return []

    return [
      { name: "Waiting", value: dailyReport.waiting },
      { name: "Serving", value: dailyReport.serving },
      { name: "Completed", value: dailyReport.completed },
      { name: "Skipped", value: dailyReport.skipped },
      { name: "Cancelled", value: dailyReport.cancelled },
    ]
  }, [dailyReport])

  const departmentLoadData = departmentReports.map((department) => ({
    name: department.department_code,
    patients: department.total_tokens,
  }))

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-sm font-semibold text-teal-600">Reports</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Daily OPD Reports
          </h1>
          <p className="mt-2 text-slate-600">
            Track patients, emergency cases, department load, and queue activity.
          </p>
        </div>

        <Button onClick={loadReports} disabled={loading} variant="outline">
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <Users className="h-6 w-6 text-teal-600" />
          <p className="mt-3 text-sm text-slate-500">Total Patients</p>
          <p className="text-3xl font-bold text-slate-950">
            {dailyReport?.total_patients ?? 0}
          </p>
        </Card>

        <Card>
          <CheckCircle2 className="h-6 w-6 text-emerald-600" />
          <p className="mt-3 text-sm text-slate-500">Completed</p>
          <p className="text-3xl font-bold text-slate-950">
            {dailyReport?.completed ?? 0}
          </p>
        </Card>

        <Card>
          <AlertTriangle className="h-6 w-6 text-red-600" />
          <p className="mt-3 text-sm text-slate-500">Emergency</p>
          <p className="text-3xl font-bold text-slate-950">
            {dailyReport?.emergency ?? 0}
          </p>
        </Card>

        <Card>
          <Clock className="h-6 w-6 text-blue-600" />
          <p className="mt-3 text-sm text-slate-500">Average Wait</p>
          <p className="text-3xl font-bold text-slate-950">
            {dailyReport?.average_wait_minutes ?? 0}m
          </p>
        </Card>
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Department Load</CardTitle>
            <CardDescription>
              Total tokens generated per department.
            </CardDescription>
          </CardHeader>

          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentLoadData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="patients" radius={[8, 8, 0, 0]} fill="#0f766e" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status Breakdown</CardTitle>
            <CardDescription>
              Current daily token status distribution.
            </CardDescription>
          </CardHeader>

          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusChartData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={110}
                  label
                >
                  {statusChartData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={pieColors[index % pieColors.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Department Breakdown</CardTitle>
          <CardDescription>
            Detailed department-wise queue and token count.
          </CardDescription>
        </CardHeader>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500">
                <th className="py-3 pr-4 font-semibold">Department</th>
                <th className="py-3 pr-4 font-semibold">Total</th>
                <th className="py-3 pr-4 font-semibold">Waiting</th>
                <th className="py-3 pr-4 font-semibold">Serving</th>
                <th className="py-3 pr-4 font-semibold">Completed</th>
                <th className="py-3 pr-4 font-semibold">Skipped</th>
                <th className="py-3 pr-4 font-semibold">Cancelled</th>
                <th className="py-3 pr-4 font-semibold">Emergency</th>
              </tr>
            </thead>

            <tbody>
              {departmentReports.map((department) => (
                <tr
                  key={department.department_id}
                  className="border-b border-slate-100"
                >
                  <td className="py-4 pr-4">
                    <p className="font-bold text-slate-950">
                      {department.department_name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {department.department_code}
                    </p>
                  </td>
                  <td className="py-4 pr-4 font-semibold">
                    {department.total_tokens}
                  </td>
                  <td className="py-4 pr-4">{department.waiting}</td>
                  <td className="py-4 pr-4">{department.serving}</td>
                  <td className="py-4 pr-4">{department.completed}</td>
                  <td className="py-4 pr-4">{department.skipped}</td>
                  <td className="py-4 pr-4">{department.cancelled}</td>
                  <td className="py-4 pr-4">{department.emergency}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {!loading && departmentReports.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              No department report data found.
            </div>
          ) : null}

          {loading ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Loading reports...
            </div>
          ) : null}
        </div>
      </Card>
    </main>
  )
}