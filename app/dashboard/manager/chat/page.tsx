import { CateringChat } from "@/features/chat/catering-chat"
import { DashboardPage } from "@/features/dashboard/dashboard-page"

export const metadata = { title: "CaterPro Assistant | CaterPro" }

export default function ManagerChatPage() {
  return (
    <DashboardPage role="MANAGER">
      <CateringChat role="MANAGER" />
    </DashboardPage>
  )
}
