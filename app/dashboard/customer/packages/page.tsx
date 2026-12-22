import { Suspense } from "react"
import { DashboardPage } from "@/features/dashboard/dashboard-page"
import {
  PackageCatalog,
  type CatalogSearchParams,
} from "@/features/packages/package-catalog"

export const metadata = { title: "Explore Packages | CaterPro" }

export default function CustomerPackagesPage({
  searchParams,
}: {
  searchParams: CatalogSearchParams
}) {
  return (
    <DashboardPage role="CUSTOMER">
      <Suspense fallback={<p role="status">Loading catering packages…</p>}>
        <PackageCatalog
          basePath="/dashboard/customer/packages"
          searchParams={searchParams}
        />
      </Suspense>
    </DashboardPage>
  )
}
