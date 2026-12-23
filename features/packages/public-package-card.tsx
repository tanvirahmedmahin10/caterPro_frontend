import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, Users } from "lucide-react"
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
  return (
    <article className="group flex min-w-0 flex-col">
      <div className="relative aspect-[3/2] overflow-hidden rounded-2xl bg-muted">
        <Image
          src={item.image}
          alt=""
          fill
          unoptimized
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
          className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
        />
      </div>
      <p className="mt-4 text-sm font-medium text-[var(--accent-ink,var(--foreground))]">
        {category}
      </p>
      <Heading className="display font-serif font-semibold mt-1 text-2xl leading-tight wrap-anywhere">
        {item.name}
      </Heading>
      <p className="mt-2 mb-5 line-clamp-2 text-sm leading-6 wrap-anywhere text-[var(--muted-ink,var(--muted-foreground))]">
        {item.description}
      </p>
      <div className="mt-auto space-y-4 border-t border-current/15 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span>
            <strong className="font-mono text-lg">
              {formatPackagePrice(item.pricePerPerson)}
            </strong>{" "}
            / person
          </span>
          <span className="flex items-center gap-2">
            <Users size={16} aria-hidden="true" /> Min.{" "}
            <span className="font-mono">{item.minimumGuestCount}</span>{" "}
            guests
          </span>
        </div>
        <Link
          href={`/packages/${item._id}`}
          aria-label={`View details for ${item.name}`}
          className={buttonVariants({ variant: "outline" })}
        >
          View Details <ArrowUpRight aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}
