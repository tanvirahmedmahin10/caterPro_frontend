"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import toast from "react-hot-toast"
import {
  CalendarDays,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  PackageOpen,
  Tags,
  UserCheck,
  UserRound,
  Users,
} from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { authClient } from "@/lib/auth-client"
import type { DashboardRole } from "@/lib/dashboard-auth"
import { cn } from "@/lib/utils"

export function DashboardNav({
  href,
  role,
  onNavigate,
}: {
  href: string
  role: DashboardRole
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  const active = (path: string) =>
    pathname === path || (path !== href && pathname.startsWith(path + "/"))
  const links = [{ href, label: "Overview", Icon: LayoutDashboard }]
  if (role === "ADMIN") {
    links.push(
      { href: "/dashboard/admin/managers", label: "Managers", Icon: UserCheck },
      { href: "/dashboard/admin/customers", label: "Customers", Icon: Users },
      { href: "/dashboard/admin/categories", label: "Categories", Icon: Tags },
      {
        href: "/dashboard/admin/bookings",
        label: "Bookings",
        Icon: ClipboardList,
      },
      {
        href: "/dashboard/admin/packages",
        label: "Packages",
        Icon: PackageOpen,
      }
    )
  }
  if (role === "MANAGER") {
    links.push(
      {
        href: "/dashboard/manager/packages",
        label: "Packages",
        Icon: PackageOpen,
      },
      {
        href: "/dashboard/manager/bookings",
        label: "Bookings",
        Icon: ClipboardList,
      },
      { href: "/dashboard/manager/events", label: "Events", Icon: CalendarDays }
    )
  }
  if (role === "CUSTOMER") {
    links.push(
      {
        href: "/dashboard/customer/packages",
        label: "Explore Packages",
        Icon: PackageOpen,
      },
      {
        href: "/dashboard/customer/bookings",
        label: "My Bookings",
        Icon: CalendarDays,
      }
    )
  }
  links.push(
    {
      href: `${href}/${role === "ADMIN" ? "transactions" : "payments"}`,
      label: role === "ADMIN" ? "Transactions" : "Payments",
      Icon: CreditCard,
    },
    { href: `${href}/chat`, label: "Assistant", Icon: MessageCircle }
  )
  if (role === "MANAGER" || role === "CUSTOMER") {
    links.push({ href: `${href}/profile`, label: "Profile", Icon: UserRound })
  }
  return (
    <nav aria-label="Dashboard" className="space-y-1">
      {links.map(({ href, label, Icon }) => (
        <Link
          key={href}
          href={href}
          prefetch={false}
          aria-current={active(href) ? "page" : undefined}
          onClick={onNavigate}
          className={cn(
            buttonVariants({ variant: "ghost", size: "lg" }),
            "h-11 w-full justify-start gap-3 px-3 font-semibold",
            active(href) &&
              "bg-accent text-primary hover:bg-accent hover:text-primary"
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
  role,
}: {
  href: string
  role: DashboardRole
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
      <DialogContent className="inset-y-0 left-0 h-dvh max-h-dvh w-72 max-w-[calc(100%-3rem)] translate-x-0 translate-y-0 content-start gap-6 overflow-y-auto rounded-none bg-sidebar p-5 text-sidebar-foreground motion-reduce:animate-none sm:max-w-72">
        <DialogTitle className="pr-8 text-xl">Dashboard navigation</DialogTitle>
        <DashboardNav
          href={href}
          role={role}
          onNavigate={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

export function DashboardSignOut() {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  async function signOut() {
    setPending(true)
    try {
      const { error } = await authClient.signOut()
      if (error) throw new Error("Sign-out failed")
      toast.success("Logged out.")
      router.replace("/login")
      router.refresh()
    } catch {
      toast.error("Couldn’t log out. Try again.")
      setPending(false)
    }
  }

  return (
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
  )
}
