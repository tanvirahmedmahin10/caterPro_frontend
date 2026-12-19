"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { authClient, authServerURL } from "@/lib/auth-client"
import { Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Brand, links } from "./brand"
import { Button, buttonVariants } from "@/components/ui/button"

function VerifiedUserName() {
  const [name, setName] = useState("")
  const [unavailable, setUnavailable] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function verifyUser() {
      try {
        const { data, error } = await authClient.token({
          fetchOptions: { signal },
        })
        if (error || !data?.token) throw new Error("Token unavailable")

        const response = await fetch(
          new URL("/api/v1/auth/me", authServerURL),
          {
            credentials: "include",
            headers: { Authorization: `Bearer ${data.token}` },
            cache: "no-store",
            signal,
          }
        )
        if (!response.ok) throw new Error("User verification failed")
        const result = (await response.json()) as { data?: { name?: string } }
        if (typeof result.data?.name !== "string")
          throw new Error("Missing user name")
        if (!signal.aborted) setName(result.data.name)
      } catch {
        if (!signal.aborted) setUnavailable(true)
      }
    }

    void verifyUser()
    return () => controller.abort()
  }, [])

  if (unavailable) {
    return (
      <span className="text-xs" role="status">
        Couldn’t verify account
      </span>
    )
  }

  return <span className="hidden max-w-36 truncate sm:block">{name}</span>
}

export function Navbar() {
  const [open, setOpen] = useState(false)
  const { data: session, isPending } = authClient.useSession()
  const [signingOut, setSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState(false)

  async function signOut() {
    setSigningOut(true)
    setSignOutError(false)
    try {
      const { error } = await authClient.signOut()
      if (error) setSignOutError(true)
    } catch {
      setSignOutError(true)
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false)
      }}
      className="relative z-10 border-b border-current/10 bg-[var(--paper)]"
    >
      <div className="frame flex h-16 items-center justify-between gap-4">
        <Brand />
        <nav
          id="navigation"
          aria-label="Main"
          className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col gap-5 bg-[var(--paper)] px-[6%] py-6 shadow-lg lg:static lg:flex lg:flex-row lg:gap-9 lg:p-0 lg:shadow-none`}
        >
          {links.map(([label, href]) => (
            <a
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className="text-sm font-medium transition-colors first:underline first:decoration-[#056047] first:underline-offset-8 hover:text-[var(--accent-ink)]"
            >
              {label}
            </a>
          ))}
          {session && (
            <Link
              href="/dashboard"
              prefetch={false}
              onClick={() => setOpen(false)}
            >
              Dashboard
            </Link>
          )}
          {!session && !isPending && (
            <Link href="/login" className="text-sm font-medium sm:hidden">
              Log in
            </Link>
          )}
        </nav>
        <div className="flex items-center gap-3 text-sm font-medium sm:gap-6">
          {!isPending &&
            (session ? (
              <>
                <VerifiedUserName key={session.session.id} />
                <Button
                  type="button"
                  variant="outline"
                  disabled={signingOut}
                  onClick={signOut}
                >
                  {signingOut ? "Logging out…" : "Log out"}
                </Button>
              </>
            ) : (
              <>
                <Link href="/login" className="hidden hover:underline sm:block">
                  Log in
                </Link>
                <Link
                  href="/register"
                  className={cn(
                    buttonVariants(),
                    "h-9 rounded-lg bg-[#056047] px-4 text-white hover:bg-[#22694f]"
                  )}
                >
                  Register
                </Link>
              </>
            ))}
          <button
            className="lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-controls="navigation"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {signOutError && (
        <p role="alert" className="frame pb-3 text-sm text-destructive">
          Couldn’t log out. Please try again.
        </p>
      )}
    </header>
  )
}
