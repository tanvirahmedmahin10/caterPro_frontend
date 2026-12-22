import { DashboardPage } from "@/features/dashboard/dashboard-page"
import { PaymentHistory } from "@/features/payments/payment-history"

export const metadata = { title: "Transactions | CaterPro" }

export default function AdminTransactionsPage() {
  return (
    <DashboardPage role="ADMIN">
      <PaymentHistory role="ADMIN" />
    </DashboardPage>
  )
}
