"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { TableLoadingSkeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatPackagePrice } from "@/features/packages/package-price"
import { bookingApi, type CustomerBooking } from "./booking-api"
import { formatBookingDate, formatBookingStatus, formatPaymentStatus } from "./booking-date"
import { useCustomerBookingActions } from "./customer-booking-actions"

export function CustomerBookings() {
  const [bookings, setBookings] = useState<CustomerBooking[] | null>(null)
  const [error, setError] = useState("")
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    bookingApi.list(controller.signal).then(
      (result) => {
        if (!controller.signal.aborted) {
          setError("")
          setBookings(result)
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted)
          setError(
            error instanceof Error
              ? error.message
              : "Couldn’t load your bookings."
          )
      }
    )
    return () => controller.abort()
  }, [attempt])

  const { bookingActions, dialogs } = useCustomerBookingActions(
    (updated) => setBookings((current) =>
      current?.map((booking) => booking._id === updated._id ? updated : booking) ?? null
    ),
    () => setAttempt((value) => value + 1)
  )

  return (
    <section aria-labelledby="customer-bookings-heading" className="space-y-5">
      <h1
        id="customer-bookings-heading"
        className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl"
      >
        My Bookings
      </h1>
      {error ? (
        <div className="space-y-3 border-t pt-5">
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
          <Button
            variant="outline"
            onClick={() => {
              setError("")
              setAttempt((value) => value + 1)
            }}
          >
            Retry
          </Button>
        </div>
      ) : bookings === null ? (
        <TableLoadingSkeleton label="Loading bookings…" />
      ) : !bookings.length ? (
        <div className="space-y-3 border-t py-5">
          <p className="text-sm text-muted-foreground">
            You haven’t requested any bookings yet.
          </p>
          <Link
            href="/dashboard/customer/packages"
            className={buttonVariants({ variant: "outline" })}
          >
            Browse packages
          </Link>
        </div>
      ) : (
        <div className="rounded-lg border">
          <Table aria-label="My bookings" className="min-w-[53rem]">
            <TableHeader className="bg-muted/40">
              <TableRow>
                <TableHead scope="col">Booking ID</TableHead>
                <TableHead scope="col">Package</TableHead>
                <TableHead scope="col">Event date and time (Dhaka)</TableHead>
                <TableHead scope="col">Guests</TableHead>
                <TableHead scope="col">Total</TableHead>
                <TableHead scope="col">Booking status</TableHead>
                <TableHead scope="col">Payment status</TableHead>
                <TableHead scope="col" className="text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookings.map((booking) => (
                <TableRow key={booking._id}>
                  <TableCell className="max-w-40 font-mono text-xs font-medium wrap-anywhere whitespace-normal">
                    {booking.bookingId}
                  </TableCell>
                  <TableCell className="min-w-32 wrap-anywhere whitespace-normal">
                    {booking.packageSnapshot.name}
                  </TableCell>
                  <TableCell>{formatBookingDate(booking.eventDate)}</TableCell>
                  <TableCell className="font-mono">{booking.guestCount}</TableCell>
                  <TableCell className="font-mono">
                    {formatPackagePrice(booking.totalAmount)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {formatBookingStatus(booking.bookingStatus)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {formatPaymentStatus(booking)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Link
                        href={`/dashboard/customer/bookings/${booking._id}`}
                        className={buttonVariants({ variant: "ghost" })}
                        aria-label={`View booking ${booking.bookingId}`}
                      >
                        View
                      </Link>
                      {bookingActions(booking)}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {dialogs}
    </section>
  )
}
