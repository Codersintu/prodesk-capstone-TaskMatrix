import { Skeleton } from "@/components/ui/skeleton";

export default function MemberSkeletonLoader(){

    return(
      <tr>
        <td colSpan={5} className="px-3 py-4">
          <div
            aria-busy="true"
            aria-label="Loading workspace members"
            className="w-full space-y-3"
            role="status"
          >
            {Array.from({ length: 8}, (_, index) => (
              <Skeleton key={index} className="h-6 w-full" />
            ))}
          </div>
        </td>
      </tr>
    )
}