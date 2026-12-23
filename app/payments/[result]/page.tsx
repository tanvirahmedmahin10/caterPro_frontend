import Link from "next/link"
import { notFound } from "next/navigation"
import { CircleAlert, CircleCheck, CircleX } from "lucide-react"
import { Brand } from "@/components/layout/brand"
import { buttonVariants } from "@/components/ui/button"
import { verifyDashboardSession } from "@/lib/dashboard-auth"
import { PaymentToast } from "./payment-toast"

export const metadata = { title: "Checkout Result | CaterPro" }

const results = {
  success: {
    title: "Payment verified",
    message: "You can see the updated payment status in My Bookings.",
    Icon: CircleCheck,
    color: "text-emerald-700 dark:text-emerald-400",
  },
  pending: {
    title: "Payment awaiting verification",
    message: "Check My Bookings for the latest payment status.",
    Icon: CircleAlert,
    color: "text-muted-foreground",
  },
  failed: {
    title: "Payment failed",
    message:
      "SSLCommerz returned a failed result. You can return to My Bookings to review your booking.",
    Icon: CircleAlert,
    color: "text-destructive",
  },
  cancelled: {
    title: "Checkout cancelled",
    message:
      "SSLCommerz returned a cancellation result. You can return to My Bookings to review your booking.",
    Icon: CircleX,
    color: "text-muted-foreground",
  },
}

async function isVerifiedPayment(id: string | string[] | undefined) {
  if (typeof id !== "string" || !/^[a-f0-9]{24}$/.test(id)) return false
  const session = await verifyDashboardSession()
  if (session.status !== "verified" || session.role !== "CUSTOMER") return false
  try {
    const response = await session.request(`/api/v1/payments/${id}`)
    if (!response.ok) return false
    const { data } = await response.json()
    return data?._id === id && data.status === "PAID" && data.verified === true
  } catch {
    return false
  }
}

export default async function PaymentResultPage({
  params,
  searchParams,
}: {
  params: Promise<{ result: string }>
  searchParams: Promise<{ paymentId?: string | string[] }>
}) {
  const { result: requested } = await params
  const result = requested === "success" && !(await isVerifiedPayment((await searchParams).paymentId))
    ? "pending"
    : requested
  if (result !== "success" && result !== "pending" && result !== "failed" && result !== "cancelled")
    notFound()

  const { title, message, Icon, color } = results[result]
  return (
    <main className="mx-auto grid min-h-svh w-full max-w-lg content-center gap-5 px-6 py-12">
      <Brand />
      {(result === "success" || result === "failed") && (
        <PaymentToast result={result} message={title} />
      )}
      <Icon aria-hidden="true" className={"mt-3 size-10 " + color} />
      <h1 className="font-serif text-4xl font-semibold tracking-tight">
        {title}
      </h1>
      <p className="leading-7 text-muted-foreground">{message}</p>
      <div>
        <Link href="/dashboard/customer/bookings" className={buttonVariants()}>
          Back to My Bookings
        </Link>
      </div>
    </main>
  )
}
