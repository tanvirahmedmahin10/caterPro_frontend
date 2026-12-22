"use client"

import Link from "next/link"
import { Button, buttonVariants } from "@/components/ui/button"

export default function CustomerPackagesError({
  retry,
}: {
  retry: () => void
}) {
  return (
    <main className="mx-auto max-w-2xl space-y-4 px-6 py-12">
      <h1 className="font-serif text-3xl font-semibold">
        Catering packages unavailable
      </h1>
      <p role="alert">We couldn’t load catering packages. Please try again.</p>
      <div className="flex flex-wrap gap-2">
        <Button onClick={retry}>Try again</Button>
        <Link
          href="/dashboard/customer"
          className={buttonVariants({ variant: "outline" })}
        >
          Back to dashboard
        </Link>
      </div>
    </main>
  )
}
