import { DashboardPage } from "@/features/dashboard/dashboard-page"

export const metadata = { title: "Admin dashboard | CaterPro" }

export default function AdminDashboard() {
  return <DashboardPage role="ADMIN" />
}
