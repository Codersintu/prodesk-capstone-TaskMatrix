import OverviewCard from "@repo/ui/overviewCard";
import ProjectCard from "./project/projectCard";
import { useQuery } from "@tanstack/react-query";
import { getWorkspaceDetails } from "../../../lib/http/client";
import OverviewSkeleton from "./OverviewSkeleton";

type OverviewProjectCardProps = {
  title: string;
  decription: string | null;
  status: string
};

 function OverviewProjectCard({ title, decription, status}: OverviewProjectCardProps) {
  return (
    <article className="rounded-md flex flex-col border border-[#222] bg-[#0b0b0b] p-3">
     <div className="flex justify-between items-center">
      <h2 className="text-xl font-normal text-white">{title}</h2>
      <span className="text-[9px] bg-green-950 py-1 px-2 rounded-full">{status}</span>
    </div>
      <p className="mt-1 text-xs leading-none text-[#b8b8b8]">{decription}</p>
    </article>
  );
}



export default function Overview({ workspaceId }: { workspaceId: string }) {
    const {data,isLoading,isPending} = useQuery({
        queryKey: ["workspaceDetails", workspaceId],
        queryFn: () => getWorkspaceDetails(workspaceId),
        staleTime: 10 * 60 * 1000, 
    })

    const overViewStats= data?.stats || "";

    

    return (
        <section className="h-full overflow-y-auto p-5 text-white" aria-label="Workspace overview">
            {isLoading ?
            <OverviewSkeleton/>
            :(
            <>
            
            <nav aria-label="Breadcrumb" className="mb-2 text-[10px] text-[#8a8a8a]">
                Workspace <span className="mx-1">/</span> <span className="text-[#b8b8b8]">Overview</span>
            </nav>

            <header className="mb-5">
                <h1 className="text-2xl font-semibold">Welcome To The {data?.name} 👋</h1>
                <p className="mt-1 text-[11px] text-[#a3a3a3]">Here&apos;s what&apos;s happening with your team.</p>
            </header>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {Object.entries(overViewStats).map(([key, value])=> (
                    <OverviewCard key={key} title={key} value={value} />
                ))}
                    
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,2fr)_minmax(12rem,1fr)]">
                <section aria-labelledby="recent-projects-heading">
                    <h2 id="recent-projects-heading" className="mb-2 text-xl font-semibold">Recent projects</h2>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {data?.recentProjects.map((project) => (
                            <OverviewProjectCard key={project.id} title={project.name} decription={project.description} status={project.status}/>
                        ))}
                    </div>
                </section>

                <section aria-labelledby="recent-activity-heading">
                    <h2 id="recent-activity-heading" className="mb-2 text-sm font-semibold">Recent activity</h2>
                    <ul className="divide-y divide-[#1e1e1e] rounded-md border border-[#222] bg-[#0b0b0b] px-3">
                        {data?.recentActivity.map((activity) => (
                            <li key={`${activity.id}`} className="flex gap-2.5 py-2.5">
                                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[8px] font-medium ${activity.actor?.image}`}>
                                    {activity.actor?.name?.slice(0,2).toUpperCase()}
                                </span>
                                <div className="min-w-0">
                                    <p className="text-[10px] leading-snug text-[#dedede]">
                                        <span className="font-medium text-white">{activity.actor?.name}</span>{" "}
                                        {activity.action} <span className="font-medium text-white">{activity.entityType}</span>
                                    </p>
                                    <p className="mt-0.5 text-[9px] text-[#777]">{activity.createdAt}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>
            </>)}
        </section>
    );
}
