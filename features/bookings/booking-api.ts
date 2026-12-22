import { requestAuthenticatedData } from "@/lib/authenticated-api"
import type { MenuItem } from "@/features/packages/package-api"

export type BookingRequest = {
  packageId: string
  eventName: string
  eventType: string
  eventDate: string
  eventLocation: string
  guestCount: number
  contactNumber: string
  specialInstructions: string
}

export type CustomerBooking = BookingRequest & {
  _id: string
  bookingId: string
  createdAt?: string
  completedAt?: string
  packageSnapshot: {
    name: string
    description: string
    image: string
    category: string
    minimumGuestCount: number
    menuItems: MenuItem[]
  }
  pricePerPerson: number
  totalAmount: number
  bookingStatus: string
  paymentStatus: string
  paymentRecordMissing?: boolean
  moderationHeld?: boolean
  hasReview?: boolean
  statusHistory?: { status: string; updatedAt: string; note?: string }[]
}

export type ManagerBooking = CustomerBooking & { customerName?: string }

export type BookingIssue = {
  _id: string
  status: "OPEN" | "RESOLVED"
  note: string
  recordedAt: string
  resolution?: string
  resolvedAt?: string
}

export type AdminBooking = ManagerBooking & {
  managerId: string
  managerName?: string
  issues?: BookingIssue[]
  moderationHistory?: { _id: string; action: "HOLD" | "RELEASE"; note: string; recordedAt: string }[]
}

type BookingIssueChange =
  | { action: "REPORT"; note: string }
  | { action: "RESOLVE"; issueId: string; note: string }
  | { action: "HOLD" | "RELEASE"; note: string }

export type ManagerBookingStatus =
  "CONFIRMED" | "REJECTED" | "PREPARATION" | "IN_PROGRESS" | "COMPLETED"

const bookingPath = "/api/v1/bookings"

export const bookingApi = {
  create(input: BookingRequest) {
    return requestAuthenticatedData<CustomerBooking>(bookingPath, {
      method: "POST",
      json: input,
    })
  },

  list(signal: AbortSignal) {
    return requestAuthenticatedData<CustomerBooking[]>(bookingPath, { signal })
  },

  detail(id: string, signal: AbortSignal) {
    return requestAuthenticatedData<CustomerBooking>(
      `${bookingPath}/${encodeURIComponent(id)}`,
      { signal }
    )
  },

  startCheckout(id: string) {
    return requestAuthenticatedData<{ checkoutUrl: string }>(
      `${bookingPath}/${encodeURIComponent(id)}/payments`,
      { method: "POST" }
    )
  },

  submitReview(id: string, input: { rating: number; comment: string }) {
    return requestAuthenticatedData<{ hasReview: boolean }>(
      `${bookingPath}/${encodeURIComponent(id)}/reviews`,
      { method: "POST", json: input }
    )
  },

  listForManager(signal: AbortSignal) {
    return requestAuthenticatedData<ManagerBooking[]>(bookingPath, { signal })
  },

  listForAdmin(query: string, signal: AbortSignal) {
    const path = query ? `${bookingPath}?${query}` : bookingPath
    return requestAuthenticatedData<AdminBooking[]>(path, { signal })
  },

  updateStatus(
    id: string,
    status: ManagerBookingStatus | "CANCELLED",
    reason?: string
  ) {
    return requestAuthenticatedData<CustomerBooking>(
      `${bookingPath}/${encodeURIComponent(id)}/status`,
      { method: "PATCH", json: { status, reason } }
    )
  },

  updateIssue(id: string, input: BookingIssueChange) {
    return requestAuthenticatedData<AdminBooking>(
      `${bookingPath}/${encodeURIComponent(id)}/issue`,
      { method: "PATCH", json: input }
    )
  },
}
