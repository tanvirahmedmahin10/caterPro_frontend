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
  statusHistory?: { status: string; updatedAt: string; note?: string }[]
}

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
}
