"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import toast from "react-hot-toast"
import { useEventTime } from "./use-event-time"
import { TableLoadingSkeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
import { Textarea } from "@/components/ui/textarea"
import { formatPackagePrice } from "@/features/packages/package-price"
import {
  bookingApi,
  type ManagerBooking,
  type ManagerBookingStatus,
} from "./booking-api"
import { formatBookingDate, formatBookingStatus } from "./booking-date"
import { BookingDetailsDialog } from "./booking-details-dialog"

type StatusAction = { status: ManagerBookingStatus; label: string }

const bookingActions: StatusAction[] = [
  { status: "CONFIRMED", label: "Accept" },
  { status: "REJECTED", label: "Reject" },
]

const eventActions: Record<string, StatusAction[]> = {
  CONFIRMED: [{ status: "PREPARATION", label: "Start preparation" }],
  PREPARATION: [{ status: "IN_PROGRESS", label: "Start event" }],
  IN_PROGRESS: [{ status: "COMPLETED", label: "Mark completed" }],
  COMPLETED: [],
}

type ActiveDialog =
  | { kind: "details"; booking: ManagerBooking }
  | { kind: "status"; booking: ManagerBooking; action: StatusAction }

export function ManagerBookings({ mode }: { mode: "bookings" | "events" }) {
  const hasStarted = useEventTime()
  const isEvents = mode === "events"
  const heading = isEvents ? "Events" : "Bookings"
  const [bookings, setBookings] = useState<ManagerBooking[] | null>(null)
  const [loadError, setLoadError] = useState("")
  const [attempt, setAttempt] = useState(0)
  const [dialog, setDialog] = useState<ActiveDialog | null>(null)
  const [actionError, setActionError] = useState("")
  const [pending, setPending] = useState(false)
  const submitting = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    bookingApi.listForManager(controller.signal).then(
      (result) => {
        if (!controller.signal.aborted) {
          setLoadError("")
          setBookings(result)
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setLoadError(
            error instanceof Error ? error.message : "Couldn’t load bookings."
          )
        }
      }
    )
    return () => controller.abort()
  }, [attempt])

  function openDialog(next: ActiveDialog | null) {
    setActionError("")
    setDialog(next)
  }

  async function updateStatus(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (dialog?.kind !== "status" || submitting.current) return
    const id = dialog.booking._id
    const { status } = dialog.action
    const fields = new FormData(event.currentTarget)
    const reason = String(fields.get("reason") ?? "").trim()

    submitting.current = true
    setPending(true)
    setActionError("")
    try {
      const updated = await bookingApi.updateStatus(
        id,
        status,
        reason || undefined
      )
      setBookings(
        (current) =>
          current?.map((row) =>
            row._id === id ? { ...row, ...updated } : row
          ) ?? null
      )
      setDialog(null)
      toast.success(
        isEvents ? "Event status updated." : "Booking status updated."
      )
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Couldn’t update the booking status."
      setActionError(message)
      toast.error(message)
      setAttempt((value) => value + 1)
    } finally {
      submitting.current = false
      setPending(false)
    }
  }

  const rows = isEvents
    ? bookings?.filter(({ bookingStatus }) =>
        Object.hasOwn(eventActions, bookingStatus)
      )
    : bookings

  return (
    <section aria-labelledby="manager-bookings-heading" className="space-y-5">
      <h1
        id="manager-bookings-heading"
        className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl"
      >
        {heading}
      </h1>
      {loadError ? (
        <div className="space-y-3 border-t pt-5">
          <p role="alert" className="text-sm text-destructive">
            {loadError}
          </p>
          <Button
            variant="outline"
            onClick={() => {
              setLoadError("")
              setBookings(null)
              setAttempt((value) => value + 1)
            }}
          >
            Retry
          </Button>
        </div>
      ) : !rows ? (
        <TableLoadingSkeleton label={isEvents ? "Loading events…" : "Loading bookings…"} />
      ) : !rows.length ? (
        <p className="border-t py-5 text-sm text-muted-foreground">
          {isEvents
            ? "Accepted bookings will appear here."
            : "You haven’t received any bookings yet."}
        </p>
      ) : (
        <div className="rounded-lg border">
          <Table aria-label={heading} className="min-w-[55rem]">
            <TableHeader className="bg-muted/40">
              <TableRow>
                <TableHead scope="col" className="pl-4">
                  Event and package
                </TableHead>
                {!isEvents && <TableHead scope="col">Event type</TableHead>}
                <TableHead scope="col">Customer</TableHead>
                <TableHead scope="col" className="w-40 whitespace-normal">Date and time (Dhaka)</TableHead>
                <TableHead scope="col">Location</TableHead>
                <TableHead scope="col">Guests</TableHead>
                <TableHead scope="col">Total</TableHead>
                <TableHead scope="col">Status</TableHead>
                <TableHead scope="col" className="pr-4 text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((booking) => {
                const tooEarly = isEvents &&
                  ["PREPARATION", "IN_PROGRESS"].includes(booking.bookingStatus) &&
                  !hasStarted(booking.eventDate)
                const actions = isEvents
                  ? (eventActions[booking.bookingStatus] ?? [])
                  : booking.bookingStatus === "PENDING"
                    ? bookingActions
                    : []
                return (
                  <TableRow key={booking._id}>
                    <TableCell data-label="Event and package" className="max-w-52 min-w-36 pl-4 wrap-anywhere whitespace-normal">
                      <p className="font-medium">{booking.eventName}</p>
                      <p className="text-xs text-muted-foreground">
                        {booking.packageSnapshot.name}
                      </p>
                    </TableCell>
                    {!isEvents && (
                      <TableCell data-label="Event type" className="max-w-40 wrap-anywhere whitespace-normal">
                        {booking.eventType}
                      </TableCell>
                    )}
                    <TableCell data-label="Customer" className="max-w-44 min-w-28 wrap-anywhere whitespace-normal">
                      <p>
                        {booking.customerName ?? "Customer name unavailable"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {booking.contactNumber}
                      </p>
                    </TableCell>
                    <TableCell data-label="Date and time (Dhaka)" className="whitespace-normal">
                      {formatBookingDate(booking.eventDate)}
                    </TableCell>
                    <TableCell data-label="Location" className="max-w-44 min-w-24 wrap-anywhere whitespace-normal">
                      {booking.eventLocation}
                    </TableCell>
                    <TableCell data-label="Guests" className="font-mono">{booking.guestCount}</TableCell>
                    <TableCell data-label="Total" className="font-mono">
                      {formatPackagePrice(booking.totalAmount)}
                    </TableCell>
                    <TableCell data-label="Status">
                      <Badge variant="secondary">
                        {formatBookingStatus(booking.bookingStatus)}
                      </Badge>
                      {booking.moderationHeld && <Badge variant="outline" className="ml-1">On hold</Badge>}
                    </TableCell>
                    <TableCell data-actions="" className="pr-4">
                      <div className="flex flex-wrap justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            openDialog({ kind: "details", booking })
                          }
                          aria-label={`View ${booking.eventName}`}
                        >
                          View
                        </Button>
                        {!booking.moderationHeld && actions.map((action) => (
                          <Button
                            key={action.status}
                            disabled={tooEarly}
                            title={tooEarly ? "Available at the scheduled event time" : undefined}
                            variant={
                              action.status === "REJECTED" ? "ghost" : "outline"
                            }
                            size="sm"
                            onClick={() =>
                              openDialog({ kind: "status", booking, action })
                            }
                            aria-label={`${action.label} ${booking.eventName}`}
                          >
                            {action.label}
                          </Button>
                        ))}
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {dialog?.kind === "details" && (
        <BookingDetailsDialog
          booking={dialog.booking}
          customerName={dialog.booking.customerName}
          onClose={() => openDialog(null)}
        />
      )}

      {dialog?.kind === "status" && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open && !pending) openDialog(null)
          }}
        >
          <DialogContent showCloseButton={!pending}>
            <DialogHeader>
              <DialogTitle>{dialog.action.label}</DialogTitle>
              <DialogDescription className="wrap-anywhere">
                Change the status of {dialog.booking.eventName} to{" "}
                {formatBookingStatus(dialog.action.status)}?
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={updateStatus} className="space-y-4">
              {dialog.action.status === "REJECTED" && (
                <label className="grid gap-2 text-sm font-medium">
                  Rejection reason (optional)
                  <Textarea name="reason" maxLength={2000} disabled={pending} />
                </label>
              )}
              {actionError && (
                <p role="alert" className="text-sm text-destructive">
                  {actionError}
                </p>
              )}
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={pending}
                  onClick={() => openDialog(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={pending}
                  variant={
                    dialog.action.status === "REJECTED"
                      ? "destructive"
                      : "default"
                  }
                >
                  {pending ? "Saving…" : "Confirm"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </section>
  )
}
