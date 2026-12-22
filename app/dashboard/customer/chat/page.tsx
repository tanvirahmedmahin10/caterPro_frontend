import { CateringChat } from "@/features/chat/catering-chat"
import { DashboardPage } from "@/features/dashboard/dashboard-page"

export const metadata = { title: "CaterPro Assistant | CaterPro" }

export default function CustomerChatPage() {
  return (
    <DashboardPage role="CUSTOMER">
      <CateringChat role="CUSTOMER" />
    </DashboardPage>
  )
}
