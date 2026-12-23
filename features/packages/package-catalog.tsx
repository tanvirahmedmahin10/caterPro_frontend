import Link from "next/link"
import { redirect } from "next/navigation"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { CatalogFilters } from "@/features/packages/catalog-filters"
import { parsePackagePrice } from "@/features/packages/package-price"
import { PublicPackageCard } from "@/features/packages/public-package-card"
import {
  listPublicCategories,
  listPublicPackages,
} from "@/features/packages/public-package-api"

const packagesPerPage = 12

export type CatalogSearchParams = Promise<
  Record<string, string | string[] | undefined>
>

function catalogHref(basePath: string, filters: URLSearchParams, page: number) {
  const query = new URLSearchParams(filters)
  if (page > 1) query.set("page", String(page))
  return query.size ? `${basePath}?${query}` : basePath
}

export async function PackageCatalog({
  searchParams,
  basePath = "/packages",
}: {
  searchParams: CatalogSearchParams
  basePath?: string
}) {
  const inDashboard = basePath !== "/packages"
  const params = await searchParams
  const filters = new URLSearchParams()
  for (const key of ["search", "categoryId", "guestCount", "minPrice", "maxPrice", "sort"]) {
    const value = params[key]
    if (typeof value === "string" && value.trim())
      filters.set(key, value.trim())
  }

  const apiQuery = new URLSearchParams(filters)
  const min = filters.get("minPrice")
  const max = filters.get("maxPrice")
  const minPrice = min === null ? undefined : parsePackagePrice(min, true)
  const maxPrice = max === null ? undefined : parsePackagePrice(max, true)
  let filterError = ""
  if (minPrice === null || maxPrice === null) {
    filterError = "Enter nonnegative BDT prices with up to two decimal places."
  } else if (
    minPrice !== undefined &&
    maxPrice !== undefined &&
    minPrice > maxPrice
  ) {
    filterError = "The maximum price must be at least the minimum price."
  }
  const search = filters.get("search")
  const categoryId = filters.get("categoryId")
  const guests = filters.get("guestCount")
  if (guests && (!/^\d+$/.test(guests) || !Number.isSafeInteger(Number(guests)) || Number(guests) < 1)) {
    filterError = "Enter a whole number of guests greater than zero."
  }
  const sort = filters.get("sort")
  if (
    (search && search.length > 100) ||
    (categoryId && !/^[a-f0-9]{24}$/i.test(categoryId)) ||
    (sort && sort !== "priceAsc" && sort !== "priceDesc")
  ) {
    filterError = "Check your filters and try again."
  }

  if (minPrice != null) apiQuery.set("minPrice", String(minPrice))
  if (maxPrice != null) apiQuery.set("maxPrice", String(maxPrice))
  const requestedPage =
    typeof params.page === "string" && /^\d+$/.test(params.page)
      ? Number(params.page)
      : 1
  const page =
    requestedPage > 0 && Number.isSafeInteger(requestedPage * packagesPerPage)
      ? requestedPage
      : 1
  apiQuery.set("page", String(page))
  apiQuery.set("limit", String(packagesPerPage))

  const narrowed = Boolean(search || guests || categoryId || min || max)
  const [categories, results, available] = await Promise.all([
    listPublicCategories().catch(() => []),
    filterError ? null : listPublicPackages(apiQuery, filters.size === 0 && page === 1),
    !filterError && narrowed
      ? listPublicPackages(new URLSearchParams({ limit: "1" }), true)
      : null,
  ])
  const categoryNames = new Map(categories.map(({ _id, name }) => [_id, name]))
  if (
    results &&
    results.meta.totalPages > 0 &&
    page > results.meta.totalPages
  ) {
    redirect(catalogHref(basePath, filters, results.meta.totalPages))
  }
  const total = available?.meta.total ?? results?.meta.total
  const totalPages = results?.meta.totalPages ?? 0

  return (
    <>
      <section
        aria-labelledby="catalog-heading"
        className={cn(
          "border-b border-current/10",
          !inDashboard && "bg-[var(--wash)]"
        )}
      >
        <div
          className={cn(
            "space-y-6",
            inDashboard ? "pb-6" : "frame py-8 md:py-10"
          )}
        >
          <h1
            id="catalog-heading"
            className={cn(
              "text-3xl tracking-tight sm:text-4xl lg:text-[2.375rem]",
              inDashboard ? "font-serif font-semibold" : "display"
            )}
          >
            All Catering Packages
          </h1>
          <CatalogFilters
            key={filters.toString()}
            filters={filters}
            categories={categories}
            error={filterError}
            action={basePath}
            page={page}
          />
        </div>
      </section>
      {results && (
        <section
          aria-label="Package results"
          className={cn("@container min-h-72 py-8", !inDashboard && "frame")}
        >
          <p
            className="mb-6 text-sm text-[var(--muted-ink,var(--muted-foreground))]"
            role="status"
          >
            {total} available {total === 1 ? "package" : "packages"}
            {narrowed && <> · {results.meta.total} matching your filters</>}
          </p>
          {results.data.length ? (
            <div className="grid auto-rows-fr gap-x-7 gap-y-8 @min-[36rem]:grid-cols-2 @min-[57rem]:grid-cols-3 @min-[57rem]:gap-x-9">
              {results.data.map((item) => (
                <PublicPackageCard
                  key={item._id}
                  item={item}
                  category={categoryNames.get(item.categoryId) ?? "Catering"}
                />
              ))}
            </div>
          ) : (
            <p className="border-y border-current/10 py-8">
              {narrowed
                ? "No packages match these filters."
                : "There are no catering packages available right now."}
            </p>
          )}
          {totalPages > 1 && (
            <nav
              aria-label="Package pagination"
              className="mt-10 flex flex-wrap items-center justify-center gap-2 border-t border-current/10 pt-6 sm:gap-4"
            >
              {page > 1 && (
                <Link
                  href={catalogHref(basePath, filters, page - 1)}
                  className={buttonVariants({ variant: "outline" })}
                >
                  <ChevronLeft aria-hidden="true" /> Previous
                </Link>
              )}
              <span className="text-sm">
                Page {page} of {totalPages}
              </span>
              {page < totalPages && (
                <Link
                  href={catalogHref(basePath, filters, page + 1)}
                  className={buttonVariants({ variant: "outline" })}
                >
                  Next <ChevronRight aria-hidden="true" />
                </Link>
              )}
            </nav>
          )}
        </section>
      )}
    </>
  )
}
