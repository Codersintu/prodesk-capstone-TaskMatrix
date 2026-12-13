import { getWorkspaceDetails } from "@/lib/http/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

export default function GeneralPage({workspaceId}:{workspaceId:string}) {
    const [workspaceName,setWorkspaceName]=useState<string>();
    const [workspaceDescription,setWorkspaceDescription]=useState<string>();

    const queryClient= useQueryClient();
    const {data,isPending}=useQuery({
        queryKey:["workspaceDetails", workspaceId],
        queryFn: () => getWorkspaceDetails(workspaceId),
    })
    
    const TotalTask= data?.stats.activeTasks || "" + data?.stats.completedTasks + data?.stats.inProgressTasks 
    const createdAt = data?.createdAt
        ? new Date(data.createdAt).toLocaleDateString()
        : ""
    
    
    

  return (
    <div className="space-y-3 py-4 text-white">
      <section
        aria-labelledby="workspace-general-heading"
        className="rounded-md border border-[#222] bg-[#0b0b0b] p-4 sm:p-5"
      >
        <h2
          id="workspace-general-heading"
          className="text-sm font-semibold"
        >
          General
        </h2>
        <p className="mt-1 text-[11px] text-[#929292]">
          Basic information about this workspace.
        </p>

        <div className="mt-3 flex items-center gap-3">
          <div
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-md bg-[#211b46] text-sm font-semibold text-[#c2b8ff]"
          >
            {data?.name.slice(0,1).toUpperCase()}
          </div>
          <p className="text-[10px] text-[#929292]">
            The icon uses the first letter of the workspace name.
          </p>
        </div>

        <form className="mt-3 space-y-3">
          <label className="block text-[10px] text-[#a3a3a3]">
            Workspace name
            <input
              defaultValue={data?.name}
              onChange={(e)=> setWorkspaceName(e.target.value)}
              className="mt-1.5 block w-full rounded-md border border-[#252525] bg-[#090909] px-3 py-2 text-[11px] text-white outline-none transition focus:border-[#7057ef]"
            />
          </label>

          <label className="block text-[10px] text-[#a3a3a3]">
            Workspace description (optional)
            <textarea
              defaultValue={data?.description || ""}
              onChange={(e)=> setWorkspaceDescription(e.target.value)}
              rows={3}
              className="mt-1.5 block w-full resize-y rounded-md border border-[#252525] bg-[#090909] px-3 py-2 text-[11px] leading-5 text-white outline-none transition focus:border-[#7057ef]"
            />
          </label>

          <button
            type="button"
            className="rounded-md bg-[#7057ef] px-3 py-2 text-[10px] font-medium text-white transition hover:bg-[#806af4]"
          >
            Save Changes
          </button>
        </form>
      </section>

      <section
        aria-labelledby="workspace-details-heading"
        className="rounded-md border border-[#222] bg-[#0b0b0b] p-4 sm:p-5"
      >
        <h2
          id="workspace-details-heading"
          className="text-sm font-semibold"
        >
          Workspace details
        </h2>
        <dl className="mt-2 divide-y divide-[#242424] text-[10px]">
          <div className="flex items-center justify-between gap-4 py-2">
            <dt className="text-[#929292]">Workspace ID</dt>
            <dd className="font-medium text-white">{data?.id}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-2">
            <dt className="text-[#929292]">Created</dt>
            <dd className="font-medium text-white">{createdAt}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-2">
            <dt className="text-[#929292]">Members</dt>
            <dd className="font-medium text-white">{data?.memberships.length}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-2">
            <dt className="text-[#929292]">Projects</dt>
            <dd className="font-medium text-white">{data?.recentProjects.length}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 pt-2">
            <dt className="text-[#929292]">Tasks</dt>
            <dd className="font-medium text-white">{TotalTask}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
