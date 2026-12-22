import Link from "next/link"
import { DashboardPage } from "@/features/dashboard/dashboard-page"
import { PackageManagement } from "@/features/packages/package-management"

export const metadata = { title: "Packages | CaterPro" }

export default async function AdminPackagesPage({
  searchParams,
}: {
  searchParams: Promise<{ managerId?: string | string[] }>
}) {
  const { managerId: rawManagerId } = await searchParams
  const managerId = typeof rawManagerId === "string" && /^[\w-]{1,100}$/.test(rawManagerId)
    ? rawManagerId
    : undefined
  return (
    <DashboardPage role="ADMIN">
      {managerId && (
        <Link href="/dashboard/admin/managers" className="mb-5 inline-block text-sm underline underline-offset-4">
          Back to Managers
        </Link>
      )}
      <PackageManagement key={managerId} managerId={managerId} role="ADMIN" />
    </DashboardPage>
  )
}
