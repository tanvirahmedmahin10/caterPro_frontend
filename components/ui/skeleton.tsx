import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("rounded-md bg-muted motion-safe:animate-pulse", className)}
      {...props}
    />
  )
}

export function LoadingSkeleton({
  label,
  className,
  children,
}: ComponentProps<"div"> & { label: string }) {
  return (
    <div role="status" className={className}>
      <span className="sr-only">{label}</span>
      <div aria-hidden="true">{children}</div>
    </div>
  )
}

export function TableLoadingSkeleton({ label }: { label: string }) {
  return (
    <LoadingSkeleton label={label} className="overflow-hidden rounded-lg border">
      {[0, 1, 2, 3].map((row) => (
        <div key={row} className="grid grid-cols-3 gap-4 border-b p-4 last:border-b-0 sm:grid-cols-4">
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-4 w-3/5" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="hidden h-4 w-1/2 sm:block" />
        </div>
      ))}
    </LoadingSkeleton>
  )
}
