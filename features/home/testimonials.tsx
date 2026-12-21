import Image from "next/image"
import { Star } from "lucide-react"
import { authServerURL } from "@/lib/auth-url"

type Testimonial = {
  _id: string
  customerName: string
  customerImage?: string
  rating: number
  comment: string
}

async function listTestimonials() {
  const response = await fetch(new URL("/api/v1/reviews", authServerURL), {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) throw new Error("Couldn’t load testimonials.")
  const { data }: { data: Testimonial[] } = await response.json()
  return data
}

export async function Testimonials() {
  const reviews = await listTestimonials().catch(() => [])
  if (!reviews.length) return null

  return (
    <section
      aria-labelledby="testimonials-title"
      className="border-y border-current/10 bg-[var(--wash)] py-16 md:py-20"
    >
      <div className="frame">
        <h2 id="testimonials-title" className="section-title">
          What customers say
        </h2>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => (
            <li
              key={review._id}
              className="min-w-0 rounded-2xl border border-current/10 bg-[var(--paper)] p-5 sm:p-6"
            >
              <figure className="flex h-full flex-col gap-4">
                <div
                  aria-label={`${review.rating} out of 5 stars`}
                  role="img"
                  className="flex gap-1 text-[var(--accent-ink)]"
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      aria-hidden="true"
                      size={16}
                      fill={star <= review.rating ? "currentColor" : "none"}
                    />
                  ))}
                </div>
                <blockquote className="flex-1 leading-7 wrap-anywhere whitespace-pre-line">
                  {review.comment}
                </blockquote>
                <figcaption className="flex items-center gap-3 border-t border-current/10 pt-4">
                  {review.customerImage ? (
                    <Image
                      src={review.customerImage}
                      alt=""
                      width={40}
                      height={40}
                      unoptimized
                      referrerPolicy="no-referrer"
                      className="size-10 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="grid size-10 shrink-0 place-items-center rounded-full bg-[var(--wash)] font-medium"
                    >
                      {review.customerName.trim().slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <span className="text-sm font-medium wrap-anywhere">
                    {review.customerName}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
