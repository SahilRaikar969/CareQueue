import type { ReactNode } from "react"

import { Navbar } from "@/components/shared/Navbar"

type AppLayoutProps = {
  children: ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-slate-50 pb-20 md:pb-0 print:bg-white print:pb-0">
      <Navbar />
      {children}
    </div>
  )
}