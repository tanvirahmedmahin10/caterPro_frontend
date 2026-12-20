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

export type PackageInput = {
  name: string
  description: string
  categoryId: string
  image: string
  pricePerPerson: number
  minimumGuestCount: number
  menuItems: MenuItem[]
  additionalInformation: string
  isAvailable: boolean
}

export type ManagedPackage = Omit<PackageInput, "additionalInformation"> & {
  _id: string
  additionalInformation?: string
  isVisible: boolean
}

export type PackageCategory = Pick<Category, "_id" | "name">

const packagesPath = "/api/v1/packages"
const managementPath = "/api/v1/management/packages"

export const packageApi = {
  list(signal: AbortSignal) {
    return requestAuthenticatedData<ManagedPackage[]>(managementPath, {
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

  update(id: string, input: Partial<PackageInput>) {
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

export async function listPackageCategories(signal: AbortSignal) {
  const categories: PackageCategory[] = []
  for (let page = 1; ; page += 1) {
    const result = await categoryApi.listActive(page, signal)
    categories.push(
      ...result.categories.map(({ _id, name }) => ({ _id, name }))
    )
    if (page * result.limit >= result.total || result.categories.length === 0)
      return categories
  }
}
