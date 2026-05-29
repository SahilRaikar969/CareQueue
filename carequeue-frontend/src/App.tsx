import { Route, Routes } from "react-router-dom"
import { Toaster } from "react-hot-toast"

import { AppLayout } from "@/components/shared/AppLayout"
import { LandingPage } from "@/pages/LandingPage"
import { NotFoundPage } from "@/pages/NotFoundPage"
import { PublicDisplayPage } from "@/pages/PublicDisplayPage"
import { ReportsPage } from "@/pages/ReportsPage"
import { StaffDashboardPage } from "@/pages/StaffDashboardPage"
import { TokenPage } from "@/pages/TokenPage"

function App() {
  return (
    <>
      <AppLayout>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/token" element={<TokenPage />} />
          <Route path="/staff" element={<StaffDashboardPage />} />
          <Route path="/display" element={<PublicDisplayPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AppLayout>

      <Toaster position="top-right" />
    </>
  )
}

export default App