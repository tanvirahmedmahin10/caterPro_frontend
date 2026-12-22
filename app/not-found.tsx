import Link from "next/link"
import { Brand } from "@/components/layout/brand"
import { buttonVariants } from "@/components/ui/button"
import "./home.css"

export default function NotFound() {
  return (
    <main className="public-catalog grid min-h-svh place-items-center px-6 py-12">
      <div className="mx-auto max-w-md space-y-5 text-center">
        <Brand />
        <h1 className="display text-4xl tracking-tight sm:text-5xl">
          Page not found
        </h1>
        <p className="leading-7 text-[var(--muted-ink)]">
          The page you’re looking for may have moved or been removed.
        </p>
        <Link href="/" className={buttonVariants({ size: "lg" })}>
          Back to Home
        </Link>
      </div>
    </main>
  )
}
