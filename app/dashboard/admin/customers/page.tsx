import { DashboardPage } from "@/features/dashboard/dashboard-page"
import { UserDirectory } from "@/features/user-roles/user-directory"

export const metadata = { title: "Customers | CaterPro" }

export default function CustomersPage() {
  return (
    <DashboardPage role="ADMIN">
      <UserDirectory role="CUSTOMER" />
    </DashboardPage>
  )
}
