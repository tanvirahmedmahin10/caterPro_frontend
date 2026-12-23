import { DashboardPage } from "@/features/dashboard/dashboard-page"
import { ProfileForm } from "@/features/profile/profile-form"

export const metadata = { title: "Profile | CaterPro" }

export default function AdminProfilePage() {
  return (
    <DashboardPage role="ADMIN">
      <ProfileForm role="ADMIN" />
    </DashboardPage>
  )
}
