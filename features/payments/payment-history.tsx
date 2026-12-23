"use client"

import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { LoadingSkeleton, Skeleton, TableLoadingSkeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  formatBookingDate,
  formatBookingStatus,
} from "@/features/bookings/booking-date"
import { formatPackagePrice } from "@/features/packages/package-price"
import type { DashboardRole } from "@/lib/dashboard-auth"
import {
  paymentApi,
  paymentStatuses,
  type AwaitingPage,
  type Payment,
  type PaymentPage,
} from "./payment-api"

function PaymentPagination({
  page,
  pageSize,
  total,
  onChange,
}: {
  page: number
  pageSize: number
  total: number
  onChange: (page: number) => void
}) {
  const last = Math.max(1, Math.ceil(total / pageSize))
  if (last === 1 && page === 1) return null
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <Button
        variant="outline"
        size="sm"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Previous
      </Button>
      <span>
        Page {page} of {last}
      </span>
      <Button
        variant="outline"
        size="sm"
        disabled={page >= last}
        onClick={() => onChange(page + 1)}
      >
        Next
      </Button>
    </div>
  )
}

function PaymentDetails({
  id,
  role,
  onClose,
}: {
  id: string
  role: DashboardRole
  onClose: () => void
}) {
  const [payment, setPayment] = useState<Payment | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    const controller = new AbortController()
    paymentApi
      .detail(id, controller.signal)
      .then(setPayment, (error: Error) => {
        if (!controller.signal.aborted) setError(error.message)
      })
    return () => controller.abort()
  }, [id])

  const fields: (readonly [label: string, value: string, monospace?: boolean])[] | null = payment && [
    ["Booking", payment.bookingReference ?? payment.bookingId, true],
    ["Package", payment.packageName ?? "Unavailable"],
    ...(role !== "CUSTOMER"
      ? ([["Customer", payment.customerName ?? "Unavailable"]] as const)
      : []),
    ...(role === "ADMIN"
      ? ([["Manager", payment.managerName ?? "Unavailable"]] as const)
      : []),
    ["Amount", formatPackagePrice(payment.amount), true],
    ["Status", formatBookingStatus(payment.status)],
    ["Provider", "SSLCommerz"],
    ["Payment method", payment.method ?? "Not recorded"],
    [
      "Started (Dhaka)",
      payment.createdAt ? formatBookingDate(payment.createdAt) : "Not recorded",
    ],
    ["Paid (Dhaka)", payment.paidAt ? formatBookingDate(payment.paidAt) : "—"],
  ]

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Payment details</DialogTitle>
          <DialogDescription className="wrap-anywhere">
            {payment ? (
              <span className="font-mono">{payment.transactionId}</span>
            ) : (
              "Transaction record"
            )}
          </DialogDescription>
        </DialogHeader>
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : fields ? (
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
            {fields.map(([label, value, monospace]) => (
              <div key={label} className="contents">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className={monospace ? "font-mono wrap-anywhere" : "wrap-anywhere"}>
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <LoadingSkeleton label="Loading payment details…">
            <div className="grid grid-cols-2 gap-4">
              {[0, 1, 2, 3].map((field) => (
                <Skeleton key={field} className="h-10" />
              ))}
            </div>
          </LoadingSkeleton>
        )}
      </DialogContent>
    </Dialog>
  )
}

function AwaitingPayments({ role }: { role: "MANAGER" | "ADMIN" }) {
  const [page, setPage] = useState(1)
  const [result, setResult] = useState<AwaitingPage | null>(null)
  const [error, setError] = useState("")
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    paymentApi
      .awaiting(page, controller.signal)
      .then(setResult, (error: Error) => {
        if (!controller.signal.aborted) setError(error.message)
      })
    return () => controller.abort()
  }, [page, attempt])

  return (
    <section
      aria-labelledby="awaiting-payments"
      className="space-y-4 border-t pt-6"
    >
      <h2 id="awaiting-payments" className="text-xl font-semibold">
        Completed bookings awaiting payment
      </h2>
      {error ? (
        <div className="space-y-2">
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setError("")
              setAttempt(attempt + 1)
            }}
          >
            Try again
          </Button>
        </div>
      ) : !result ? (
        <TableLoadingSkeleton label="Loading bookings awaiting payment…" />
      ) : (
        <>
          <div className={role === "MANAGER" ? "grid gap-3 lg:grid-cols-3" : "grid gap-3 sm:grid-cols-2"}>
            <Card size="sm">
              <CardHeader>
                <CardTitle>Total revenue received</CardTitle>
              </CardHeader>
              <CardContent className="font-mono text-lg font-semibold">
                {formatPackagePrice(result.totalReceived)}
              </CardContent>
            </Card>
            {role === "MANAGER" && (
              <Card size="sm">
                <CardHeader>
                  <CardTitle>Successful transactions</CardTitle>
                </CardHeader>
                <CardContent className="font-mono text-lg font-semibold">
                  {result.successfulTransactions}
                </CardContent>
              </Card>
            )}
            <Card size="sm">
              <CardHeader>
                <CardTitle>Outstanding balance</CardTitle>
              </CardHeader>
              <CardContent className="font-mono text-lg font-semibold">
                {formatPackagePrice(result.totalAwaiting)}
              </CardContent>
            </Card>
          </div>
          {result.bookings.length ? (
            <div className="rounded-lg border">
              <Table aria-label="Completed bookings awaiting payment">
                <TableHeader className="bg-muted/40">
                  <TableRow>
                    <TableHead scope="col">Booking</TableHead>
                    <TableHead scope="col">Customer</TableHead>
                    {role === "ADMIN" && (
                      <TableHead scope="col">Manager</TableHead>
                    )}
                    <TableHead scope="col">Completed (Dhaka)</TableHead>
                    <TableHead scope="col">Amount due</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {result.bookings.map((booking) => (
                    <TableRow key={booking._id}>
                      <TableCell data-label="Booking">
                        <p>{booking.packageName}</p>
                        <p className="font-mono text-xs text-muted-foreground">
                          {booking.bookingReference}
                        </p>
                      </TableCell>
                      <TableCell data-label="Customer">{booking.customerName ?? "—"}</TableCell>
                      {role === "ADMIN" && (
                        <TableCell data-label="Manager">{booking.managerName ?? "—"}</TableCell>
                      )}
                      <TableCell data-label="Completed (Dhaka)">
                        {booking.completedAt
                          ? formatBookingDate(booking.completedAt)
                          : "—"}
                      </TableCell>
                      <TableCell data-label="Amount due" className="font-mono">
                        {formatPackagePrice(booking.totalAmount)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              {result.total
                ? "No bookings on this page."
                : "No completed bookings are awaiting payment."}
            </p>
          )}
          <PaymentPagination
            {...result}
            onChange={(page) => {
              setResult(null)
              setPage(page)
            }}
          />
        </>
      )}
    </section>
  )
}

export function PaymentHistory({ role }: { role: DashboardRole }) {
  const title =
    role === "ADMIN"
      ? "Transactions"
      : role === "MANAGER"
        ? "Payments & Revenue"
        : "Payment History"
  const [status, setStatus] = useState<(typeof paymentStatuses)[number] | "">(
    ""
  )
  const [page, setPage] = useState(1)
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<PaymentPage | null>(null)
  const [error, setError] = useState("")
  const [selected, setSelected] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    paymentApi
      .list(page, status, controller.signal)
      .then(setResult, (error: Error) => {
        if (!controller.signal.aborted) setError(error.message)
      })
    return () => controller.abort()
  }, [page, status, attempt])

  return (
    <section aria-labelledby="payment-history" className="space-y-6">
      <h1
        id="payment-history"
        className="font-serif text-4xl font-semibold tracking-tight"
      >
        {title}
      </h1>
      <label className="filter-controls grid max-w-56 gap-2 text-sm font-semibold">
        Payment status
        <NativeSelect
          className="w-full"
          value={status}
          onChange={(event) => {
            const next =
              paymentStatuses.find((value) => value === event.target.value) ??
              ""
            if (next === status) return
            setError("")
            setResult(null)
            setStatus(next)
            setPage(1)
          }}
        >
          <NativeSelectOption value="">All statuses</NativeSelectOption>
          {paymentStatuses.map((value) => (
            <NativeSelectOption key={value} value={value}>
              {formatBookingStatus(value)}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </label>
      {error ? (
        <div className="space-y-2">
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setError("")
              setAttempt(attempt + 1)
            }}
          >
            Try again
          </Button>
        </div>
      ) : !result ? (
        <TableLoadingSkeleton label="Loading payments…" />
      ) : (
        <>
          {result.payments.length ? (
            <div className="rounded-lg border">
              <Table aria-label={title}>
                <TableHeader className="bg-muted/40">
                  <TableRow>
                    <TableHead scope="col">Transaction ID</TableHead>
                    <TableHead scope="col">Booking</TableHead>
                    {role !== "CUSTOMER" && (
                      <TableHead scope="col">Customer</TableHead>
                    )}
                    {role === "ADMIN" && (
                      <TableHead scope="col">Manager</TableHead>
                    )}
                    <TableHead scope="col">Amount</TableHead>
                    <TableHead scope="col">Payment method</TableHead>
                    <TableHead scope="col">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {result.payments.map((payment) => (
                    <TableRow key={payment._id}>
                      <TableCell data-label="Transaction ID">
                        <Button
                          variant="link"
                          className="h-auto max-w-full px-0 font-mono text-xs wrap-anywhere whitespace-normal"
                          onClick={() => setSelected(payment._id)}
                        >
                          {payment.transactionId}
                        </Button>
                        {payment.createdAt && (
                          <p className="text-xs text-muted-foreground">
                            {formatBookingDate(payment.createdAt)} (Dhaka)
                          </p>
                        )}
                      </TableCell>
                      <TableCell data-label="Booking">
                        <p>{payment.packageName ?? "Package unavailable"}</p>
                        <p className="font-mono text-xs text-muted-foreground">
                          {payment.bookingReference ?? payment.bookingId}
                        </p>
                      </TableCell>
                      {role !== "CUSTOMER" && (
                        <TableCell data-label="Customer">{payment.customerName ?? "—"}</TableCell>
                      )}
                      {role === "ADMIN" && (
                        <TableCell data-label="Manager">{payment.managerName ?? "—"}</TableCell>
                      )}
                      <TableCell data-label="Amount" className="font-mono">
                        {formatPackagePrice(payment.amount)}
                      </TableCell>
                      <TableCell data-label="Payment method">{payment.method ?? "Not recorded"}</TableCell>
                      <TableCell data-label="Status">
                        <Badge variant="outline">
                          {formatBookingStatus(payment.status)}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              {result.total
                ? "No payments on this page."
                : status
                  ? "No payments match this status."
                  : "No payment records yet."}
            </p>
          )}
          <PaymentPagination
            {...result}
            onChange={(page) => {
              setResult(null)
              setPage(page)
            }}
          />
        </>
      )}
      {role !== "CUSTOMER" && <AwaitingPayments role={role} />}
      {selected && (
        <PaymentDetails
          key={selected}
          id={selected}
          role={role}
          onClose={() => setSelected(null)}
        />
      )}
    </section>
  )
}
