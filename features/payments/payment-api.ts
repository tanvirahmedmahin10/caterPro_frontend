import { requestAuthenticatedData } from "@/lib/authenticated-api"

export const paymentStatuses = [
  "PENDING",
  "PAID",
  "FAILED",
  "REFUNDED",
] as const
export type PaymentStatus = (typeof paymentStatuses)[number]

type Parties = { customerName?: string; managerName?: string }

export type Payment = Parties & {
  _id: string
  bookingId: string
  bookingReference?: string
  packageName?: string
  transactionId: string
  amount: number
  status: PaymentStatus
  method?: string
  createdAt?: string
  paidAt?: string
}

type Page = { page: number; pageSize: number; total: number }

export type PaymentPage = Page & { payments: Payment[] }

export type AwaitingPage = Page & {
  totalAwaiting: number
  totalReceived: number
  successfulTransactions: number
  bookings: (Parties & {
    _id: string
    bookingReference: string
    packageName: string
    totalAmount: number
    completedAt?: string
  })[]
}

const paymentPath = "/api/v1/payments"

export const paymentApi = {
  list(page: number, status: PaymentStatus | "", signal: AbortSignal) {
    const query = new URLSearchParams({ page: String(page) })
    if (status) query.set("status", status)
    return requestAuthenticatedData<PaymentPage>(`${paymentPath}?${query}`, {
      signal,
    })
  },
  detail(id: string, signal: AbortSignal) {
    return requestAuthenticatedData<Payment>(
      `${paymentPath}/${encodeURIComponent(id)}`,
      { signal }
    )
  },
  awaiting(page: number, signal: AbortSignal) {
    return requestAuthenticatedData<AwaitingPage>(
      `${paymentPath}/awaiting?page=${page}`,
      { signal }
    )
  },
}
