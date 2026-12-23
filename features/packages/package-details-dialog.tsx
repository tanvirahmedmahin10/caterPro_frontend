"use client"

import Image from "next/image"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { LoadingSkeleton, Skeleton } from "@/components/ui/skeleton"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  packageApi,
  type ManagedPackage,
  type PackageCategory,
} from "./package-api"
import { formatPackagePrice } from "./package-price"

export function PackageDetailsDialog({
  item,
  categories,
  showModerationDetails,
  onClose,
}: {
  item: ManagedPackage
  categories: PackageCategory[] | null
  showModerationDetails: boolean
  onClose: () => void
}) {
  const [details, setDetails] = useState<ManagedPackage | null>(null)
  const [error, setError] = useState("")
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    packageApi.detail(item._id, controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setDetails(data)
      },
      (error: unknown) => {
        if (!controller.signal.aborted)
          setError(
            error instanceof Error
              ? error.message
              : "Couldn’t load package details."
          )
      }
    )
    return () => controller.abort()
  }, [item._id, attempt])

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-5 sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="wrap-anywhere">
            {details?.name ?? item.name}
          </DialogTitle>
          <DialogDescription>
            Package details and included menu
          </DialogDescription>
        </DialogHeader>
        {error ? (
          <div className="space-y-2">
            <p role="alert" className="text-destructive">
              {error}
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setError("")
                setAttempt((current) => current + 1)
              }}
            >
              Retry
            </Button>
          </div>
        ) : !details ? (
          <LoadingSkeleton label="Loading package details…">
            <Skeleton className="aspect-video rounded-lg" />
            <Skeleton className="mt-4 h-5 w-2/3" />
            <Skeleton className="mt-3 h-4 w-full" />
          </LoadingSkeleton>
        ) : (
          <>
            <Image
              src={details.image}
              alt=""
              width={520}
              height={220}
              unoptimized
              referrerPolicy="no-referrer"
              className="max-h-44 w-full rounded-lg bg-muted object-cover"
            />
            <p className="wrap-anywhere whitespace-pre-line">
              {details.description}
            </p>
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2">
              <dt className="text-muted-foreground">Category</dt>
              <dd className="wrap-anywhere">
                {categories?.find(
                  (category) => category._id === details.categoryId
                )?.name ?? "Category unavailable"}
              </dd>
              <dt className="text-muted-foreground">Price per person</dt>
              <dd className="font-mono">{formatPackagePrice(details.pricePerPerson)}</dd>
              <dt className="text-muted-foreground">Minimum guests</dt>
              <dd className="font-mono">{details.minimumGuestCount}</dd>
              <dt className="text-muted-foreground">Availability</dt>
              <dd>{details.isAvailable ? "Available" : "Unavailable"}</dd>
              <dt className="text-muted-foreground">Visibility</dt>
              <dd>{details.isVisible ? "Visible" : "Hidden"}</dd>
              {showModerationDetails && (
                <>
                  <dt className="text-muted-foreground">Manager ID</dt>
                  <dd className="wrap-anywhere">{details.managerId}</dd>
                  <dt className="text-muted-foreground">Featured</dt>
                  <dd>{details.isFeatured ? "Yes" : "No"}</dd>
                </>
              )}
            </dl>
            <section className="space-y-2 border-t pt-3">
              <h3 className="font-medium">Menu items</h3>
              <ul className="divide-y">
                {details.menuItems.map((menu, index) => (
                  <li key={index} className="flex gap-3 py-2">
                    {menu.image && (
                      <Image
                        src={menu.image}
                        alt=""
                        width={48}
                        height={48}
                        unoptimized
                        referrerPolicy="no-referrer"
                        className="size-12 shrink-0 rounded-md bg-muted object-cover"
                      />
                    )}
                    <div className="min-w-0 wrap-anywhere">
                      <p className="font-medium">{menu.name}</p>
                      <p className="text-muted-foreground">{menu.category}</p>
                      <p className="whitespace-pre-line">{menu.description}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
            {details.additionalInformation && (
              <section className="space-y-1 border-t pt-3">
                <h3 className="font-medium">Additional information</h3>
                <p className="wrap-anywhere whitespace-pre-line">
                  {details.additionalInformation}
                </p>
              </section>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
