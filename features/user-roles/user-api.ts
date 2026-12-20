import { requestAuthenticatedData } from "@/lib/authenticated-api"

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

export function requestUsers<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  return requestAuthenticatedData<T>(`/api/v1/users${path}`, options)
}
