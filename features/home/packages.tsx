import Link from "next/link"
import { Suspense } from "react"
import { ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { PackageGridSkeleton } from "@/features/packages/package-grid-skeleton"
import {
  listPublicCategories,
  listPublicPackages,
} from "@/features/packages/public-package-api"
import { PublicPackageCard } from "@/features/packages/public-package-card"

async function FeaturedPackages() {
  const [packages, categories] = await Promise.all([
    listPublicPackages(
      new URLSearchParams({ isFeatured: "true", sort: "newest", limit: "6" }),
      true
    ).catch(() => null),
    listPublicCategories().catch(() => []),
  ])

  if (!packages) {
    return <p className="mt-6 text-sm">Catering packages are temporarily unavailable.</p>
  }
  if (packages.data.length === 0) {
    return <p className="mt-6 text-sm">No catering packages are featured right now.</p>
  }

  const categoryNames = new Map(categories.map(({ _id, name }) => [_id, name]))

  return (
    <div className="mt-7 grid auto-rows-fr gap-x-7 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-9">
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
    <section className="frame scroll-mt-6 py-9 md:py-11" id="services">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="section-title">Featured packages</h2>
        <Link
          href="/packages"
          className={cn(buttonVariants({ variant: "link" }), "h-10 px-0 font-semibold")}
        >
          View all packages <ArrowRight size={18} />
        </Link>
      </div>
      <Suspense fallback={<PackageGridSkeleton className="mt-7" />}>
        <FeaturedPackages />
      </Suspense>
    </section>
  )
}
