import { DashboardPage } from "@/features/dashboard/dashboard-page"
import { ProfileForm } from "@/features/profile/profile-form"

export const metadata = { title: "Profile | CaterPro" }

export default function CustomerProfilePage() {
  return (
    <DashboardPage role="CUSTOMER">
      <ProfileForm role="CUSTOMER" />
    </DashboardPage>
  )
}
