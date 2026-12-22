"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Avatar } from "@base-ui/react/avatar"
import { Menu } from "@base-ui/react/menu"
import { ChevronDown, LayoutDashboard, LogOut, UserRound } from "lucide-react"
import toast from "react-hot-toast"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import type { DashboardRole } from "@/lib/dashboard-auth"

type Account = { name: string; image?: string | null; role?: DashboardRole }

const menuItem =
  "flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm outline-none data-highlighted:bg-accent data-highlighted:text-accent-foreground"

export function AccountMenu({
  account,
  inDashboard = false,
}: {
  account?: Account
  inDashboard?: boolean
}) {
  const router = useRouter()
  const [signingOut, setSigningOut] = useState(false)
  const initials = account?.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => Array.from(part)[0])
    .join("")
    .toUpperCase()
  const image =
    account?.image && /^https?:\/\//i.test(account.image)
      ? account.image
      : undefined
  const role = account?.role
  const dashboard = role ? `/dashboard/${role.toLowerCase()}` : "/dashboard"

  async function signOut() {
    setSigningOut(true)
    try {
      const { error } = await authClient.signOut()
      if (error) throw new Error("Sign-out failed")
      toast.success("Logged out.")
      if (inDashboard) router.replace("/login")
      router.refresh()
    } catch {
      toast.error("Couldn’t log out. Try again.")
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <Menu.Root>
      <Menu.Trigger
        render={<Button variant="ghost" className="h-11 min-w-0 gap-2 px-2" />}
        aria-label="Account menu"
        disabled={signingOut}
      >
        <Avatar.Root className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-muted text-xs font-semibold text-foreground">
          {image && (
            <Avatar.Image
              src={image}
              alt=""
              referrerPolicy="no-referrer"
              className="size-full object-cover"
            />
          )}
          <Avatar.Fallback aria-hidden="true">
            {initials || <UserRound className="size-4" />}
          </Avatar.Fallback>
        </Avatar.Root>
        <span className="hidden max-w-36 truncate sm:block">
          {account?.name || "Account"}
        </span>
        <ChevronDown aria-hidden="true" className="size-3.5 shrink-0" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner align="end" sideOffset={6} className="z-50">
          <Menu.Popup className="w-56 max-w-[calc(100vw-1.5rem)] rounded-lg border bg-popover p-1 text-popover-foreground shadow-md outline-none">
            <Menu.Group>
              <Menu.GroupLabel className="truncate border-b px-3 py-2 text-sm font-medium">
                {account?.name || "Account"}
                {role && (
                  <span className="block text-xs font-normal text-muted-foreground">
                    {role === "MANAGER"
                      ? "Catering manager"
                      : role === "ADMIN"
                        ? "Admin"
                        : "Customer"}
                  </span>
                )}
              </Menu.GroupLabel>
              <Menu.LinkItem
                render={<Link href={dashboard} prefetch={false} />}
                className={menuItem}
                closeOnClick
              >
                <LayoutDashboard className="size-4" aria-hidden="true" />{" "}
                Dashboard
              </Menu.LinkItem>
              {(role === "CUSTOMER" || role === "MANAGER") && (
                <Menu.LinkItem
                  render={<Link href={`${dashboard}/profile`} />}
                  className={menuItem}
                  closeOnClick
                >
                  <UserRound className="size-4" aria-hidden="true" /> Profile
                </Menu.LinkItem>
              )}
              <Menu.Item
                className={menuItem}
                disabled={signingOut}
                onClick={() => void signOut()}
              >
                <LogOut className="size-4" aria-hidden="true" /> Log out
              </Menu.Item>
            </Menu.Group>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
