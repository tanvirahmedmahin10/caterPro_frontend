import {
  requestAuthenticatedApi,
  requestAuthenticatedData,
} from "@/lib/authenticated-api"

export type CategoryInput = {
  name: string
  description: string
  image: string
  isActive: boolean
}

export type Category = CategoryInput & { _id: string }
export type CategoryOption = Pick<Category, "_id" | "name" | "isActive">

export type CategoryPage = {
  categories: Category[]
  total: number
  page: number
  limit: number
}

const categoryPath = "/api/v1/categories"

export const categoryApi = {
  listOptions(includeInactive: boolean, signal: AbortSignal) {
    const query = includeInactive ? "?includeInactive=true" : ""
    return requestAuthenticatedData<CategoryOption[]>(
      `${categoryPath}/options${query}`,
      { signal }
    )
  },

  list(page: number, signal: AbortSignal) {
    return requestAuthenticatedData<CategoryPage>(
      `${categoryPath}?includeInactive=true&page=${page}`,
      { signal }
    )
  },

  create(input: CategoryInput) {
    return requestAuthenticatedData<Category>(categoryPath, {
      method: "POST",
      json: input,
    })
  },

  update(id: string, changes: Partial<CategoryInput>) {
    return requestAuthenticatedData<Category>(
      `${categoryPath}/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        json: changes,
      }
    )
  },

  remove(id: string) {
    return requestAuthenticatedApi(
      `${categoryPath}/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    )
  },
}
