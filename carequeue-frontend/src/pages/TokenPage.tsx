import { useEffect, useState } from "react"
import type { FormEvent } from "react"
import toast from "react-hot-toast"
import { QRCodeSVG } from "qrcode.react"
import { Printer, Ticket } from "lucide-react"

import { getApiErrorMessage } from "@/api/client"
import { generateToken, getDepartments } from "@/api/tokens"
import { Button } from "@/components/ui/Button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { Input } from "@/components/ui/Input"
import { Select } from "@/components/ui/Select"
import type { Department, Token } from "@/types"

type FormState = {
  department_id: string
  name: string
  age: string
  gender: string
  phone: string
}

const initialForm: FormState = {
  department_id: "",
  name: "",
  age: "",
  gender: "",
  phone: "",
}

export function TokenPage() {
  const [departments, setDepartments] = useState<Department[]>([])
  const [form, setForm] = useState<FormState>(initialForm)
  const [token, setToken] = useState<Token | null>(null)
  const [loading, setLoading] = useState(false)
  const [departmentsLoading, setDepartmentsLoading] = useState(true)

  useEffect(() => {
    async function loadDepartments() {
      try {
        const data = await getDepartments()
        setDepartments(data)
      } catch (error) {
        toast.error(getApiErrorMessage(error))
      } finally {
        setDepartmentsLoading(false)
      }
    }

    loadDepartments()
  }, [])

  function updateField(field: keyof FormState, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!form.department_id || !form.name || !form.age || !form.gender || !form.phone) {
      toast.error("Please fill all fields")
      return
    }

    if (form.name.trim().length < 2) {
      toast.error("Patient name must be at least 2 characters")
      return
    }

    if (Number(form.age) < 0 || Number(form.age) > 120) {
      toast.error("Age must be between 0 and 120")
      return
    }

    if (form.phone.trim().length < 7) {
      toast.error("Phone number is too short")
      return
    }

    setLoading(true)

    try {
      const generatedToken = await generateToken({
        department_id: Number(form.department_id),
        patient: {
          name: form.name.trim(),
          age: Number(form.age),
          gender: form.gender,
          phone: form.phone.trim(),
        },
      })

      setToken(generatedToken)
      setForm(initialForm)
      toast.success("Token generated successfully")
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  function handlePrint() {
    window.print()
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <p className="text-sm font-semibold text-teal-600">Patient Portal</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
          Generate OPD Token
        </h1>
        <p className="mt-2 text-slate-600">
          Select department and enter patient details to generate a queue token.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
        <Card>
          <CardHeader>
            <CardTitle>Patient Details</CardTitle>
            <CardDescription>
              Fill the form below to create a new OPD token.
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit} className="grid gap-5">
            <Select
              id="department"
              label="Department"
              value={form.department_id}
              onChange={(event) => updateField("department_id", event.target.value)}
              disabled={departmentsLoading}
            >
              <option value="">
                {departmentsLoading ? "Loading departments..." : "Select department"}
              </option>

              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </Select>

            <Input
              id="name"
              label="Patient Name"
              placeholder="Enter full name"
              value={form.name}
              onChange={(event) => updateField("name", event.target.value)}
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                id="age"
                label="Age"
                type="number"
                placeholder="Enter age"
                value={form.age}
                onChange={(event) => updateField("age", event.target.value)}
              />

              <Select
                id="gender"
                label="Gender"
                value={form.gender}
                onChange={(event) => updateField("gender", event.target.value)}
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </Select>
            </div>

            <Input
              id="phone"
              label="Phone Number"
              placeholder="Enter phone number"
              value={form.phone}
              onChange={(event) => updateField("phone", event.target.value)}
            />

            <Button type="submit" disabled={loading}>
              <Ticket className="mr-2 h-5 w-5" />
              {loading ? "Generating..." : "Generate Token"}
            </Button>
          </form>
        </Card>

        <Card className="print:shadow-none">
          <CardHeader>
            <CardTitle>Token Preview</CardTitle>
            <CardDescription>
              Generated token details will appear here.
            </CardDescription>
          </CardHeader>

          {token ? (
            <div className="space-y-5">
              <div className="rounded-3xl bg-slate-950 p-6 text-center text-white">
                <p className="text-sm text-slate-300">Token Number</p>
                <p className="mt-3 text-4xl font-bold">{token.token_number}</p>
                <p className="mt-3 text-sm text-slate-300">
                  {token.department.name}
                </p>
              </div>

              <div className="flex justify-center rounded-3xl border border-slate-100 bg-white p-5">
                <QRCodeSVG
                  value={`CareQueue Token: ${token.token_number}`}
                  size={150}
                />
              </div>

              <div className="grid gap-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Patient</span>
                  <span className="font-semibold text-slate-950">
                    {token.patient.name}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-500">Queue Position</span>
                  <span className="font-semibold text-slate-950">
                    {token.queue_position}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-500">Estimated Wait</span>
                  <span className="font-semibold text-slate-950">
                    {token.estimated_wait_minutes} min
                  </span>
                </div>
              </div>

              <Button variant="outline" className="w-full" onClick={handlePrint}>
                <Printer className="mr-2 h-5 w-5" />
                Print Token
              </Button>
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-200 p-8 text-center">
              <Ticket className="mx-auto h-10 w-10 text-slate-300" />
              <p className="mt-4 text-sm text-slate-500">
                No token generated yet.
              </p>
            </div>
          )}
        </Card>
      </div>
    </main>
  )
}