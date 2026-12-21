"use client"

import { useRef, useState, type FormEvent } from "react"
import toast from "react-hot-toast"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import { bookingApi, type CustomerBooking } from "./booking-api"

export function ReviewDialog({
  booking,
  onClose,
  onPublished,
}: {
  booking: CustomerBooking
  onClose: () => void
  onPublished: () => void
}) {
  const pending = useRef(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending.current) return
    const fields = new FormData(event.currentTarget)
    const rating = Number(fields.get("rating"))
    const comment = String(fields.get("comment") ?? "").trim()
    if (!comment) {
      setError("Write a comment before publishing your review.")
      return
    }

    pending.current = true
    setSubmitting(true)
    setError("")
    try {
      await bookingApi.submitReview(booking._id, { rating, comment })
      toast.success("Review published.")
      onPublished()
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Couldn’t publish your review."
      setError(message)
      toast.error(message)
    } finally {
      pending.current = false
      setSubmitting(false)
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !pending.current) onClose()
      }}
    >
      <DialogContent showCloseButton={!submitting}>
        <DialogHeader>
          <DialogTitle>Review {booking.packageSnapshot.name}</DialogTitle>
          <DialogDescription>
            Your rating, comment, name and profile image may appear on the
            public homepage.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={submit}>
          <div className="space-y-2">
            <label
              htmlFor="review-rating"
              className="block text-sm font-medium"
            >
              Rating
            </label>
            <NativeSelect
              id="review-rating"
              name="rating"
              defaultValue=""
              required
              disabled={submitting}
            >
              <NativeSelectOption value="" disabled>
                Select a rating
              </NativeSelectOption>
              {[5, 4, 3, 2, 1].map((rating) => (
                <NativeSelectOption key={rating} value={rating}>
                  {rating} out of 5
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
          <div className="space-y-2">
            <label
              htmlFor="review-comment"
              className="block text-sm font-medium"
            >
              Your review
            </label>
            <Textarea
              id="review-comment"
              name="comment"
              rows={4}
              maxLength={1000}
              required
              disabled={submitting}
            />
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Publishing…" : "Publish review"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
