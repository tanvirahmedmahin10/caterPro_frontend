import { CateringChat } from "@/features/chat/catering-chat"
import { DashboardPage } from "@/features/dashboard/dashboard-page"

export const metadata = { title: "CaterPro Assistant | CaterPro" }

export default function AdminChatPage() {
  return (
    <DashboardPage role="ADMIN">
      <CateringChat role="ADMIN" />
    </DashboardPage>
  )
}
