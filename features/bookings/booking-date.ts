const calendarDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Dhaka",
})
const eventDateTime = new Intl.DateTimeFormat("en-BD", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Dhaka",
})

export function firstBookingDay() {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000)
  return calendarDate.format(tomorrow)
}

export function formatBookingDate(value: string) {
  return eventDateTime.format(new Date(value))
}

export function formatBookingStatus(status: string) {
  const words = status.toLowerCase().replaceAll("_", " ")
  return words.charAt(0).toUpperCase() + words.slice(1)
}

export function formatPaymentStatus(booking: { paymentStatus: string; paymentRecordMissing?: boolean }) {
  return booking.paymentRecordMissing ? "Payment record missing" : formatBookingStatus(booking.paymentStatus)
}
