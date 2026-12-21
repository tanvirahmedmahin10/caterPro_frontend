import { ManagerBookings } from "@/features/bookings/manager-bookings"
import { DashboardPage } from "@/features/dashboard/dashboard-page"

export const metadata = { title: "Events | CaterPro" }

export default function ManagerEventsPage() {
  return (
    <DashboardPage role="MANAGER">
      <ManagerBookings mode="events" />
    </DashboardPage>
  )
}
