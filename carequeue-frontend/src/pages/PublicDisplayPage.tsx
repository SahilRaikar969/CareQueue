import { useEffect, useState } from "react"
import toast from "react-hot-toast"
import { Activity, Clock, Monitor, Users } from "lucide-react"

import { getApiErrorMessage } from "@/api/client"
import { getDisplayData } from "@/api/display"
import { Badge } from "@/components/ui/Badge"
import { Card } from "@/components/ui/Card"
import type { DisplayResponse } from "@/types"

export function PublicDisplayPage() {
  const [displayData, setDisplayData] = useState<DisplayResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  async function loadDisplayData() {
    try {
      const data = await getDisplayData()
      setDisplayData(data)
      setLastUpdated(new Date())
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadDisplayData()
    }, 0)

    const intervalId = window.setInterval(() => {
      void loadDisplayData()
    }, 10000)

    return () => {
      window.clearTimeout(timeoutId)
      window.clearInterval(intervalId)
    }
  }, [])
  const mainServingToken = displayData?.currently_serving[0]

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-6 text-white">
      <section className="mx-auto max-w-7xl">
        <header className="mb-6 flex flex-col justify-between gap-4 border-b border-white/10 pb-5 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-teal-500">
              <Monitor className="h-7 w-7" />
            </div>

            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                CareQueue Live Display
              </h1>
              <p className="mt-1 text-slate-400">
                OPD token status updates automatically
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white/10 px-5 py-3 text-right">
            <p className="text-sm text-slate-400">Last Updated</p>
            <p className="text-lg font-bold">
              {lastUpdated ? lastUpdated.toLocaleTimeString() : "--"}
            </p>
          </div>
        </header>

        {loading ? (
          <div className="flex min-h-[70vh] items-center justify-center">
            <p className="text-xl text-slate-400">Loading display...</p>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <section className="rounded-[2rem] border border-white/10 bg-white/10 p-8 shadow-2xl">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.3em] text-teal-300">
                    Now Serving
                  </p>
                  <h2 className="mt-2 text-2xl font-bold">
                    Current OPD Token
                  </h2>
                </div>

                <Activity className="h-10 w-10 text-teal-300" />
              </div>

              {mainServingToken ? (
                <div className="rounded-[2rem] bg-white p-8 text-center text-slate-950">
                  <p className="text-lg font-semibold text-slate-500">
                    {mainServingToken.department_name}
                  </p>

                  <p className="mt-6 text-7xl font-black tracking-tight md:text-8xl">
                    {mainServingToken.token_number}
                  </p>

                  <p className="mt-5 text-xl font-semibold text-slate-700">
                    {mainServingToken.patient_name}
                  </p>

                  <div className="mt-6 flex justify-center">
                    <Badge
                      variant={
                        mainServingToken.priority === "emergency"
                          ? "danger"
                          : "info"
                      }
                      className="text-sm"
                    >
                      {mainServingToken.priority}
                    </Badge>
                  </div>
                </div>
              ) : (
                <div className="rounded-[2rem] border border-dashed border-white/20 p-16 text-center">
                  <p className="text-4xl font-bold text-slate-300">
                    No token currently serving
                  </p>
                </div>
              )}
            </section>

            <section className="rounded-[2rem] border border-white/10 bg-white/10 p-6">
              <div className="mb-5 flex items-center gap-3">
                <Clock className="h-6 w-6 text-teal-300" />
                <h2 className="text-2xl font-bold">Next Tokens</h2>
              </div>

              <div className="space-y-4">
                {displayData?.upcoming_tokens.length ? (
                  displayData.upcoming_tokens.slice(0, 6).map((token) => (
                    <div
                      key={token.token_id}
                      className="rounded-3xl bg-white p-5 text-slate-950"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="text-sm font-semibold text-slate-500">
                            {token.department_name}
                          </p>
                          <p className="mt-1 text-3xl font-black">
                            {token.token_number}
                          </p>
                        </div>

                        <Badge
                          variant={
                            token.priority === "emergency"
                              ? "danger"
                              : "default"
                          }
                        >
                          {token.priority}
                        </Badge>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="rounded-3xl bg-white/10 p-6 text-slate-300">
                    No upcoming tokens
                  </p>
                )}
              </div>
            </section>
          </div>
        )}

        <section className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {displayData?.departments.map((department) => (
            <Card
              key={department.department_id}
              className="border-white/10 bg-white/10 text-white"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-400">
                    {department.department_code}
                  </p>
                  <h3 className="mt-1 text-xl font-bold">
                    {department.department_name}
                  </h3>
                </div>

                <Users className="h-6 w-6 text-teal-300" />
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/10 p-4">
                  <p className="text-xs text-slate-400">Current</p>
                  <p className="mt-2 text-lg font-bold">
                    {department.current_token || "--"}
                  </p>
                </div>

                <div className="rounded-2xl bg-white/10 p-4">
                  <p className="text-xs text-slate-400">Waiting</p>
                  <p className="mt-2 text-lg font-bold">
                    {department.waiting_count}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm text-slate-400">
                Next:{" "}
                {department.next_tokens.length
                  ? department.next_tokens.join(", ")
                  : "None"}
              </p>
            </Card>
          ))}
        </section>
      </section>
    </main>
  )
}