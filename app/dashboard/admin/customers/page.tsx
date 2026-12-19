import { DashboardPage } from "@/features/dashboard/dashboard-page"
import { UserDirectory } from "@/features/user-roles/user-directory"

export const metadata = { title: "Users | CaterPro" }

export default function UsersPage() {
  return (
    <DashboardPage role="ADMIN">
      <UserDirectory />
    </DashboardPage>
  )
}
