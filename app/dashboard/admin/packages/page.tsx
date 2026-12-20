import { DashboardPage } from "@/features/dashboard/dashboard-page"
import { PackageManagement } from "@/features/packages/package-management"

export const metadata = { title: "Packages | CaterPro" }

export default function AdminPackagesPage() {
  return (
    <DashboardPage role="ADMIN">
      <PackageManagement role="ADMIN" />
    </DashboardPage>
  )
}
