"use client"

import { useRef, useState, type FormEvent } from "react"
import toast from "react-hot-toast"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { bookingApi, type AdminBooking } from "./booking-api"
import { formatBookingDate } from "./booking-date"

export function BookingIssues({
  booking,
  onUpdate,
}: {
  booking: AdminBooking
  onUpdate: (booking: AdminBooking) => void
}) {
  const openIssue = booking.issues?.find(({ status }) => status === "OPEN")
  const [error, setError] = useState("")
  const [holdError, setHoldError] = useState("")
  const [pending, setPending] = useState(false)
  const saving = useRef(false)
  const canHold = [
    "PENDING",
    "CONFIRMED",
    "PREPARATION",
    "IN_PROGRESS",
  ].includes(booking.bookingStatus)

  async function submit(
    event: FormEvent<HTMLFormElement>,
    action?: "HOLD" | "RELEASE"
  ) {
    event.preventDefault()
    if (saving.current) return
    const setFormError = action ? setHoldError : setError
    const note = String(
      new FormData(event.currentTarget).get("note") ?? ""
    ).trim()
    if (!note) {
      setFormError("Enter a note before saving.")
      return
    }

    saving.current = true
    setPending(true)
    setFormError("")
    try {
      const updated = await bookingApi.updateIssue(
        booking._id,
        action
          ? { action, note }
          : openIssue
            ? { action: "RESOLVE", issueId: openIssue._id, note }
            : { action: "REPORT", note }
      )
      onUpdate(updated)
      toast.success(
        action === "HOLD"
          ? "Booking placed on hold."
          : action === "RELEASE"
            ? "Booking hold released."
            : openIssue
              ? "Booking issue resolved."
              : "Booking issue recorded."
      )
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Couldn’t update the issue."
      setFormError(message)
      toast.error(message)
    } finally {
      saving.current = false
      setPending(false)
    }
  }

  return (
    <>
      <section
        className="space-y-3 border-t pt-4"
        aria-labelledby="booking-moderation-heading"
      >
        <h3 id="booking-moderation-heading" className="font-medium">
          Moderation
        </h3>
        <p className="text-sm text-muted-foreground">
          {booking.moderationHeld
            ? "This booking is on hold. The manager can resume updates after you release it."
            : canHold
              ? "Place this booking on hold to pause manager updates while you investigate."
              : "A hold is available while a booking is active."}
        </p>
        {(booking.moderationHeld || canHold) && (
          <form
            key={booking.moderationHeld ? "release" : "hold"}
            onSubmit={(event) =>
              void submit(event, booking.moderationHeld ? "RELEASE" : "HOLD")
            }
            className="space-y-3"
          >
            <label className="grid gap-2 text-sm font-medium">
              {booking.moderationHeld ? "Release reason" : "Hold reason"}
              <Textarea
                name="note"
                maxLength={2000}
                disabled={pending}
                required
              />
            </label>
            {holdError && (
              <p role="alert" className="text-sm text-destructive">
                {holdError}
              </p>
            )}
            <Button
              type="submit"
              disabled={pending}
              variant="outline"
              size="sm"
            >
              {booking.moderationHeld ? "Release hold" : "Place on hold"}
            </Button>
          </form>
        )}
        {!!booking.moderationHistory?.length && (
          <ul className="divide-y text-sm">
            {[...booking.moderationHistory].reverse().map((entry) => (
              <li key={entry._id} className="space-y-1 py-2">
                <p className="font-medium">
                  {entry.action === "HOLD" ? "Placed on hold" : "Hold released"}{" "}
                  · {formatBookingDate(entry.recordedAt)}
                </p>
                <p className="wrap-anywhere whitespace-pre-line">
                  {entry.note}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section
        className="space-y-3 border-t pt-4"
        aria-labelledby="booking-issues-heading"
      >
        <h3 id="booking-issues-heading" className="font-medium">
          Reported issues
        </h3>
        {booking.issues?.length ? (
          <ul className="space-y-3">
            {booking.issues.map((issue) => (
              <li
                key={issue._id}
                className="rounded-lg border p-3 text-sm wrap-anywhere"
              >
                <p className="font-medium">
                  {issue.status === "OPEN" ? "Open" : "Resolved"} ·{" "}
                  {formatBookingDate(issue.recordedAt)}
                </p>
                <p className="mt-1 whitespace-pre-line">{issue.note}</p>
                {issue.resolution && (
                  <div className="mt-2 border-t pt-2">
                    <p className="font-medium">
                      Resolution
                      {issue.resolvedAt && (
                        <> · {formatBookingDate(issue.resolvedAt)}</>
                      )}
                    </p>
                    <p className="mt-1 whitespace-pre-line">
                      {issue.resolution}
                    </p>
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">
            No issues have been recorded.
          </p>
        )}
        <form
          key={openIssue?._id ?? "report"}
          onSubmit={submit}
          className="space-y-3"
        >
          <label className="grid gap-2 text-sm font-medium">
            {openIssue ? "Resolution note" : "Report details"}
            <Textarea
              name="note"
              maxLength={2000}
              disabled={pending}
              required
            />
          </label>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" disabled={pending} size="sm">
            {pending ? "Saving…" : openIssue ? "Resolve issue" : "Record issue"}
          </Button>
        </form>
      </section>
    </>
  )
}
