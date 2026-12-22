import "server-only"

type AnalyticsTotals = {
  totalBookings: number
  completedEvents: number
}

export type CustomerAnalytics = AnalyticsTotals & {
  pendingRequests: number
  confirmedBookings: number
  totalAmountPaid: number
  bookingNotifications?: {
    _id: string
    eventName: string
    status: "CONFIRMED" | "REJECTED"
    updatedAt: string
    note?: string
  }[]
  recentBookings: {
    _id: string
    bookingId: string
    packageName: string
    eventDate: string
    bookingStatus: string
    paymentStatus: string
    paymentRecordMissing?: boolean
  }[]
}

export type BusinessAnalytics = AnalyticsTotals & {
  totalPackages: number
  totalRevenueReceived: number
  completedAwaitingPayment: number
  monthlyRevenue: { month: string; amount: number }[]
  bookingStatusDistribution: { status: string; count: number }[]
  popularPackages: {
    packageId: string
    packageName: string
    bookingCount: number
  }[]
}

export type ManagerAnalytics = BusinessAnalytics & {
  confirmedBookings: number
  successfulTransactions: number
}

export type AdminAnalytics = BusinessAnalytics & {
  totalCustomers: number
  totalManagers: number
  bookingsByManager: {
    managerId: string
    managerName: string
    bookingCount: number
  }[]
}

export async function getAnalytics(
  request: (path: string) => Promise<Response>
) {
  const response = await request("/api/v1/analytics/overview")
  if (!response.ok) return null
  const result: {
    data?: CustomerAnalytics | ManagerAnalytics | AdminAnalytics
  } = await response.json()
  return result.data && typeof result.data === "object" ? result.data : null
}
