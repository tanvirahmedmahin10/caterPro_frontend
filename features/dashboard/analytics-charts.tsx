"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { formatBookingStatus } from "@/features/bookings/booking-date"
import { formatPackagePrice } from "@/features/packages/package-price"
import type { BusinessAnalytics } from "./analytics-api"

const revenueConfig = {
  amount: { label: "Revenue", color: "var(--primary)" },
} satisfies ChartConfig

const bookingConfig = {
  count: { label: "Bookings", color: "var(--chart-2)" },
} satisfies ChartConfig

const monthFormatter = new Intl.DateTimeFormat("en-BD", {
  month: "short",
  year: "2-digit",
  timeZone: "UTC",
})
const compactAmount = new Intl.NumberFormat("en-BD", { notation: "compact" })
const axisTick = { style: { fill: "var(--muted-foreground)" } }
const numericAxisTick = {
  style: { ...axisTick.style, fontFamily: "var(--font-jetbrains-mono)" },
}

function formatMonth(month: string) {
  const date = new Date(`${month}-01T00:00:00Z`)
  return Number.isNaN(date.getTime()) ? month : monthFormatter.format(date)
}

export function RevenueChart({
  data,
}: {
  data: BusinessAnalytics["monthlyRevenue"]
}) {
  return (
    <ChartContainer config={revenueConfig} className="h-60 w-full">
      <BarChart accessibilityLayer data={data} margin={{ top: 8, right: 8 }}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="month"
          tick={axisTick}
          tickFormatter={formatMonth}
          tickLine={false}
          axisLine={false}
          minTickGap={18}
        />
        <YAxis
          width={44}
          tick={numericAxisTick}
          tickLine={false}
          axisLine={false}
          allowDecimals={false}
          tickFormatter={(amount: number) => compactAmount.format(amount / 100)}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(month) => formatMonth(String(month))}
              formatter={(amount) => (
                <span>
                  Revenue <span className="font-mono">{formatPackagePrice(Number(amount))}</span>
                </span>
              )}
            />
          }
        />
        <Bar
          dataKey="amount"
          fill="var(--color-amount)"
          radius={[4, 4, 0, 0]}
          maxBarSize={42}
          isAnimationActive={false}
        />
      </BarChart>
    </ChartContainer>
  )
}

export function BookingStatusChart({
  data,
}: {
  data: BusinessAnalytics["bookingStatusDistribution"]
}) {
  return (
    <ChartContainer config={bookingConfig} className="h-60 w-full">
      <BarChart
        accessibilityLayer
        data={data}
        layout="vertical"
        margin={{ top: 8, right: 12 }}
      >
        <CartesianGrid horizontal={false} />
        <XAxis
          type="number"
          tick={numericAxisTick}
          allowDecimals={false}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          type="category"
          dataKey="status"
          tick={axisTick}
          width={79}
          tickFormatter={formatBookingStatus}
          tickLine={false}
          axisLine={false}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(status) => formatBookingStatus(String(status))}
            />
          }
        />
        <Bar
          dataKey="count"
          fill="var(--color-count)"
          radius={[0, 4, 4, 0]}
          maxBarSize={23}
          isAnimationActive={false}
        />
      </BarChart>
    </ChartContainer>
  )
}
