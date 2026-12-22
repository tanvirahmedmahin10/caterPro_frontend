import { PackageCatalog, type CatalogSearchParams } from "@/features/packages/package-catalog"

export const metadata = {
  title: "All Catering Packages | CaterPro",
  description: "Compare catering menus, prices and guest requirements.",
}

export default function PackagesPage({ searchParams }: { searchParams: CatalogSearchParams }) {
  return <PackageCatalog searchParams={searchParams} />
}
