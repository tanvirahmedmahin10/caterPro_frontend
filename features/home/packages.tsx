import Link from "next/link"
import { Suspense } from "react"
import { ArrowRight } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import {
  listPublicCategories,
  listPublicPackages,
} from "@/features/packages/public-package-api"
import { PublicPackageCard } from "@/features/packages/public-package-card"

async function FeaturedPackages() {
  const [packages, categories] = await Promise.all([
    listPublicPackages(
      new URLSearchParams({ isFeatured: "true", sort: "newest", limit: "6" })
    ).catch(() => null),
    listPublicCategories().catch(() => []),
  ])

  if (!packages) {
    return (
      <p className="mt-6 text-sm">
        Catering packages are temporarily unavailable.
      </p>
    )
  }
  if (!packages.data.length) {
    return (
      <p className="mt-6 text-sm">No packages are featured right now. Browse all packages to see what’s available.</p>
    )
  }

  const categoryNames = new Map(categories.map(({ _id, name }) => [_id, name]))
  return (
    <div className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {packages.data.map((item) => (
        <PublicPackageCard
          key={item._id}
          item={item}
          category={categoryNames.get(item.categoryId) ?? "Catering"}
          headingLevel={3}
        />
      ))}
    </div>
  )
}

export function Packages() {
  return (
    <section className="frame py-12 md:py-16" id="services">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="section-title">Featured catering packages</h2>
        <Link
          href="/packages"
          className={buttonVariants({
            variant: "link",
            className: "px-0 text-[var(--accent-ink)]",
          })}
        >
          View all packages <ArrowRight size={18} />
        </Link>
      </div>
      <Suspense
        fallback={
          <p role="status" className="mt-6 text-sm">
            Loading catering packages…
          </p>
        }
      >
        <FeaturedPackages />
      </Suspense>
    </section>
  )
}
