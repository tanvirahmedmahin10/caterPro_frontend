import { DashboardPage } from "@/features/dashboard/dashboard-page"
import { PaymentHistory } from "@/features/payments/payment-history"

export const metadata = { title: "Payment History | CaterPro" }

export default function CustomerPaymentsPage() {
  return (
    <DashboardPage role="CUSTOMER">
      <PaymentHistory role="CUSTOMER" />
    </DashboardPage>
  )
}
