"use client"

import Link from "next/link"
import { Button, buttonVariants } from "@/components/ui/button"

export function ErrorRecovery({ retry }: { retry: () => void }) {
  return (
    <main className="grid min-h-svh place-items-center bg-background px-6 py-12 text-foreground">
      <div className="w-full max-w-md space-y-5">
        <p className="font-serif text-xl font-medium">CaterPro</p>
        <h1 className="font-serif text-4xl font-semibold tracking-tight">
          Something went wrong
        </h1>
        <p className="leading-relaxed text-muted-foreground">
          This page couldn’t load. Try again or return to the homepage.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={retry}>Try again</Button>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Back to home
          </Link>
        </div>
      </div>
    </main>
  )
}
