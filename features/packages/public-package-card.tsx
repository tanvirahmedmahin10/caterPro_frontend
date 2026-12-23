import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { formatPackagePrice } from "./package-price"
import type { PublicPackage } from "./public-package-api"

export function PublicPackageCard({
  item,
  category,
  headingLevel = 2,
}: {
  item: PublicPackage
  category: string
  headingLevel?: 2 | 3
}) {
  const Heading = headingLevel === 3 ? "h3" : "h2"
  const detailsHref = `/packages/${item._id}`
  const menuPreview = item.menuItems?.slice(0, 3).map(({ name }) => name).join(", ")

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-current/10 bg-[var(--paper,var(--card))]">
      <Link
        href={detailsHref}
        aria-label={`${item.name} package details`}
        prefetch={false}
        className="package-card-photo group relative block aspect-[3/2] shrink-0 overflow-hidden bg-muted focus-visible:outline-2 focus-visible:-outline-offset-4"
      >
        <Image
          src={item.image}
          alt=""
          fill
          unoptimized
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
          className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
        />
      </Link>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="text-xs font-semibold wrap-anywhere text-[var(--accent-ink,var(--foreground))]">
          {category}
        </p>
        <Heading className="mt-1.5 font-heading text-xl leading-tight font-semibold wrap-anywhere">
          {item.name}
        </Heading>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed wrap-anywhere text-[var(--muted-ink,var(--muted-foreground))]">
          {item.description}
        </p>
        {menuPreview && (
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed wrap-anywhere">
            {menuPreview}
          </p>
        )}
        <div className="mt-auto pt-3">
          <p className="text-xs text-[var(--muted-ink,var(--muted-foreground))]">
            Minimum <span className="font-mono">{item.minimumGuestCount}</span> guests
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-current/10 pt-3">
            <p className="text-xs text-[var(--muted-ink,var(--muted-foreground))]">
              <strong className="block font-mono text-sm text-[var(--ink,var(--foreground))]">
                {formatPackagePrice(item.pricePerPerson)}
              </strong>
              per person
            </p>
            <Link
              href={detailsHref}
              aria-label={`View details for ${item.name}`}
              className={cn(
                buttonVariants(),
                "h-10 px-3"
              )}
            >
              View Details <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
