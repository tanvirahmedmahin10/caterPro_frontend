"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { authClient } from "@/lib/auth-client"
import { Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Brand, links } from "./brand"
import { buttonVariants } from "@/components/ui/button"
import { requestAuthenticatedData } from "@/lib/authenticated-api"
import type { DashboardRole } from "@/lib/dashboard-auth"
import { AccountMenu } from "./account-menu"

type Account = { name: string; image?: string | null; role: DashboardRole }

function NavbarAccount() {
  const [account, setAccount] = useState<Account>()
  const [unavailable, setUnavailable] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    requestAuthenticatedData<Account>("/api/v1/auth/me", { signal: controller.signal }).then(
      (user) => {
        if (!controller.signal.aborted) setAccount(user)
      },
      () => {
        if (!controller.signal.aborted) setUnavailable(true)
      }
    )
    return () => controller.abort()
  }, [])

  return (
    <>
      <AccountMenu account={account} />
      {unavailable && <span role="status" className="sr-only">Couldn’t verify account details.</span>}
    </>
  )
}

export function Navbar() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const { data: session, isPending } = authClient.useSession()
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false)
      }}
      className="relative z-10 border-b border-current/10 bg-[var(--paper)]"
    >
      <div className="frame flex h-16 items-center justify-between gap-2 lg:h-19 lg:gap-4">
        <Brand />
        <nav
          id="navigation"
          aria-label="Main"
          className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col gap-5 bg-[var(--paper)] px-[6%] py-6 shadow-lg lg:static lg:flex lg:flex-row lg:gap-9 lg:p-0 lg:shadow-none`}
        >
          {links.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              aria-current={
                pathname === href ||
                (href === "/packages" && pathname.startsWith("/packages/"))
                  ? "page"
                  : undefined
              }
              className="text-sm font-medium transition-colors hover:text-[var(--accent-ink)] aria-[current=page]:underline aria-[current=page]:decoration-[var(--accent-ink)] aria-[current=page]:underline-offset-8"
            >
              {label}
            </Link>
          ))}
          {!session && !isPending && (
            <Link href="/login" className="text-sm font-medium sm:hidden">
              Log in
            </Link>
          )}
        </nav>
        <div className="flex items-center gap-1 text-sm font-medium sm:gap-6">
          {!isPending &&
            (session ? (
              <NavbarAccount key={session.session.id} />
            ) : (
              <>
                <Link href="/login" className="hidden hover:underline sm:block">
                  Log in
                </Link>
                <Link
                  href="/register"
                  className={cn(
                    buttonVariants(),
                    "h-10 px-3 sm:px-5"
                  )}
                >
                  Register
                </Link>
              </>
            ))}
          <button
            className="-mr-2 grid size-11 place-items-center rounded-lg hover:bg-muted lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-controls="navigation"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}
