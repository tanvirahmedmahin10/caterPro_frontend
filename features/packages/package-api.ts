import type { CategoryOption } from "@/features/categories/category-api"
import {
  requestAuthenticatedApi,
  requestAuthenticatedData,
} from "@/lib/authenticated-api"

export type MenuItem = {
  name: string
  description: string
  category: string
  image?: string
}

export type PackageFields = {
  name: string
  description: string
  categoryId: string
  image: string
  pricePerPerson: number
  minimumGuestCount: number
  menuItems: MenuItem[]
  additionalInformation: string
}

export type PackageInput = PackageFields & { isAvailable: boolean }

export type ManagedPackage = Omit<PackageInput, "additionalInformation"> & {
  _id: string
  additionalInformation?: string
  managerId: string
  isFeatured: boolean
  isVisible: boolean
}

export type PackageCategory = CategoryOption

const packagesPath = "/api/v1/packages"
const managementPath = "/api/v1/management/packages"

export const packageApi = {
  list(query: string, signal: AbortSignal) {
    const path = query ? `${managementPath}?${query}` : managementPath
    return requestAuthenticatedData<ManagedPackage[]>(path, {
      signal,
    })
  },

  detail(id: string, signal: AbortSignal) {
    return requestAuthenticatedData<ManagedPackage>(
      `${managementPath}/${encodeURIComponent(id)}`,
      { signal }
    )
  },

  create(input: PackageInput) {
    return requestAuthenticatedData<ManagedPackage>(packagesPath, {
      method: "POST",
      json: input,
    })
  },

  update(id: string, input: Partial<PackageInput & { isVisible: boolean; isFeatured: boolean }>) {
    return requestAuthenticatedData<ManagedPackage>(
      `${packagesPath}/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        json: input,
      }
    )
  },

  remove(id: string) {
    return requestAuthenticatedApi(
      `${packagesPath}/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    )
  },
}
