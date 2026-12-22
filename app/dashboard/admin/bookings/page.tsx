import Link from "next/link"
import { AdminBookings } from "@/features/bookings/admin-bookings"
import { DashboardPage } from "@/features/dashboard/dashboard-page"

export const metadata = { title: "Bookings | CaterPro" }

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ managerId?: string | string[] }>
}) {
  const { managerId: rawManagerId } = await searchParams
  const managerId = typeof rawManagerId === "string" && /^[\w-]{1,100}$/.test(rawManagerId)
    ? rawManagerId
    : undefined
  return (
    <DashboardPage role="ADMIN">
      {managerId && (
        <Link href="/dashboard/admin/managers" className="mb-5 inline-block text-sm underline underline-offset-4">
          Back to Managers
        </Link>
      )}
      <AdminBookings key={managerId} managerId={managerId} />
    </DashboardPage>
  )
}
