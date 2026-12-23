import { LoadingSkeleton, Skeleton } from "@/components/ui/skeleton"

export function PackageGridSkeleton({ className }: { className?: string }) {
  return (
    <LoadingSkeleton label="Loading catering packages…" className={`@container ${className ?? ""}`}>
      <div className="grid auto-rows-fr gap-x-7 gap-y-8 @min-[36rem]:grid-cols-2 @min-[57rem]:grid-cols-3 @min-[57rem]:gap-x-9">
        {[0, 1, 2].map((card) => (
          <div key={card} className="overflow-hidden rounded-xl border border-current/10">
            <Skeleton className="package-card-photo aspect-[3/2] rounded-none" />
            <div className="space-y-3 p-4 sm:p-5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="ml-auto h-10 w-28" />
            </div>
          </div>
        ))}
      </div>
    </LoadingSkeleton>
  )
}
