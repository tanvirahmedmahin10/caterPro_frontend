import Link from "next/link"
import { redirect } from "next/navigation"
import { Suspense } from "react"
import { AccountMenu } from "@/components/layout/account-menu"
import { Brand } from "@/components/layout/brand"
import { buttonVariants } from "@/components/ui/button"
import { LoadingSkeleton, Skeleton } from "@/components/ui/skeleton"
import {
  dashboardPaths,
  verifyDashboardSession,
  type DashboardRole,
} from "@/lib/dashboard-auth"
import {
  DashboardMenu,
  DashboardNav,
  DashboardSignOut,
} from "./dashboard-controls"
import { AnalyticsOverview } from "./analytics-overview"

const dashboardTitles: Record<DashboardRole, string> = {
  ADMIN: "Admin dashboard",
  MANAGER: "Manager dashboard",
  CUSTOMER: "Customer dashboard",
}

export async function DashboardPage({
  role,
  children,
}: {
  role?: DashboardRole
  children?: React.ReactNode
}) {
  const session = await verifyDashboardSession()
  if (session.status === "anonymous") redirect("/login")

  if (session.status !== "verified") {
    const denied = session.status === "denied"
    return (
      <main className="mx-auto grid min-h-svh max-w-xl content-center gap-4 px-6 py-12">
        <Brand href="/" />
        <h1 className="font-serif text-4xl font-semibold tracking-tight">
          {denied
            ? "Dashboard access denied"
            : "Dashboard temporarily unavailable"}
        </h1>
        <p className="text-muted-foreground">
          {denied
            ? "Contact CaterPro if you think your account should have access."
            : "We couldn’t verify your session. Refresh this page to try again."}
        </p>
        <div className="mt-2 flex items-center gap-3">
          <Link href="/" className={buttonVariants({ variant: "ghost" })}>
            Back to home
          </Link>
          {denied && <DashboardSignOut />}
        </div>
      </main>
    )
  }

  const href = dashboardPaths[session.role]
  if (!role) redirect(href)
  if (session.role !== role) redirect("/unauthorized")

  return (
    <div className="min-h-svh bg-background md:grid md:grid-cols-[14rem_minmax(0,1fr)] lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="hidden border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:block">
        <div className="flex h-16 items-center border-b border-sidebar-border px-6">
          <Brand href="/" />
        </div>
        <div className="px-4 py-5">
          <DashboardNav href={href} role={session.role} />
        </div>
      </aside>
      <div className="min-w-0">
        <header className="flex min-h-16 items-center justify-between gap-3 border-b px-4 py-2 sm:px-6 lg:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <DashboardMenu href={href} role={session.role} />
            <p className="text-sm font-semibold">
              {dashboardTitles[session.role]}
            </p>
          </div>
          <AccountMenu account={{ name: session.name, image: session.image, role: session.role }} inDashboard />
        </header>
        <main className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 lg:px-10 lg:py-16">
          {children ?? (
            <div className="space-y-8">
              <h1 className="border-b pb-6 font-serif text-4xl font-semibold tracking-tight wrap-break-word sm:text-5xl">
                Welcome, {session.name}
              </h1>
              <Suspense
                fallback={
                  <LoadingSkeleton label="Loading dashboard analytics…">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {[0, 1, 2, 3, 4, 5].map((metric) => (
                        <Skeleton key={metric} className="h-24 rounded-xl" />
                      ))}
                    </div>
                    <Skeleton className="mt-6 h-56 rounded-xl" />
                  </LoadingSkeleton>
                }
              >
                <AnalyticsOverview
                  role={session.role}
                  request={session.request}
                />
              </Suspense>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
