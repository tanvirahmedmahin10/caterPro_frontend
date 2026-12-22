import { DashboardPage } from "@/features/dashboard/dashboard-page"
import { CustomerBookingDetail } from "@/features/bookings/customer-booking-detail"

export const metadata = { title: "Booking Details | CaterPro" }

export default async function CustomerBookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return (
    <DashboardPage role="CUSTOMER">
      <CustomerBookingDetail key={id} id={id} />
    </DashboardPage>
  )
}
