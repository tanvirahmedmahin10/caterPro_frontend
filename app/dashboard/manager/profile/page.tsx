import { DashboardPage } from "@/features/dashboard/dashboard-page"
import { ProfileForm } from "@/features/profile/profile-form"

export const metadata = { title: "Profile | CaterPro" }

export default function ManagerProfilePage() {
  return (
    <DashboardPage role="MANAGER">
      <ProfileForm role="MANAGER" />
    </DashboardPage>
  )
}
