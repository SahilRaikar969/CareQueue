import { ArrowRight, BarChart3, Clock, Monitor, ShieldCheck, Ticket } from "lucide-react"
import { Link } from "react-router-dom"

import { Button } from "@/components/ui/Button"
import { Card } from "@/components/ui/Card"

const features = [
  {
    title: "Instant OPD Tokens",
    description: "Patients can generate department-wise tokens quickly.",
    icon: Ticket,
  },
  {
    title: "Live Queue Control",
    description: "Staff can call, complete, skip, and cancel tokens.",
    icon: Clock,
  },
  {
    title: "Public Display Board",
    description: "Show current and upcoming tokens on hospital screens.",
    icon: Monitor,
  },
  {
    title: "Daily Reports",
    description: "Track patient count, waiting load, and department status.",
    icon: BarChart3,
  },
]

export function LandingPage() {
  return (
    <main>
      <section className="mx-auto grid min-h-[calc(100vh-73px)] max-w-7xl items-center gap-10 px-4 py-12 lg:grid-cols-2">
        <div>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-teal-50 px-4 py-2 text-sm font-semibold text-teal-700">
            <ShieldCheck className="h-4 w-4" />
            Smart healthcare queue management
          </div>

          <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-slate-950 md:text-6xl">
            Manage OPD queues without chaos.
          </h1>

          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
            CareQueue helps hospitals and clinics manage tokens, department
            queues, emergency patients, public display boards, and reports from
            one clean web app.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/token">
              <Button size="lg">
                Get Token
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>

            <Link to="/staff">
              <Button variant="outline" size="lg">
                Staff Dashboard
              </Button>
            </Link>
          </div>
        </div>

        <Card className="relative overflow-hidden p-8">
          <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-teal-100 blur-3xl" />
          <div className="relative">
            <p className="text-sm font-semibold text-slate-500">
              Currently Serving
            </p>
            <div className="mt-4 rounded-3xl bg-slate-950 p-6 text-white">
              <p className="text-sm text-slate-300">General Medicine</p>
              <p className="mt-3 text-6xl font-bold">GM-024</p>
              <p className="mt-4 text-sm text-slate-300">
                Next: GM-025, GM-026, GM-027
              </p>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-teal-50 p-4">
                <p className="text-sm text-teal-700">Waiting</p>
                <p className="mt-2 text-3xl font-bold text-teal-900">18</p>
              </div>

              <div className="rounded-2xl bg-blue-50 p-4">
                <p className="text-sm text-blue-700">Avg Wait</p>
                <p className="mt-2 text-3xl font-bold text-blue-900">12m</p>
              </div>
            </div>
          </div>
        </Card>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-12">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon

            return (
              <Card key={feature.title}>
                <Icon className="h-6 w-6 text-teal-600" />
                <h3 className="mt-4 font-bold text-slate-950">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {feature.description}
                </p>
              </Card>
            )
          })}
        </div>
      </section>
    </main>
  )
}