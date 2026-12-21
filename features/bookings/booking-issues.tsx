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
  const [pending, setPending] = useState(false)
  const saving = useRef(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving.current) return
    const note = String(
      new FormData(event.currentTarget).get("note") ?? ""
    ).trim()
    if (!note) {
      setError("Enter a note before saving.")
      return
    }

    saving.current = true
    setPending(true)
    setError("")
    try {
      const updated = await bookingApi.updateIssue(
        booking._id,
        openIssue
          ? { action: "RESOLVE", issueId: openIssue._id, note }
          : { action: "REPORT", note }
      )
      onUpdate(updated)
      toast.success(
        openIssue ? "Booking issue resolved." : "Booking issue recorded."
      )
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Couldn’t update the issue."
      setError(message)
      toast.error(message)
    } finally {
      saving.current = false
      setPending(false)
    }
  }

  return (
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
                  <p className="mt-1 whitespace-pre-line">{issue.resolution}</p>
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
          <Textarea name="note" maxLength={2000} disabled={pending} required />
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
  )
}
