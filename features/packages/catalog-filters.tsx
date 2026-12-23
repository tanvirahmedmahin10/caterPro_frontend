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
  page,
}: {
  filters: URLSearchParams
  categories: CategoryOption[]
  error?: string
  action?: string
  page: number
}) {
  return (
    <Form action={action} className="filter-controls @container space-y-5" aria-label="Package filters">
      <div className="grid items-end gap-4 @min-[30rem]:grid-cols-2 @min-[44rem]:grid-cols-3 @min-[69rem]:grid-cols-[1.35fr_1.55fr_.68fr_1fr_1fr_1.18fr]">
        <label className="grid gap-2 text-sm font-medium">
          Package name
          <Input
            name="search"
            type="search"
            placeholder="Search packages"
            maxLength={100}
            defaultValue={filters.get("search") ?? ""}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Category
          <NativeSelect
            name="categoryId"
            className="w-full min-w-0"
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
          Guests
          <Input
            name="guestCount"
            type="number"
            min={1}
            step={1}
            max={Number.MAX_SAFE_INTEGER}
            placeholder="Any"
            defaultValue={filters.get("guestCount") ?? ""}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Min price (BDT)
          <Input
            name="minPrice"
            type="number"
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
            className="w-full min-w-0"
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
      <div className="flex flex-wrap gap-3 @max-[30rem]:[&>*]:grow">
        <Button type="submit">
          <Search aria-hidden="true" /> Apply filters
        </Button>
        {filters.size || page > 1 ? (
          <Link href={action} className={buttonVariants({ variant: "outline" })}>
            Clear filters
          </Link>
        ) : (
          <Button type="reset" variant="outline">
            Clear filters
          </Button>
        )}
      </div>
    </Form>
  )
}
