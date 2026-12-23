import { LoadingSkeleton, Skeleton } from "@/components/ui/skeleton"

export function PackageGridSkeleton({ className }: { className?: string }) {
  return (
    <LoadingSkeleton label="Loading catering packages…" className={className}>
      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((card) => (
          <div key={card} className="space-y-3">
            <Skeleton className="aspect-[3/2] rounded-2xl" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-9 w-28" />
          </div>
        ))}
      </div>
    </LoadingSkeleton>
  )
}
