import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { firstBookingDay } from "@/features/bookings/booking-date"
import { BookingForm } from "@/features/bookings/booking-form"
import { getPublicPackage } from "@/features/packages/public-package-api"
import { verifyDashboardSession } from "@/lib/dashboard-auth"

export const metadata = { title: "Request a Booking | CaterPro" }

export default async function BookPackagePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  if (!/^[a-f0-9]{24}$/i.test(id)) notFound()

  const packagePath = `/packages/${id}`
  const session = await verifyDashboardSession()
  if (session.status === "anonymous") {
    redirect(`/login?next=${encodeURIComponent(`${packagePath}/book`)}`)
  }

  if (session.status !== "verified" || session.role !== "CUSTOMER") {
    return (
      <section className="frame space-y-4 py-14">
        <h1 className="section-title">Request a booking</h1>
        <p role="alert">
          {session.status === "unavailable"
            ? "We couldn’t verify your session. Refresh to try again."
            : "Sign in with a customer account to request a booking."}
        </p>
        <Link
          href={packagePath}
          className={buttonVariants({ variant: "outline" })}
        >
          Back to package
        </Link>
      </section>
    )
  }

  const item = await getPublicPackage(id)
  if (!item) notFound()

  return (
    <section className="frame space-y-6 py-8 md:py-12">
      <Link
        href={packagePath}
        className={buttonVariants({ variant: "ghost" }) + " -ml-2"}
      >
        <ArrowLeft aria-hidden="true" /> Back to package
      </Link>
      <h1 className="display text-4xl tracking-tight sm:text-5xl">
        Request a booking
      </h1>
      <BookingForm
        item={{
          _id: item._id,
          name: item.name,
          image: item.image,
          pricePerPerson: item.pricePerPerson,
          minimumGuestCount: item.minimumGuestCount,
        }}
        firstDay={firstBookingDay()}
      />
    </section>
  )
}
