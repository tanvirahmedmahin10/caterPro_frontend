import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { contactEmail } from "@/lib/contact"

export const metadata = {
  title: "Contact | CaterPro",
  description:
    "Get in touch about CaterPro bookings and catering partnerships.",
}

export default function ContactPage() {
  return (
    <div className="frame max-w-3xl space-y-8 py-12 md:py-20">
      <div className="space-y-4">
        <h1 className="display text-4xl tracking-tight sm:text-5xl">Contact</h1>
        <p className="leading-7 text-[var(--muted-ink)]">
          Get in touch about bookings or listing your catering business in
          Dhaka.
        </p>
        {contactEmail ? (
          <a
            href={`mailto:${contactEmail}`}
            className="font-medium wrap-anywhere text-[var(--accent-ink)] underline underline-offset-4"
          >
            {contactEmail}
          </a>
        ) : (
          <p className="text-sm text-[var(--muted-ink)]">
            Send Your Email inquiries to tanvirahmedmahin@gmail.com .
          </p>
        )}
      </div>
      <section
        id="partners"
        aria-labelledby="partners-heading"
        className="scroll-mt-8 space-y-3 border-t border-current/10 pt-6"
      >
        <h2 id="partners-heading" className="display text-2xl">
          Catering partnerships
        </h2>
        <p className="leading-7 text-[var(--muted-ink)]">
          To list your services, share your business name, service area, and the
          kinds of events you cater.
        </p>
        {contactEmail && (
          <a
            href={`mailto:${contactEmail}?subject=Catering%20partnership`}
            className={buttonVariants({ variant: "outline" })}
          >
            Email about partnerships
          </a>
        )}
      </section>
      <Link href="/packages" className={buttonVariants({ variant: "outline" })}>
        Browse packages
      </Link>
    </div>
  )
}
