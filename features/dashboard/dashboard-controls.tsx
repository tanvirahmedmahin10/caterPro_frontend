"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, LogOut, Menu, UserCheck, Users } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

export function DashboardNav({
  href,
  showUserRoles,
  onNavigate,
}: {
  href: string
  showUserRoles: boolean
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  const links = [{ href, label: "Overview", Icon: LayoutDashboard }]
  if (showUserRoles) {
    links.push(
      { href: "/dashboard/admin/managers", label: "Managers", Icon: UserCheck },
      { href: "/dashboard/admin/customers", label: "Customers", Icon: Users }
    )
  }
  return (
    <nav aria-label="Dashboard" className="space-y-1">
      {links.map(({ href, label, Icon }) => (
        <Link
          key={href}
          href={href}
          prefetch={false}
          aria-current={pathname === href ? "page" : undefined}
          onClick={onNavigate}
          className={cn(
            buttonVariants({ variant: "ghost", size: "lg" }),
            "w-full justify-start gap-3",
            pathname === href &&
              "bg-emerald-50 text-[#056047] hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-200"
          )}
        >
          <Icon aria-hidden="true" />
          {label}
        </Link>
      ))}
    </nav>
  )
}

export function DashboardMenu({
  href,
  showUserRoles,
}: {
  href: string
  showUserRoles: boolean
}) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="outline" size="icon-lg" className="md:hidden" />
        }
        aria-label="Open dashboard navigation"
      >
        <Menu aria-hidden="true" />
      </DialogTrigger>
      <DialogContent className="inset-y-0 left-0 h-dvh w-72 max-w-[calc(100%-3rem)] translate-x-0 translate-y-0 content-start gap-6 rounded-none bg-sidebar p-5 text-sidebar-foreground motion-reduce:animate-none sm:max-w-72">
        <DialogTitle>Dashboard navigation</DialogTitle>
        <DashboardNav
          href={href}
          showUserRoles={showUserRoles}
          onNavigate={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

export function DashboardSignOut() {
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)

  async function signOut() {
    setPending(true)
    setFailed(false)
    try {
      const { error } = await authClient.signOut()
      if (!error) {
        window.location.replace("/login")
        return
      }
    } catch {
      // Keep the current page available so the user can retry.
    }
    setFailed(true)
    setPending(false)
  }

  return (
    <div className="relative">
      <Button
        type="button"
        variant="outline"
        size="lg"
        disabled={pending}
        onClick={signOut}
      >
        <LogOut aria-hidden="true" />
        {pending ? "Logging out…" : "Log out"}
      </Button>
      {failed && (
        <p
          role="alert"
          className="absolute top-full right-0 z-10 mt-2 w-max max-w-48 rounded-lg border bg-popover p-2 text-xs text-destructive shadow-sm"
        >
          Couldn’t log out. Try again.
        </p>
      )}
    </div>
  )
}
