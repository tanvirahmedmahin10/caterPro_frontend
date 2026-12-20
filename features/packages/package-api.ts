import { categoryApi, type Category } from "@/features/categories/category-api"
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

export type PackageCategory = Pick<Category, "_id" | "name" | "isActive">

export type PackageFilters = {
  search?: string
  categoryId?: string
  isVisible?: boolean
}

const packagesPath = "/api/v1/packages"
const managementPath = "/api/v1/management/packages"

export const packageApi = {
  list(signal: AbortSignal, filters: PackageFilters) {
    const query = new URLSearchParams()
    if (filters.search) query.set("search", filters.search)
    if (filters.categoryId) query.set("categoryId", filters.categoryId)
    if (filters.isVisible !== undefined)
      query.set("isVisible", String(filters.isVisible))
    const path = query.size ? `${managementPath}?${query}` : managementPath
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
      body: JSON.stringify(input),
    })
  },

  update(id: string, input: Partial<PackageInput & { isVisible: boolean }>) {
    return requestAuthenticatedData<ManagedPackage>(
      `${packagesPath}/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify(input),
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

export async function listPackageCategories(
  signal: AbortSignal,
  includeInactive: boolean
) {
  const categories: PackageCategory[] = []
  for (let page = 1; ; page += 1) {
    const result = includeInactive
      ? await categoryApi.list(page, signal)
      : await categoryApi.listActive(page, signal)
    categories.push(
      ...result.categories.map(({ _id, name, isActive }) => ({
        _id,
        name,
        isActive,
      }))
    )
    if (page * result.limit >= result.total || result.categories.length === 0)
      return categories
  }
}
