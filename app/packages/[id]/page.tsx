import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { formatPackagePrice } from "@/features/packages/package-price"
import {
  getPublicCategory,
  getPublicPackage,
} from "@/features/packages/public-package-api"

export const metadata = { title: "Package Details | CaterPro" }

export default async function PackageDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  if (!/^[a-f0-9]{24}$/i.test(id)) notFound()
  const item = await getPublicPackage(id)
  if (!item) notFound()
  const category = await getPublicCategory(item.categoryId)
  const { manager } = item

  return (
    <article className="frame space-y-10 py-7 md:space-y-14 md:py-10">
      <Link
        href="/packages"
        className={buttonVariants({ variant: "ghost" }) + " -ml-2"}
      >
        <ArrowLeft aria-hidden="true" /> All packages
      </Link>
      <div className="grid items-start gap-7 md:grid-cols-[1.25fr_1fr] lg:gap-12">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
          <Image
            src={item.image}
            alt=""
            fill
            unoptimized
            preload
            sizes="(min-width: 768px) 55vw, 90vw"
            className="object-cover"
          />
        </div>
        <div className="space-y-4 md:pt-2">
          {category && (
            <Badge variant="outline" className="max-w-full">
              {category.name}
            </Badge>
          )}
          <h1 className="display text-4xl leading-tight tracking-tight wrap-anywhere sm:text-5xl">
            {item.name}
          </h1>
          <p className="leading-7 wrap-anywhere whitespace-pre-line text-[var(--muted-ink)]">
            {item.description}
          </p>
          <dl className="flex flex-wrap gap-x-10 gap-y-3 border-y border-current/10 py-4">
            <div>
              <dt className="text-sm text-[var(--muted-ink)]">
                Price per person
              </dt>
              <dd className="text-xl font-semibold">
                {formatPackagePrice(item.pricePerPerson)}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-[var(--muted-ink)]">
                Minimum guests
              </dt>
              <dd className="text-xl font-semibold">
                {item.minimumGuestCount}
              </dd>
            </div>
          </dl>
          <div className="space-y-2">
            <Button
              size="lg"
              disabled
              aria-describedby="booking-status"
              className="bg-[#056047] text-white"
            >
              Book This Package
            </Button>
            <p id="booking-status" className="text-sm text-[var(--muted-ink)]">
              Online booking is coming soon.
            </p>
          </div>
        </div>
      </div>
      <div className="grid items-start gap-10 border-t border-current/10 pt-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-14">
        <div className="space-y-8">
          <section aria-labelledby="menu-heading">
            <h2 id="menu-heading" className="section-title">
              Included menu
            </h2>
            <ul className="mt-4 divide-y divide-current/10">
              {item.menuItems.map((menu, index) => (
                <li key={index} className="flex items-start gap-4 py-4">
                  {menu.image && (
                    <Image
                      src={menu.image}
                      alt=""
                      width={80}
                      height={80}
                      unoptimized
                      className="size-16 shrink-0 rounded-lg bg-muted object-cover sm:size-20"
                    />
                  )}
                  <div className="min-w-0 wrap-anywhere">
                    <h3 className="font-semibold">{menu.name}</h3>
                    <p className="text-sm text-[var(--accent-ink)]">
                      {menu.category}
                    </p>
                    <p className="mt-1 text-sm leading-6 whitespace-pre-line text-[var(--muted-ink)]">
                      {menu.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
          {item.additionalInformation && (
            <section
              aria-labelledby="information-heading"
              className="space-y-3 border-t border-current/10 pt-6"
            >
              <h2 id="information-heading" className="display text-2xl">
                Additional information
              </h2>
              <p className="leading-7 wrap-anywhere whitespace-pre-line text-[var(--muted-ink)]">
                {item.additionalInformation}
              </p>
            </section>
          )}
        </div>
        <section
          aria-labelledby="manager-heading"
          className="min-w-0 space-y-3 rounded-2xl bg-[var(--wash)] p-5 wrap-anywhere sm:p-7"
        >
          <h2 id="manager-heading" className="display text-2xl">
            Your caterer
          </h2>
          {manager.businessImage &&
            /^https?:\/\//i.test(manager.businessImage) && (
              <Image
                src={manager.businessImage}
                alt=""
                width={80}
                height={80}
                unoptimized
                className="size-18 rounded-lg bg-muted object-cover"
              />
            )}
          {manager.businessName && (
            <p className="text-lg font-semibold">{manager.businessName}</p>
          )}
          <p>
            <span className="text-[var(--muted-ink)]">Catering manager</span> ·{" "}
            {manager.name}
          </p>
          {manager.businessDescription && (
            <p className="text-sm leading-6 whitespace-pre-line">
              {manager.businessDescription}
            </p>
          )}
          {(manager.businessAddress || manager.businessPhone) && (
            <dl className="space-y-2 border-t border-current/10 pt-3 text-sm">
              {manager.businessAddress && (
                <div>
                  <dt className="font-medium">Business address</dt>
                  <dd>{manager.businessAddress}</dd>
                </div>
              )}
              {manager.businessPhone && (
                <div>
                  <dt className="font-medium">Business phone</dt>
                  <dd>{manager.businessPhone}</dd>
                </div>
              )}
            </dl>
          )}
        </section>
      </div>
    </article>
  )
}
