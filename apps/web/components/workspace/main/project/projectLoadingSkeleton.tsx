import { Skeleton } from "@/components/ui/skeleton"

export function ProjectLoadingSkeleton() {
  return (
    <div
      aria-label="Loading project"
      aria-busy="true"
      className="rounded-xl border border-white/10 bg-[#111116] p-4"
      role="status"
    >
      <div className="space-y-3 pb-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-14 w-full"/>
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-1/2" />
      </div>

    </div>
  )
}
