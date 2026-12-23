import Image from "next/image"
import Link from "next/link"
import { Suspense } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { LoadingSkeleton, Skeleton } from "@/components/ui/skeleton"
import { listPublicCategoryCards } from "@/features/packages/public-package-api"

async function CategoryCards() {
  const categories = await listPublicCategoryCards(5).catch(() => null)

  if (!categories?.length) {
    return (
      <p className="mt-4 text-sm text-[var(--muted-ink)]">
        {categories
          ? "No catering categories are available yet."
          : "Catering categories are temporarily unavailable."}
      </p>
    )
  }

  return (
    <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {categories.map(({ _id, name, image }) => (
        <li key={_id} className="min-w-0">
          <Link
            href={{ pathname: "/packages", query: { categoryId: _id } }}
            prefetch={false}
            className="group block h-full rounded-xl focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)] focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <Card className="h-full gap-0 bg-[var(--wash)] py-0 text-[var(--ink)]">
              <div className="relative aspect-[3/2] overflow-hidden bg-muted">
                <Image
                  src={image}
                  alt=""
                  fill
                  unoptimized
                  sizes="(min-width: 1024px) 18vw, (min-width: 640px) 30vw, 45vw"
                  className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
                />
              </div>
              <CardContent className="flex flex-1 items-center px-3 py-3 text-sm font-semibold wrap-anywhere group-hover:text-[var(--accent-ink)] sm:px-4 sm:text-base">
                {name}
              </CardContent>
            </Card>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function PopularCategories() {
  return (
    <section
      aria-labelledby="popular-categories-heading"
      className="frame border-b border-current/10 py-12 md:py-16"
    >
      <h2 id="popular-categories-heading" className="section-title">
        Popular Catering Categories
      </h2>
      <Suspense
        fallback={
          <LoadingSkeleton label="Loading catering categories…" className="mt-6">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {[0, 1, 2, 3, 4].map((category) => (
                <div key={category} className="overflow-hidden rounded-xl border">
                  <Skeleton className="aspect-[3/2] rounded-none" />
                  <Skeleton className="m-3 h-4 w-2/3" />
                </div>
              ))}
            </div>
          </LoadingSkeleton>
        }
      >
        <CategoryCards />
      </Suspense>
    </section>
  )
}
