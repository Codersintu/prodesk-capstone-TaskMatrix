import { Skeleton } from "@/components/ui/skeleton";

export default function OverviewSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading workspace overview"
      className="h-full w-full overflow-y-auto p-5"
    >
      <div aria-hidden="true">
        <Skeleton className="mb-2 h-3 w-24" />

        <header className="mb-5 space-y-2">
          <Skeleton className="h-8 w-2/5" />
          <Skeleton className="h-3 w-1/3" />
        </header>

        <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-16 w-full" />
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,2fr)_minmax(12rem,1fr)]">
          <section>
            <Skeleton className="mb-2 h-6 w-40" />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="h-20 w-full" />
              ))}
            </div>
          </section>

          <section>
            <Skeleton className="mb-2 h-4 w-32" />
            <div className="space-y-3 rounded-md border border-[#222] bg-[#0b0b0b] px-3 py-2">
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index} className="flex items-center gap-2.5 py-1">
                  <Skeleton className="h-5 w-5 shrink-0 rounded-full" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-2 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}