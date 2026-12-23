import Link from "next/link"
import { Brand } from "@/components/layout/brand"
import { buttonVariants } from "@/components/ui/button"

export const metadata = { title: "Access denied | CaterPro" }

export default function UnauthorizedPage() {
  return (
    <main className="grid min-h-svh place-items-center bg-background px-6 py-12 text-foreground">
      <div className="w-full max-w-md space-y-5">
        <Brand href="/" />
        <h1 className="font-serif text-4xl font-semibold tracking-tight">
          Dashboard access denied
        </h1>
        <p className="leading-relaxed text-muted-foreground">
          This dashboard requires a different account role. You can continue to
          the dashboard for your account.
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href="/dashboard" className={buttonVariants()}>
            Go to my dashboard
          </Link>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Back to home
          </Link>
        </div>
      </div>
    </main>
  )
}
