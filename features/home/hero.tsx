import { cn } from "@/lib/utils"
import Image from "next/image"
import { ArrowRight } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"

const highlights = [
  ["Full menus", "See every dish included"],
  ["Fixed prices", "One rate per guest"],
  ["৳0 deposit", "No advance payment"],
  ["3 steps", "From menu to event"],
]

export function Hero() {
  return (
    <section
      className="frame pt-10 pb-12 lg:pt-16 lg:pb-14"
      aria-labelledby="hero-title"
    >
      <div className="grid items-center gap-8 md:grid-cols-2 md:gap-[5%]">
        <div>
          <p className="text-sm font-medium text-[var(--accent-ink)]">
            Event catering in Dhaka
          </p>
          <h1
            id="hero-title"
            className="display mt-4 text-[clamp(2.5rem,4vw,3.5rem)] leading-[1.08] tracking-[-0.04em]"
          >
            Find the right menu for your gathering
          </h1>
          <p className="mt-5 max-w-lg leading-relaxed text-[var(--muted-ink)]">
            Compare menus for weddings, office lunches and private parties. See
            every dish and the price per guest before you book.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="#services"
              className={cn(
                buttonVariants(),
                "h-11 bg-[#056047] px-4 text-white hover:bg-[#064834] max-[370px]:w-full"
              )}
            >
              Explore menus <ArrowRight />
            </a>
            <a
              href="#partner"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-11 border-slate-300 px-4 text-current max-[370px]:w-full"
              )}
            >
              Become a partner
            </a>
          </div>
        </div>
        <figure className="relative aspect-[1.43] overflow-hidden rounded-2xl md:aspect-auto md:min-h-[325px] md:self-stretch lg:min-h-[clamp(335px,28vw,390px)]">
          <Image
            src="/reception.jpg"
            alt="A long reception table set with glassware and fresh flowers"
            fill
            priority
            sizes="(max-width:767px) 90vw, (max-width:1280px) 45vw, 560px"
            className="object-cover"
          />
          <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-slate-950/80 to-transparent px-6 pt-16 pb-5 text-sm font-medium text-white">
            Pay only after your event
          </figcaption>
        </figure>
      </div>
      <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-current/10 pt-8 md:grid-cols-4">
        {highlights.map(([title, description]) => (
          <div key={title}>
            <dt className="text-lg font-semibold tracking-tight">{title}</dt>
            <dd className="mt-1 text-sm text-[var(--muted-ink)]">
              {description}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
