import { DashboardPage } from "@/features/dashboard/dashboard-page"
import { PaymentHistory } from "@/features/payments/payment-history"

export const metadata = { title: "Payments & Revenue | CaterPro" }

export default function ManagerPaymentsPage() {
  return (
    <DashboardPage role="MANAGER">
      <PaymentHistory role="MANAGER" />
    </DashboardPage>
  )
}
