import { Skeleton } from "@/components/ui/skeleton";

export default function InvitationLoader() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading workspace overview"
      className="h-full w-full overflow-y-auto p-5"
    >
      <div aria-hidden="true">

        <header className="mb-5 space-y-2">
          <Skeleton className="h-4 w-1/8" />
            {Array.from({length: 2},(_,index)=> (
            <Skeleton key={index} className="h-16 w-full" />
            ))}
        </header>

        <div className="mb-3 space-y-2">
            <Skeleton className="h-4 w-1/8"/>

            {Array.from({length: 4},(_,index)=> (
            <Skeleton key={index} className="h-16 w-full" />
            ))}
        </div>
      </div>
    </section>
  );
}