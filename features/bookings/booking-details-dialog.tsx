import Image from "next/image"
import type { ReactNode } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { formatPackagePrice } from "@/features/packages/package-price"
import type { CustomerBooking } from "./booking-api"
import { formatBookingDate, formatBookingStatus, formatPaymentStatus } from "./booking-date"

export function BookingDetailsDialog({
  booking,
  customerName,
  managerName,
  onClose,
  children,
}: {
  booking: CustomerBooking
  customerName?: string
  managerName?: string
  onClose: () => void
  children?: ReactNode
}) {
  const item = booking.packageSnapshot
  const details = [
    ...(customerName ? [["Customer", customerName]] : []),
    ...(managerName ? [["Manager", managerName]] : []),
    ["Event name", booking.eventName],
    ["Event type", booking.eventType],
    ["Event date and time (Dhaka)", formatBookingDate(booking.eventDate)],
    ["Event location", booking.eventLocation],
    ["Guests", booking.guestCount],
    ["Contact number", booking.contactNumber],
    ["Category", item.category],
    ["Price per person", formatPackagePrice(booking.pricePerPerson)],
    ["Minimum guests", item.minimumGuestCount],
    ["Total amount", formatPackagePrice(booking.totalAmount)],
    ["Booking status", formatBookingStatus(booking.bookingStatus)],
    ["Payment status", formatPaymentStatus(booking)],
    ...(booking.createdAt
      ? [["Requested on (Dhaka)", formatBookingDate(booking.createdAt)]]
      : []),
    ...(booking.completedAt
      ? [["Completed on (Dhaka)", formatBookingDate(booking.completedAt)]]
      : []),
  ]

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-5 sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="wrap-anywhere">{item.name}</DialogTitle>
          <DialogDescription className="wrap-anywhere">
            Booking {booking.bookingId}
          </DialogDescription>
        </DialogHeader>
        <Image
          src={item.image}
          alt=""
          width={520}
          height={220}
          unoptimized
          className="max-h-44 w-full rounded-lg bg-muted object-cover"
        />
        <p className="text-sm wrap-anywhere whitespace-pre-line">
          {item.description}
        </p>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          {details.map(([label, value]) => (
            <div key={label} className="min-w-0 wrap-anywhere">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        {booking.specialInstructions && (
          <section className="space-y-1 border-t pt-3">
            <h3 className="font-medium">Special instructions</h3>
            <p className="text-sm wrap-anywhere whitespace-pre-line">
              {booking.specialInstructions}
            </p>
          </section>
        )}
        <section className="space-y-2 border-t pt-3">
          <h3 className="font-medium">Included menu</h3>
          <ul className="divide-y">
            {item.menuItems.map((menu, index) => (
              <li key={index} className="flex gap-3 py-2 text-sm">
                {menu.image && (
                  <Image
                    src={menu.image}
                    alt=""
                    width={48}
                    height={48}
                    unoptimized
                    className="size-12 shrink-0 rounded-md bg-muted object-cover"
                  />
                )}
                <div className="min-w-0 wrap-anywhere">
                  <p className="font-medium">{menu.name}</p>
                  <p className="text-muted-foreground">{menu.category}</p>
                  <p className="whitespace-pre-line">{menu.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
        {!!booking.statusHistory?.length && (
          <section className="space-y-2 border-t pt-3">
            <h3 className="font-medium">Status history</h3>
            <ul className="space-y-1 text-sm">
              {booking.statusHistory.map((entry, index) => (
                <li key={index} className="wrap-anywhere">
                  {formatBookingStatus(entry.status)} ·{" "}
                  {formatBookingDate(entry.updatedAt)}
                  {entry.note && (
                    <p className="text-muted-foreground">{entry.note}</p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
        {children}
      </DialogContent>
    </Dialog>
  )
}
