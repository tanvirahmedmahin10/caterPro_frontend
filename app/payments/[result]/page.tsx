import Link from "next/link"
import { notFound } from "next/navigation"
import { CircleAlert, CircleCheck, CircleX } from "lucide-react"
import { Brand } from "@/components/layout/brand"
import { buttonVariants } from "@/components/ui/button"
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

export default async function PaymentResultPage({
  params,
}: {
  params: Promise<{ result: string }>
}) {
  const { result } = await params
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
