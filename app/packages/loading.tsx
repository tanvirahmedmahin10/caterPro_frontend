import { PackageGridSkeleton } from "@/features/packages/package-grid-skeleton"

export default function LoadingPackages() {
  return (
    <div className="frame min-h-[40vh] py-14">
      <PackageGridSkeleton />
    </div>
  )
}
