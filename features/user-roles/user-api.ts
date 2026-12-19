import { authClient, authServerURL } from "@/lib/auth-client"

export const roleLabels = {
  ADMIN: "Admin",
  MANAGER: "Manager",
  CUSTOMER: "Customer",
} as const
export type UserRole = keyof typeof roleLabels

export type DirectoryUser = {
  id: string
  name: string
  email: string
  role: UserRole
  phoneNumber?: string
  active: boolean
  createdAt: string
  isSelf: boolean
}

export type UserPage = { users: DirectoryUser[]; hasMore: boolean }

export async function requestUsers<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const { data } = await authClient.token({
    fetchOptions: { signal: options.signal ?? undefined },
  })
  if (!data?.token)
    throw new Error("Couldn’t verify your session. Log in again and retry.")

  const headers = new Headers({ Authorization: `Bearer ${data.token}` })
  if (options.body) headers.set("Content-Type", "application/json")
  const response = await fetch(new URL(`/api/v1/users${path}`, authServerURL), {
    ...options,
    headers,
    credentials: "include",
    cache: "no-store",
  })
  const result: { message?: string; data?: T } = await response.json()
  if (!response.ok || result.data === undefined) {
    throw new Error(
      result.message ?? "Couldn’t complete the request. Try again."
    )
  }
  return result.data
}
