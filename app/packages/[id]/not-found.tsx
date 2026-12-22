import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"

export default function PackageNotFound() {
  return (
    <div className="frame space-y-4 py-14">
      <h1 className="section-title">Package unavailable</h1>
      <p>This package could not be found or is no longer available.</p>
      <div className="flex flex-wrap gap-2">
        <Link
          href="/packages"
          className={buttonVariants({ variant: "outline" })}
        >
          Back to packages
        </Link>
        <Link href="/" className={buttonVariants({ variant: "ghost" })}>
          Back to Home
        </Link>
      </div>
    </div>
  )
}
