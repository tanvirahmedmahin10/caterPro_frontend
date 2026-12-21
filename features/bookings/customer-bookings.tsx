"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import toast from "react-hot-toast"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import { BookingDetailsDialog } from "./booking-details-dialog"
import { ReviewDialog } from "./review-dialog"

export function CustomerBookings() {
  const [bookings, setBookings] = useState<CustomerBooking[] | null>(null)
  const [selected, setSelected] = useState<CustomerBooking | null>(null)
  const [reviewBooking, setReviewBooking] = useState<CustomerBooking | null>(null)
  const [cancellation, setCancellation] = useState<CustomerBooking | null>(null)
  const [cancelError, setCancelError] = useState("")
  const [cancelling, setCancelling] = useState(false)
  const cancellationPending = useRef(false)
  const [payingId, setPayingId] = useState<string | null>(null)
  const paymentPending = useRef(false)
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

  async function pay(bookingId: string) {
    if (paymentPending.current) return
    paymentPending.current = true
    setPayingId(bookingId)
    try {
      const { checkoutUrl } = await bookingApi.startCheckout(bookingId)
      window.location.assign(checkoutUrl)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Couldn’t open checkout."
      )
    } finally {
      paymentPending.current = false
      setPayingId(null)
    }
  }

  async function cancelBooking() {
    if (!cancellation || cancellationPending.current) return
    cancellationPending.current = true
    setCancelling(true)
    setCancelError("")
    try {
      const updated = await bookingApi.updateStatus(
        cancellation._id,
        "CANCELLED"
      )
      setBookings(
        (current) =>
          current?.map((entry) =>
            entry._id === updated._id ? updated : entry
          ) ?? null
      )
      setCancellation(null)
      toast.success("Booking cancelled.")
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Couldn’t cancel the booking."
      setCancelError(message)
      toast.error(message)
      setAttempt((value) => value + 1)
    } finally {
      cancellationPending.current = false
      setCancelling(false)
    }
  }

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
        <p
          role="status"
          className="border-t py-5 text-sm text-muted-foreground"
        >
          Loading bookings…
        </p>
      ) : !bookings.length ? (
        <div className="space-y-3 border-t py-5">
          <p className="text-sm text-muted-foreground">
            You haven’t requested any bookings yet.
          </p>
          <Link
            href="/packages"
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
                  <TableCell className="max-w-40 text-xs font-medium wrap-anywhere whitespace-normal">
                    {booking.bookingId}
                  </TableCell>
                  <TableCell className="min-w-32 wrap-anywhere whitespace-normal">
                    {booking.packageSnapshot.name}
                  </TableCell>
                  <TableCell>{formatBookingDate(booking.eventDate)}</TableCell>
                  <TableCell>{booking.guestCount}</TableCell>
                  <TableCell>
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
                      <Button
                        variant="ghost"
                        aria-label={`View booking ${booking.bookingId}`}
                        onClick={() => setSelected(booking)}
                      >
                        View
                      </Button>
                      {booking.bookingStatus === "COMPLETED" &&
                        booking.paymentStatus === "PAID" && (
                          booking.hasReview ? (
                            <Badge variant="outline" className="self-center">Reviewed</Badge>
                          ) : (
                            <Button
                              aria-label={`Write review for booking ${booking.bookingId}`}
                              onClick={() => setReviewBooking(booking)}
                            >
                              Write Review
                            </Button>
                          )
                        )}
                      {booking.bookingStatus === "COMPLETED" &&
                        (booking.paymentStatus === "PENDING" ||
                          booking.paymentStatus === "FAILED") && (
                          <Button
                            disabled={payingId !== null}
                            aria-label={`Pay for booking ${booking.bookingId}`}
                            onClick={() => void pay(booking._id)}
                          >
                            {payingId === booking._id
                              ? "Opening checkout…"
                              : "Pay"}
                          </Button>
                        )}
                      {booking.bookingStatus === "PENDING" && (
                        <Button
                          variant="ghost"
                          className="text-destructive hover:text-destructive"
                          aria-label={`Cancel booking ${booking.bookingId}`}
                          onClick={() => {
                            setCancelError("")
                            setCancellation(booking)
                          }}
                        >
                          Cancel booking
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {selected && (
        <BookingDetailsDialog
          booking={selected}
          onClose={() => setSelected(null)}
        />
      )}
      {reviewBooking && (
        <ReviewDialog
          booking={reviewBooking}
          onClose={() => setReviewBooking(null)}
          onPublished={() => {
            setBookings((current) => current?.map((booking) => (
              booking._id === reviewBooking._id ? { ...booking, hasReview: true } : booking
            )) ?? null)
            setReviewBooking(null)
          }}
        />
      )}
      {cancellation && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open && !cancelling) setCancellation(null)
          }}
        >
          <DialogContent showCloseButton={!cancelling}>
            <DialogHeader>
              <DialogTitle>Cancel booking</DialogTitle>
              <DialogDescription className="wrap-anywhere">
                Cancel the booking for {cancellation.eventName}?
              </DialogDescription>
            </DialogHeader>
            {cancelError && (
              <p role="alert" className="text-sm text-destructive">
                {cancelError}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                disabled={cancelling}
                onClick={() => setCancellation(null)}
              >
                Keep booking
              </Button>
              <Button
                variant="destructive"
                disabled={cancelling}
                onClick={() => void cancelBooking()}
              >
                {cancelling ? "Cancelling…" : "Cancel booking"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </section>
  )
}
