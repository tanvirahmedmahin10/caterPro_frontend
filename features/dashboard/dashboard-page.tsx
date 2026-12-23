import { HeroPhoto } from "@/features/home/hero-photo"
import { ArrowRight } from "lucide-react"
import Link from "next/link"
import { redirect } from "next/navigation"
import { Suspense } from "react"
import { AccountMenu } from "@/components/layout/account-menu"
import { Brand } from "@/components/layout/brand"
import { cn } from "@/lib/utils"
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

const dashboardActions = {
  CUSTOMER: { path: "packages", label: "Explore packages" },
  MANAGER: { path: "events", label: "View events" },
  ADMIN: { path: "bookings", label: "Review bookings" },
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

  const action = dashboardActions[role]
  return (
    <div className="dashboard-shell min-h-svh bg-background md:grid md:grid-cols-[14rem_minmax(0,1fr)] lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-svh overflow-y-auto border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:block">
        <div className="flex h-18 items-center border-b border-sidebar-border px-6">
          <Brand href="/" />
        </div>
        <div className="px-4 py-5">
          <DashboardNav href={href} role={session.role} />
        </div>
      </aside>
      <div className="min-w-0">
        <header className="flex min-h-18 items-center justify-between gap-3 border-b bg-card px-4 py-2 sm:px-6 lg:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <DashboardMenu href={href} role={session.role} />
            <p className="text-sm font-semibold text-muted-foreground max-[380px]:text-xs">
              {dashboardTitles[session.role]}
            </p>
          </div>
          <AccountMenu account={{ name: session.name, image: session.image, role: session.role }} inDashboard />
        </header>
        <main className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 lg:px-10 lg:py-10">
          {children ?? (
            <div className="space-y-8">
              <div className="grid items-center gap-6 lg:grid-cols-[1fr_45%]">
                <div className="min-w-0">
                  <p className="mb-2 flex items-center gap-3 font-mono text-xs font-bold tracking-widest text-primary uppercase after:h-px after:w-11 after:bg-[#a6c8b8]">
                    Overview
                  </p>
                  <h1 className="font-heading text-3xl font-medium tracking-tight wrap-anywhere sm:text-4xl">
                    Welcome, {session.name}
                  </h1>
                  <Link
                    href={`${href}/${action.path}`}
                    className={cn(
                      buttonVariants({ size: "lg" }),
                      "mt-5 gap-3"
                    )}
                  >
                    {action.label} <ArrowRight aria-hidden="true" />
                  </Link>
                </div>
                <div className="flex justify-end">
                  <HeroPhoto photo="banquet" compact />
                </div>
              </div>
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
