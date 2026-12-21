import { DashboardPage } from "@/features/dashboard/dashboard-page"
import { CustomerBookings } from "@/features/bookings/customer-bookings"

export const metadata = { title: "My Bookings | CaterPro" }

export default function CustomerBookingsPage() {
  return (
    <DashboardPage role="CUSTOMER">
      <CustomerBookings />
    </DashboardPage>
  )
}
