import { Activity, BarChart3, LayoutDashboard, Monitor, Ticket } from "lucide-react"
import { NavLink } from "react-router-dom"

import { cn } from "@/utils/cn"

const links = [
  { label: "Home", path: "/", icon: Activity },
  { label: "Get Token", path: "/token", icon: Ticket },
  { label: "Staff", path: "/staff", icon: LayoutDashboard },
  { label: "Display", path: "/display", icon: Monitor },
  { label: "Reports", path: "/reports", icon: BarChart3 },
]

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        <NavLink to="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-600 text-white">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-bold leading-none text-slate-950">
              CareQueue
            </p>
            <p className="mt-1 text-xs text-slate-500">Smart OPD System</p>
          </div>
        </NavLink>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((link) => {
            const Icon = link.icon

            return (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  cn(
                    "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition",
                    isActive
                      ? "bg-teal-50 text-teal-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-950",
                  )
                }
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </NavLink>
            )
          })}
        </div>
      </nav>
    </header>
  )
}