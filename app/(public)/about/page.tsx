import Image from "next/image"
import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"

export const metadata = {
  title: "About Us | CaterPro",
  description: "How CaterPro helps you find and book catering in Dhaka.",
}

export default function AboutPage() {
  return (
    <section
      aria-labelledby="about-heading"
      className="frame grid items-center gap-8 py-12 md:grid-cols-2 md:gap-12 md:py-20"
    >
      <div className="space-y-5">
        <h1
          id="about-heading"
          className="display text-4xl tracking-tight sm:text-5xl"
        >
          About Us
        </h1>
        <p className="max-w-lg leading-7 text-[var(--muted-ink)]">
          CaterPro connects hosts with local caterers in Dhaka for weddings,
          office lunches, and private gatherings. Compare menus, prices per
          guest, and minimum guest counts before you request a booking.
        </p>
        <p className="max-w-lg leading-7 text-[var(--muted-ink)]">
          Share your event details with the caterer to confirm your date. Pay
          the full amount after the catering service is complete.
        </p>
        <Link href="/packages" className={buttonVariants({ size: "lg" })}>
          Browse packages
        </Link>
      </div>
      <Image
        src="/banquet.jpg"
        width={900}
        height={700}
        alt="Freshly prepared dishes arranged for a buffet"
        sizes="(min-width: 768px) 45vw, 90vw"
        className="aspect-4/3 w-full rounded-2xl object-cover"
      />
    </section>
  )
}
