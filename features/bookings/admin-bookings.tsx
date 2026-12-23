"use client"

import { useEffect, useState, type FormEvent } from "react"
import { TableLoadingSkeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatPackagePrice } from "@/features/packages/package-price"
import { bookingApi, type AdminBooking } from "./booking-api"
import { formatBookingDate, formatBookingStatus } from "./booking-date"
import { BookingDetailsDialog } from "./booking-details-dialog"
import { BookingIssues } from "./booking-issues"

const bookingStatuses = [
  "PENDING",
  "CONFIRMED",
  "REJECTED",
  "CANCELLED",
  "PREPARATION",
  "IN_PROGRESS",
  "COMPLETED",
]
const paymentStatuses = ["PENDING", "PAID", "FAILED", "REFUNDED"]

export function AdminBookings({ managerId }: { managerId?: string }) {
  const [query, setQuery] = useState("")
  const [attempt, setAttempt] = useState(0)
  const [rows, setRows] = useState<AdminBooking[] | null>(null)
  const [managers, setManagers] = useState<[string, string][]>([])
  const [selected, setSelected] = useState<AdminBooking | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams(query)
    if (managerId) params.set("managerId", managerId)
    bookingApi.listForAdmin(params.toString(), controller.signal).then(
      (bookings) => {
        if (controller.signal.aborted) return
        setRows(bookings)
        if (!query && !managerId) {
          const options = new Map(
            bookings.map(({ managerId, managerName }) => [
              managerId,
              managerName ?? managerId,
            ])
          )
          setManagers([...options].sort(([, a], [, b]) => a.localeCompare(b)))
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted)
          setError(
            error instanceof Error ? error.message : "Couldn’t load bookings."
          )
      }
    )
    return () => controller.abort()
  }, [query, attempt, managerId])

  function load(nextQuery: string) {
    setRows(null)
    setError("")
    setQuery(nextQuery)
    setAttempt((value) => value + 1)
  }

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const params = new URLSearchParams()
    for (const [name, value] of new FormData(event.currentTarget)) {
      if (typeof value === "string" && value.trim())
        params.set(name, value.trim())
    }
    load(params.toString())
  }

  function updateBooking(updated: AdminBooking) {
    const holdFilter = new URLSearchParams(query).get("moderationHeld")
    const matchesHoldFilter = holdFilter === null || (holdFilter === "true") === Boolean(updated.moderationHeld)
    setRows(
      (bookings) =>
        bookings?.flatMap((booking) => {
          if (booking._id !== updated._id) return [booking]
          return matchesHoldFilter ? [{ ...booking, ...updated }] : []
        }) ?? null
    )
    setSelected((booking) =>
      booking?._id === updated._id ? { ...booking, ...updated } : booking
    )
  }

  return (
    <section aria-labelledby="admin-bookings-heading" className="space-y-5">
      <h1
        id="admin-bookings-heading"
        className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl"
      >
        {managerId ? "Manager bookings" : "Bookings"}
      </h1>
      <form
        aria-label="Booking filters"
        className="filter-controls grid items-end gap-4 sm:grid-cols-2 xl:grid-cols-3"
        onSubmit={applyFilters}
        onReset={() => load("")}
      >
        <label className="grid gap-2 text-sm font-medium">
          Customer name
          <Input
            type="search"
            name="customerName"
            maxLength={100}
            placeholder="Search by name"
          />
        </label>
        {!managerId && (
          <label className="grid gap-2 text-sm font-medium">
            Manager
            <NativeSelect name="managerId" className="w-full">
              <NativeSelectOption value="">All managers</NativeSelectOption>
              {managers.map(([id, name]) => (
                <NativeSelectOption key={id} value={id}>
                  {name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </label>
        )}
        <label className="grid min-w-0 gap-2 text-sm font-medium">
          Event date (Dhaka)
          <Input type="date" name="eventDate" />
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Booking status
          <NativeSelect name="bookingStatus" className="w-full">
            <NativeSelectOption value="">
              All booking statuses
            </NativeSelectOption>
            {bookingStatuses.map((status) => (
              <NativeSelectOption key={status} value={status}>
                {formatBookingStatus(status)}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Payment status
          <NativeSelect name="paymentStatus" className="w-full">
            <NativeSelectOption value="">
              All payment statuses
            </NativeSelectOption>
            {paymentStatuses.map((status) => (
              <NativeSelectOption key={status} value={status}>
                {formatBookingStatus(status)}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Moderation
          <NativeSelect name="moderationHeld" className="w-full">
            <NativeSelectOption value="">All bookings</NativeSelectOption>
            <NativeSelectOption value="true">On hold</NativeSelectOption>
            <NativeSelectOption value="false">No hold</NativeSelectOption>
          </NativeSelect>
        </label>
        <div className="flex items-end gap-2">
          <Button type="submit">Apply filters</Button>
          <Button type="reset" variant="outline">
            Clear
          </Button>
        </div>
      </form>

      {error ? (
        <div className="space-y-3 border-t pt-5">
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
          <Button variant="outline" onClick={() => load(query)}>
            Retry
          </Button>
        </div>
      ) : !rows ? (
        <TableLoadingSkeleton label="Loading bookings…" />
      ) : !rows.length ? (
        <p className="border-t py-5 text-sm text-muted-foreground">
          {query
            ? "No bookings match these filters."
            : managerId ? "This manager has no bookings." : "There are no bookings yet."}
        </p>
      ) : (
        <div className="rounded-lg border">
          <Table aria-label="All bookings" className="min-w-[54rem]">
            <TableHeader className="bg-muted/40">
              <TableRow>
                <TableHead scope="col" className="pl-4">
                  Customer
                </TableHead>
                <TableHead scope="col">Manager</TableHead>
                <TableHead scope="col">Package</TableHead>
                <TableHead scope="col" className="w-40 whitespace-normal">Event date and time (Dhaka)</TableHead>
                <TableHead scope="col">Total</TableHead>
                <TableHead scope="col">Booking status</TableHead>
                <TableHead scope="col">Payment status</TableHead>
                <TableHead scope="col" className="text-right">
                  Details
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((booking) => (
                <TableRow key={booking._id}>
                  <TableCell data-label="Customer" className="max-w-40 min-w-28 pl-4 wrap-anywhere whitespace-normal">
                    {booking.customerName ?? "Customer unavailable"}
                  </TableCell>
                  <TableCell data-label="Manager" className="max-w-40 min-w-28 wrap-anywhere whitespace-normal">
                    {booking.managerName ?? "Manager unavailable"}
                  </TableCell>
                  <TableCell data-label="Package" className="max-w-48 min-w-32 wrap-anywhere whitespace-normal">
                    {booking.packageSnapshot.name}
                  </TableCell>
                  <TableCell data-label="Event date and time (Dhaka)" className="whitespace-normal">{formatBookingDate(booking.eventDate)}</TableCell>
                  <TableCell data-label="Total" className="font-mono">
                    {formatPackagePrice(booking.totalAmount)}
                  </TableCell>
                  <TableCell data-label="Booking status">
                    <Badge variant="secondary">
                      {formatBookingStatus(booking.bookingStatus)}
                    </Badge>
                      {booking.moderationHeld && <Badge variant="outline" className="ml-1">On hold</Badge>}
                  </TableCell>
                  <TableCell data-label="Payment status">
                    <Badge variant="outline">
                      {formatBookingStatus(booking.paymentStatus)}
                    </Badge>
                  </TableCell>
                  <TableCell data-actions="" className="text-right">
                    {booking.issues?.some(
                      ({ status }) => status === "OPEN"
                    ) && <Badge variant="outline">Open issue</Badge>}
                    <Button
                      variant="ghost"
                      aria-label={`View booking ${booking.bookingId}`}
                      onClick={() => setSelected(booking)}
                    >
                      View
                    </Button>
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
          customerName={selected.customerName}
          managerName={selected.managerName}
          onClose={() => setSelected(null)}
        >
          <BookingIssues booking={selected} onUpdate={updateBooking} />
        </BookingDetailsDialog>
      )}
    </section>
  )
}
