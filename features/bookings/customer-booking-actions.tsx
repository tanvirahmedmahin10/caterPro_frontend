"use client"

import { useRef, useState } from "react"
import toast from "react-hot-toast"
import { useEventTime } from "./use-event-time"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { bookingApi, type CustomerBooking } from "./booking-api"
import { ReviewDialog } from "./review-dialog"

export function useCustomerBookingActions(
  onUpdate: (booking: CustomerBooking) => void,
  onRefresh: () => void
) {
  const [reviewBooking, setReviewBooking] = useState<CustomerBooking | null>(
    null
  )
  const [cancellation, setCancellation] = useState<CustomerBooking | null>(null)
  const [cancelError, setCancelError] = useState("")
  const [cancelling, setCancelling] = useState(false)
  const cancellationPending = useRef(false)
  const [payingId, setPayingId] = useState<string | null>(null)
  const hasStarted = useEventTime()
  const paymentPending = useRef(false)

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
      onUpdate(updated)
      setCancellation(null)
      toast.success("Booking cancelled.")
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Couldn’t cancel the booking."
      setCancelError(message)
      toast.error(message)
      onRefresh()
    } finally {
      cancellationPending.current = false
      setCancelling(false)
    }
  }

  function bookingActions(booking: CustomerBooking) {
    return (
      <>
        {booking.bookingStatus === "COMPLETED" &&
          booking.paymentStatus === "PAID" &&
          (booking.hasReview ? (
            <Badge variant="outline" className="self-center">
              Reviewed
            </Badge>
          ) : (
            <Button
              aria-label={`Write review for booking ${booking.bookingId}`}
              onClick={() => setReviewBooking(booking)}
            >
              Write Review
            </Button>
          ))}
        {booking.bookingStatus === "COMPLETED" &&
          (booking.paymentStatus === "PENDING" ||
            booking.paymentStatus === "FAILED") && (
            <Button
              disabled={payingId !== null || !hasStarted(booking.eventDate)}
              title={!hasStarted(booking.eventDate) ? "Payment opens after the event" : undefined}
              aria-label={`Pay for booking ${booking.bookingId}`}
              onClick={() => void pay(booking._id)}
            >
              {payingId === booking._id ? "Opening checkout…" : "Pay"}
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
      </>
    )
  }

  const dialogs = (
    <>
      {reviewBooking && (
        <ReviewDialog
          booking={reviewBooking}
          onClose={() => setReviewBooking(null)}
          onPublished={() => {
            onUpdate({ ...reviewBooking, hasReview: true })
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
            <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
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
    </>
  )

  return { bookingActions, dialogs }
}
