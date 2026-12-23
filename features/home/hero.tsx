import { Suspense } from "react"
import { listPublicCategories } from "@/features/packages/public-package-api"
import { MenuFinder } from "./menu-finder"

const highlights = [
  ["Full menus", "See every dish included"],
  ["0 BDT", "Advance deposit"],
  ["Fixed pricing", "One rate per guest"],
  ["Booking updates", "Follow your event progress"],
]

async function Planner() {
  const categories = await listPublicCategories().catch(() => [])
  return <MenuFinder categories={categories} />
}

export function Hero() {
  return (
    <section aria-label="Find catering in Dhaka" className="pt-8 lg:pt-10">
      <p className="flex items-center justify-center gap-4 font-mono text-xs font-bold tracking-widest text-primary uppercase before:h-px before:w-11 before:bg-[#a6c8b8] after:h-px after:w-11 after:bg-[#a6c8b8]">
        Catering in Dhaka
      </p>
      <Suspense
        fallback={
          <div
            className="mt-6 h-96 animate-pulse bg-muted"
            role="status"
            aria-label="Loading menu finder"
          />
        }
      >
        <Planner />
      </Suspense>
      <dl className="frame grid grid-cols-2 gap-5 py-8 md:grid-cols-4 md:py-10">
        {highlights.map(([title, description]) => (
          <div key={title}>
            <dt
              className={`text-lg font-semibold tracking-tight lg:text-[1.375rem] ${title === "0 BDT" ? "font-mono" : ""}`}
            >
              {title}
            </dt>
            <dd className="mt-1 text-sm text-[var(--muted-ink)] lg:text-[15px]">
              {description}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
