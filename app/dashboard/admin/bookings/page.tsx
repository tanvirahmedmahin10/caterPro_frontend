import { AdminBookings } from "@/features/bookings/admin-bookings"
import { DashboardPage } from "@/features/dashboard/dashboard-page"

export const metadata = { title: "Bookings | CaterPro" }

export default function AdminBookingsPage() {
  return (
    <DashboardPage role="ADMIN">
      <AdminBookings />
    </DashboardPage>
  )
}
