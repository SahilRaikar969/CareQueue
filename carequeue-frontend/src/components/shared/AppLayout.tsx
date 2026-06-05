import type { ReactNode } from "react"

import { Navbar } from "@/components/shared/Navbar"

type AppLayoutProps = {
  children: ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50 pb-24 md:pb-0 print:bg-white print:pb-0">
      <Navbar />
      <div className="overflow-x-hidden">{children}</div>
    </div>
  )
}