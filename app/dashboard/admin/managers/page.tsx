import { DashboardPage } from "@/features/dashboard/dashboard-page"
import { UserDirectory } from "@/features/user-roles/user-directory"

export const metadata = { title: "Managers | CaterPro" }

export default function ManagersPage() {
  return (
    <DashboardPage role="ADMIN">
      <UserDirectory role="MANAGER" />
    </DashboardPage>
  )
}
