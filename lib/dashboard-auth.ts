import "server-only"

import { cookies } from "next/headers"
import { authServerURL } from "./auth-url"

export const dashboardPaths = {
  ADMIN: "/dashboard/admin",
  MANAGER: "/dashboard/manager",
  CUSTOMER: "/dashboard/customer",
} as const

export type DashboardRole = keyof typeof dashboardPaths

type DashboardSession =
  | { status: "verified"; name: string; role: DashboardRole }
  | { status: "anonymous" | "denied" | "unavailable" }

export async function verifyDashboardSession(): Promise<DashboardSession> {
  const cookieStore = await cookies()
  // Forward only the Better Auth session cookie to the configured backend.
  const sessionCookie =
    cookieStore.get("__Secure-better-auth.session_token") ??
    cookieStore.get("better-auth.session_token")
  if (!sessionCookie) return { status: "anonymous" }

  const headers = new Headers({
    Cookie: `${sessionCookie.name}=${encodeURIComponent(sessionCookie.value)}`,
  })
  const options = {
    headers,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  } as const

  try {
    const tokenResponse = await fetch(
      new URL("/api/auth/token", authServerURL),
      options
    )
    if (tokenResponse.status === 401) return { status: "anonymous" }
    if (tokenResponse.status === 403) return { status: "denied" }
    if (!tokenResponse.ok) return { status: "unavailable" }

    const credentials: { token?: unknown } | null = await tokenResponse.json()
    if (typeof credentials?.token !== "string" || !credentials.token) {
      return { status: "unavailable" }
    }
    headers.set("Authorization", `Bearer ${credentials.token}`)

    const response = await fetch(
      new URL("/api/v1/auth/me", authServerURL),
      options
    )
    if (response.status === 401) return { status: "anonymous" }
    if (response.status === 403) return { status: "denied" }
    if (!response.ok) return { status: "unavailable" }

    const result: { data?: { name?: unknown; role?: unknown } } | null =
      await response.json()
    const { name, role } = result?.data ?? {}
    if (role !== "ADMIN" && role !== "MANAGER" && role !== "CUSTOMER") {
      return { status: "denied" }
    }
    if (typeof name !== "string") return { status: "unavailable" }
    return { status: "verified", name, role }
  } catch {
    return { status: "unavailable" }
  }
}
