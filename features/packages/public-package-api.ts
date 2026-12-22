import "server-only"

import type {
  Category,
  CategoryOption,
  CategoryPage,
} from "@/features/categories/category-api"
import { authServerURL } from "@/lib/auth-url"
import type { ManagedPackage } from "./package-api"

export type PublicPackage = Pick<
  ManagedPackage,
  | "_id"
  | "name"
  | "description"
  | "image"
  | "categoryId"
  | "pricePerPerson"
  | "minimumGuestCount"
>

export type PublicPackageDetail = PublicPackage &
  Pick<ManagedPackage, "menuItems" | "additionalInformation"> & {
    manager: {
      name: string
      businessName?: string
      businessDescription?: string
      businessAddress?: string
      businessImage?: string
      businessPhone?: string
    }
  }

type ApiResult<T> = { data: T }
type PackagePage = ApiResult<PublicPackage[]> & {
  meta: { page: number; limit: number; total: number; totalPages: number }
}

function fetchPublic(path: string) {
  return fetch(new URL(`/api/v1${path}`, authServerURL), {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  })
}

async function requireData<T>(response: Response): Promise<T> {
  if (!response.ok) throw new Error("Catalog API request failed")
  return response.json()
}

export async function listPublicPackages(query: URLSearchParams) {
  return requireData<PackagePage>(await fetchPublic(`/packages?${query}`))
}

export async function getPublicPackage(id: string) {
  const response = await fetchPublic(`/packages/${encodeURIComponent(id)}`)
  if (response.status === 404) return null
  return (await requireData<ApiResult<PublicPackageDetail>>(response)).data
}

export async function getPublicCategory(id: string) {
  const response = await fetchPublic(`/categories/${encodeURIComponent(id)}`)
  if (response.status === 404) return null
  return (await requireData<ApiResult<Category>>(response)).data
}

export async function listPublicCategories() {
  const { data } = await requireData<ApiResult<CategoryOption[]>>(
    await fetchPublic("/categories/options")
  )
  return data
}

export async function listPublicCategoryCards(limit: number) {
  const { data } = await requireData<ApiResult<CategoryPage>>(
    await fetchPublic(`/categories?limit=${limit}`)
  )
  return data.categories
}
