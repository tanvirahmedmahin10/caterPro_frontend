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
> & Partial<Pick<ManagedPackage, "menuItems">>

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

const catalogOrigin = process.env.BACKEND_ORIGIN?.trim() || authServerURL
const catalogRevalidateSeconds = 30
const retryableStatus = new Set([502, 503, 504])

async function fetchPublic(path: string, cacheCatalog = false) {
  const url = new URL(`/api/v1${path}`, catalogOrigin)
  const request = () => fetch(url, {
    ...(cacheCatalog && process.env.NODE_ENV === "production"
      ? { next: { revalidate: catalogRevalidateSeconds } }
      : { cache: "no-store" }),
    signal: AbortSignal.timeout(5000),
  })

  try {
    const response = await request()
    if (!retryableStatus.has(response.status)) return response
    await response.body?.cancel().catch(() => {})
  } catch (error) {
    if (!(error instanceof TypeError) && !(error instanceof DOMException && error.name === "TimeoutError")) throw error
  }

  await new Promise((resolve) => setTimeout(resolve, 300))
  return request()
}

async function requireData<T>(response: Response): Promise<T> {
  if (!response.ok) throw new Error("Catalog API request failed")
  return response.json()
}

export async function listPublicPackages(query: URLSearchParams, cacheCatalog = false) {
  return requireData<PackagePage>(await fetchPublic(`/packages?${query}`, cacheCatalog))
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
    await fetchPublic("/categories/options", true)
  )
  return data
}

export async function listPublicCategoryCards(limit: number) {
  const { data } = await requireData<ApiResult<CategoryPage>>(
    await fetchPublic(`/categories?limit=${limit}`, true)
  )
  return data.categories
}
