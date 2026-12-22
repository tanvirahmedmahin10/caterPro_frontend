import Form from "next/form"
import Link from "next/link"
import { Search } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import type { CategoryOption } from "@/features/categories/category-api"

export function CatalogFilters({
  filters,
  categories,
  error,
  action = "/packages",
}: {
  filters: URLSearchParams
  categories: CategoryOption[]
  error?: string
  action?: string
}) {
  return (
    <Form action={action} className="space-y-4" aria-label="Package filters">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.5fr_1.2fr_.9fr_.9fr_1.15fr]">
        <label className="grid gap-2 text-sm font-medium">
          Package name
          <Input
            name="search"
            type="search"
            className="h-10 bg-background"
            placeholder="Search packages"
            maxLength={100}
            defaultValue={filters.get("search") ?? ""}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Category
          <NativeSelect
            name="categoryId"
            className="w-full [&_select]:h-10 [&_select]:bg-background"
            defaultValue={filters.get("categoryId") ?? ""}
          >
            <NativeSelectOption value="">All categories</NativeSelectOption>
            {categories.map(({ _id, name }) => (
              <NativeSelectOption key={_id} value={_id}>
                {name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Min price (BDT)
          <Input
            name="minPrice"
            type="number"
            className="h-10 bg-background"
            min={0}
            step="0.01"
            placeholder="No minimum"
            defaultValue={filters.get("minPrice") ?? ""}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Max price (BDT)
          <Input
            name="maxPrice"
            type="number"
            className="h-10 bg-background"
            min={0}
            step="0.01"
            placeholder="No maximum"
            defaultValue={filters.get("maxPrice") ?? ""}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Sort by
          <NativeSelect
            name="sort"
            className="w-full [&_select]:h-10 [&_select]:bg-background"
            defaultValue={filters.get("sort") ?? ""}
          >
            <NativeSelectOption value="">Default</NativeSelectOption>
            <NativeSelectOption value="priceAsc">
              Price: Low to High
            </NativeSelectOption>
            <NativeSelectOption value="priceDesc">
              Price: High to Low
            </NativeSelectOption>
          </NativeSelect>
        </label>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          type="submit"
          className="bg-[#056047] text-white hover:bg-[#174e3e]"
        >
          <Search aria-hidden="true" /> Apply filters
        </Button>
        <Link href={action} className={buttonVariants({ variant: "ghost" })}>
          Clear filters
        </Link>
      </div>
    </Form>
  )
}
