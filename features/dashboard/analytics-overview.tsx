import Link from "next/link"
import { Bell, CircleCheck, CircleX } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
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
  formatPaymentStatus,
} from "@/features/bookings/booking-date"
import { formatPackagePrice } from "@/features/packages/package-price"
import type { DashboardRole } from "@/lib/dashboard-auth"
import {
  getAnalytics,
  type BusinessAnalytics,
  type CustomerAnalytics,
} from "./analytics-api"
import { BookingStatusChart, RevenueChart } from "./analytics-charts"
import { AnalyticsRetry } from "./analytics-retry"

const countFormatter = new Intl.NumberFormat("en-BD")

function Metrics({
  items,
}: {
  items: { label: string; value: number | string }[]
}) {
  return (
    <div
      role="group"
      aria-label="Dashboard totals"
      className={`grid grid-cols-2 gap-x-5 gap-y-6 rounded-xl bg-muted p-5 lg:grid-cols-3 ${
        items.length === 5 ? "xl:grid-cols-5" : "xl:grid-cols-4"
      }`}
    >
      {items.map(({ label, value }) => (
        <dl key={label} className="flex min-w-0 flex-col justify-between gap-2">
          <dt className="text-sm leading-snug text-muted-foreground">{label}</dt>
          <dd className="font-mono text-xl leading-tight font-semibold wrap-anywhere text-primary tabular-nums">
            {typeof value === "number" ? countFormatter.format(value) : value}
          </dd>
        </dl>
      ))}
    </div>
  )
}

function BookingNotifications({
  notifications = [],
}: {
  notifications: CustomerAnalytics["bookingNotifications"]
}) {
  return (
    <Card>
      <CardHeader>
        <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold">
          <Bell size={20} aria-hidden="true" /> Booking notifications
        </h2>
      </CardHeader>
      <CardContent>
        {notifications.length ? (
          <ul className="divide-y">
            {notifications.map(({ _id, eventName, status, updatedAt, note }) => {
              const accepted = status === "CONFIRMED"
              const Icon = accepted ? CircleCheck : CircleX

              return (
                <li key={`${_id}-${status}`} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                  <Icon
                    size={18}
                    aria-hidden="true"
                    className={accepted ? "mt-0.5 shrink-0 text-emerald-700 dark:text-emerald-300" : "mt-0.5 shrink-0 text-destructive"}
                  />
                  <div className="min-w-0 space-y-1 text-sm">
                    <p className="font-medium wrap-anywhere">
                      {accepted ? "Booking accepted" : "Booking rejected"} · {eventName}
                    </p>
                    <p className="text-muted-foreground">{formatBookingDate(updatedAt)} (Dhaka)</p>
                    {note && <p className="wrap-anywhere whitespace-pre-line">{note}</p>}
                    <Link href={`/dashboard/customer/bookings/${_id}`} className="underline underline-offset-4">
                      <span>View booking<span className="sr-only"> for {eventName}</span></span>
                    </Link>
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">
            You’ll see a notification here when a caterer accepts or rejects your request.
          </p>
        )}
      </CardContent>
    </Card>
  )
}

function RecentBookings({
  bookings,
}: {
  bookings: CustomerAnalytics["recentBookings"]
}) {
  return (
    <Card>
      <CardHeader className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-serif text-2xl font-semibold">Recent bookings</h2>
        <Link
          href="/dashboard/customer/bookings"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          View my bookings
        </Link>
      </CardHeader>
      <CardContent>
        {bookings.length ? (
          <Table aria-label="Recent bookings" className="min-w-[32rem]">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Package</TableHead>
                <TableHead scope="col">Event date (Dhaka)</TableHead>
                <TableHead scope="col">Booking status</TableHead>
                <TableHead scope="col">Payment status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookings.map((booking) => (
                <TableRow key={booking._id}>
                  <TableCell data-label="Package" className="max-w-56 font-medium wrap-anywhere whitespace-normal">
                    <Link
                      href={`/dashboard/customer/bookings/${booking._id}`}
                      className="underline decoration-muted-foreground/50 underline-offset-4 hover:decoration-current"
                    >
                      {booking.packageName}
                    </Link>
                  </TableCell>
                  <TableCell data-label="Event date (Dhaka)">{formatBookingDate(booking.eventDate)}</TableCell>
                  <TableCell data-label="Booking status">
                    <Badge variant="secondary">
                      {formatBookingStatus(booking.bookingStatus)}
                    </Badge>
                  </TableCell>
                  <TableCell data-label="Payment status">
                    <Badge variant="outline">
                          {formatPaymentStatus(booking)}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <p className="text-sm text-muted-foreground">
            You haven’t requested any bookings yet.
          </p>
        )}
      </CardContent>
    </Card>
  )
}

function BookingCounts({
  title,
  column,
  empty,
  entries,
}: {
  title: string
  column: string
  empty: string
  entries: { id: string; name: string; count: number }[]
}) {
  return (
    <Card>
      <CardHeader>
        <h2 className="font-serif text-2xl font-semibold">{title}</h2>
      </CardHeader>
      <CardContent>
        {entries.length ? (
          <Table aria-label={title}>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">{column}</TableHead>
                <TableHead scope="col" className="text-right">
                  Bookings
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map(({ id, name, count }) => (
                <TableRow key={id}>
                  <TableCell className="font-medium wrap-anywhere whitespace-normal">
                    {name}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {countFormatter.format(count)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <p className="text-sm text-muted-foreground">{empty}</p>
        )}
      </CardContent>
    </Card>
  )
}

function BusinessCharts({
  data,
  platform,
}: {
  data: BusinessAnalytics
  platform: boolean
}) {
  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <Card className="min-w-0">
        <CardHeader>
          <h2 className="font-serif text-2xl font-semibold">
            {platform ? "Monthly platform revenue" : "Monthly revenue"}
          </h2>
          {data.monthlyRevenue.length > 0 && (
            <p className="text-sm text-muted-foreground">BDT · Dhaka time</p>
          )}
        </CardHeader>
        <CardContent>
          {data.monthlyRevenue.length ? (
            <RevenueChart data={data.monthlyRevenue} />
          ) : (
            <p className="text-sm text-muted-foreground">
              No verified payments yet.
            </p>
          )}
        </CardContent>
      </Card>
      <Card className="min-w-0">
        <CardHeader>
          <h2 className="font-serif text-2xl font-semibold">
            Booking status distribution
          </h2>
        </CardHeader>
        <CardContent>
          {data.bookingStatusDistribution.length ? (
            <BookingStatusChart data={data.bookingStatusDistribution} />
          ) : (
            <p className="text-sm text-muted-foreground">
              No bookings to display yet.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export async function AnalyticsOverview({
  role,
  request,
}: {
  role: DashboardRole
  request: (path: string) => Promise<Response>
}) {
  const data = await getAnalytics(request).catch(() => null)

  if (role === "CUSTOMER" && data && "recentBookings" in data) {
    return (
      <div className="space-y-5">
        <BookingNotifications notifications={data.bookingNotifications} />
        <Metrics
          items={[
            { label: "Total bookings", value: data.totalBookings },
            { label: "Pending requests", value: data.pendingRequests },
            { label: "Confirmed bookings", value: data.confirmedBookings },
            { label: "Completed events", value: data.completedEvents },
            {
              label: "Total amount paid",
              value: formatPackagePrice(data.totalAmountPaid),
            },
          ]}
        />
        <RecentBookings bookings={data.recentBookings} />
      </div>
    )
  }

  if (
    role !== "CUSTOMER" &&
    data &&
    "popularPackages" in data &&
    (role === "ADMIN"
      ? "bookingsByManager" in data
      : "confirmedBookings" in data)
  ) {
    const items = [
      ...("bookingsByManager" in data
        ? [
            { label: "Registered customers", value: data.totalCustomers },
            { label: "Catering managers", value: data.totalManagers },
          ]
        : []),
      { label: "Catering packages", value: data.totalPackages },
      {
        label: role === "MANAGER" ? "Total booking requests" : "Total bookings",
        value: data.totalBookings,
      },
      ...("confirmedBookings" in data
        ? [{ label: "Confirmed bookings", value: data.confirmedBookings }]
        : []),
      { label: "Completed events", value: data.completedEvents },
      {
        label: "Total revenue received",
        value: formatPackagePrice(data.totalRevenueReceived),
      },
      ...(role === "MANAGER" && "successfulTransactions" in data
        ? [
            {
              label: "Successful transactions",
              value: data.successfulTransactions,
            },
          ]
        : []),
      {
        label: "Completed awaiting payment",
        value: data.completedAwaitingPayment,
      },
    ]
    return (
      <div className="space-y-5">
        <Metrics items={items} />
        <BusinessCharts data={data} platform={role === "ADMIN"} />
        <div
          className={
            "grid items-start gap-5" +
            (role === "ADMIN" ? " xl:grid-cols-2" : "")
          }
        >
          {"bookingsByManager" in data && (
            <BookingCounts
              title="Bookings by manager"
              column="Manager"
              empty="No catering managers yet."
              entries={data.bookingsByManager.map(
                ({ managerId, managerName, bookingCount }) => ({
                  id: managerId,
                  name: managerName,
                  count: bookingCount,
                })
              )}
            />
          )}
          <BookingCounts
            title="Most popular catering packages"
            column="Package"
            empty="No packages have been booked yet."
            entries={data.popularPackages.map(
              ({ packageId, packageName, bookingCount }) => ({
                id: packageId,
                name: packageName,
                count: bookingCount,
              })
            )}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <p role="alert" className="text-sm text-destructive">
        Dashboard analytics are unavailable. Try again.
      </p>
      <AnalyticsRetry />
    </div>
  )
}
