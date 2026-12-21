import { ManagerBookings } from "@/features/bookings/manager-bookings"
import { DashboardPage } from "@/features/dashboard/dashboard-page"

export const metadata = { title: "Bookings | CaterPro" }

export default function ManagerBookingsPage() {
  return (
    <DashboardPage role="MANAGER">
      <ManagerBookings mode="bookings" />
    </DashboardPage>
  )
}
