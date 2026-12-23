import { cn } from "@/lib/utils"
import { HeroPhoto } from "./hero-photo"
import { ArrowRight } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"

const highlights = [
  ["Full menus", "See every dish included"],
  ["Fixed prices", "One rate per guest"],
  [
    <>
      <span className="font-mono">৳0</span> deposit
    </>,
    "No advance payment",
  ],
  ["3 steps", "From menu to event"],
] as const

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
              Explore menus
              <ArrowRight
                aria-hidden="true"
                className="motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover/button:translate-x-0.5 motion-safe:group-focus-visible/button:translate-x-0.5"
              />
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
        <HeroPhoto />
      </div>
      <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-current/10 pt-8 md:grid-cols-4">
        {highlights.map(([title, description]) => (
          <div key={description}>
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
