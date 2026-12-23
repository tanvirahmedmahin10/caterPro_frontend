"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { bookingApi, type CustomerBooking } from "./booking-api"
import { LoadingSkeleton, Skeleton } from "@/components/ui/skeleton"
import { BookingDetails } from "./booking-details-dialog"
import { useCustomerBookingActions } from "./customer-booking-actions"

export function CustomerBookingDetail({ id }: { id: string }) {
  const [booking, setBooking] = useState<CustomerBooking | null>(null)
  const [error, setError] = useState("")
  const [attempt, setAttempt] = useState(0)
  const validId = /^[a-f0-9]{24}$/i.test(id)
  const { bookingActions, dialogs } = useCustomerBookingActions(
    setBooking,
    () => setAttempt((value) => value + 1)
  )

  useEffect(() => {
    if (!validId) return
    const controller = new AbortController()
    bookingApi.detail(id, controller.signal).then(
      (result) => {
        if (!controller.signal.aborted) {
          setError("")
          setBooking(result)
        }
      },
      (cause: unknown) => {
        if (!controller.signal.aborted) {
          setBooking(null)
          setError(
            cause instanceof Error
              ? cause.message
              : "Couldn’t load this booking."
          )
        }
      }
    )
    return () => controller.abort()
  }, [id, validId, attempt])

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/dashboard/customer/bookings"
        className={buttonVariants({ variant: "outline" })}
      >
        <ArrowLeft aria-hidden="true" /> My Bookings
      </Link>
      <header className="space-y-2 border-b pb-5">
        <h1 className="font-serif text-4xl font-semibold tracking-tight wrap-anywhere sm:text-5xl">
          {booking?.packageSnapshot.name ?? "Booking details"}
        </h1>
        {booking && (
          <p className="text-sm wrap-anywhere text-muted-foreground">
            Booking <span className="font-mono">{booking.bookingId}</span>
          </p>
        )}
      </header>
      {(!validId || error) && (
        <div className="space-y-3">
          <p role="alert" className="text-sm text-destructive">
            {validId ? error : "Booking not found."}
          </p>
          {validId && (
            <Button
              variant="outline"
              onClick={() => {
                setError("")
                setAttempt((value) => value + 1)
              }}
            >
              Retry
            </Button>
          )}
        </div>
      )}
      {booking ? (
        <>
          <div className="flex flex-wrap gap-2">
            {bookingActions(booking)}
            <Link
              href="/dashboard/customer/payments"
              className={buttonVariants({ variant: "outline" })}
            >
              Payment history
            </Link>
          </div>
          <BookingDetails booking={booking} />
        </>
      ) : validId && !error ? (
        <LoadingSkeleton label="Loading booking details…">
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-40 rounded-xl" />
            <Skeleton className="h-40 rounded-xl" />
          </div>
        </LoadingSkeleton>
      ) : null}
      {dialogs}
    </section>
  )
}
