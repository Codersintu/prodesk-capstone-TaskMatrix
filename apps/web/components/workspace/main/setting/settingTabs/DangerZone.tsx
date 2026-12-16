import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";
import { MemberList } from "./MemberList";
import { getWorkspaceMember, WorkspaceMemberSummary } from "@/lib/http/client";

export default function DangerZone({workspaceId}:{workspaceId: string}) {
  const [deleteConfirmOpen,setDeleteConfirmOpen]=useState<boolean>(false);
  const [transferConfirmOpen, setTransferConfirmOpen]= useState<boolean>(false);

  const router=useRouter();

  const { data, isLoading, isError } = useQuery({
      queryKey: ["workspaceMember", workspaceId],
      queryFn: getWorkspaceMember,
  });

  const workspace=data?.find((item: WorkspaceMemberSummary)=> item.id === workspaceId);

  const memberships= workspace?.memberships ?? [];
  const canTransferOwnerships= workspace?.currentUserRole === "OWNER";
  const AllowleaveWorkspace= workspace?.currentUserRole === "ADMIN" || workspace?.currentUserRole === "MEMBER";
  const AllowdeleteWorkspace= workspace?.currentUserRole === "OWNER";

  const handleDeleteWorkspace= useMutation({
    mutationFn: async(workspaceId: string)=> {
       const response=await fetch(`/api/auth/workspace/delete/${encodeURIComponent(workspaceId)}`,{
        method: "DELETE"
       });

       const result= await response.json();

       if(!response.ok){
        throw new Error(
          result?.message ?? result?.error ?? "Failed to delete workspace.",
        );
       };

       return result;
    },
    onSuccess: ()=>{
       toast.success("Workspace deleted successfully.");
       setDeleteConfirmOpen(false);
       router.replace("/workspace");
       router.refresh();
     },

    onError: (error: Error)=> {
       toast.error(error.message);
     },
  });

  const leaveWorkspaceMutation= useMutation({
    mutationFn: async(workspaceId: string)=> {
      const response= await fetch(`/api/auth/workspace/leave/${encodeURIComponent(workspaceId)}`,{
        method:"DELETE",
        headers: { "Content-Type": "application/json" },
      });

      const result= await response.json();

      if(!response.ok){
        throw new Error(
          result?.message ?? result?.error ?? "Failed to Exit workspace.",
        );
      }

      return result;
    },

    onSuccess: ()=> {
      toast.success("You have successfully left the workspace.");
      router.push("/workspace");
      router.refresh();
    },

    onError: (error: Error)=> {
      toast.error(error?.message);
    },

  });

  return (
    <>
    <section
      aria-labelledby="danger-zone-heading"
      className="mt-4 rounded-md border border-red-950 bg-[#0b0b0b] px-4 sm:px-5"
    >
      <header className="py-3">
        <h2
          id="danger-zone-heading"
          className="text-2xl font-semibold text-red-400"
        >
          Danger zone
        </h2>
        <p className="mt-1 text-[15px] text-[#929292]">
          These actions are permanent in a real app. Take a moment before you
          confirm.
        </p>
      </header>

      <div className="flex items-center justify-between gap-4 border-t border-[#242424] py-3">
        <div className="min-w-0">
          <h3 className="text-[20px] font-medium text-white">
            Transfer ownership
          </h3>
          <p className="mt-0.5 text-[13px] text-[#929292]">
            Hand this workspace over to another member.
          </p>
        </div>
        <button
          type="button"
          onClick={()=> setTransferConfirmOpen(true)}
          disabled={!canTransferOwnerships}
          className={`shrink-0 cursor-pointer disabled:text-[#555252] disabled:cursor-not-allowed disabled:opacity-60 rounded-md border border-[#252525] px-3 py-1.5 text-[14px] font-medium text-white transition hover:bg-[#151515]`}
        >
          Transfer Ownership
        </button>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-[#242424] py-3">
        <div className="min-w-0">
          <h3 className="text-[20px] font-medium text-white">Leave workspace</h3>
          <p className="mt-0.5 text-[14px] text-[#929292]">
            You&apos;ll lose access to this workspace&apos;s projects and tasks.
          </p>
          <p className="mt-0.5 text-[14px] text-[#929292]">
            Owners can&apos;t leave. Transfer ownership first.
          </p>
        </div>
        <button
          type="button"
          onClick={()=> leaveWorkspaceMutation.mutate(workspaceId)}
          disabled={leaveWorkspaceMutation.isPending || !AllowleaveWorkspace}
          className={`shrink-0 disabled:cursor-not-allowed disabled:text-[#434141] disabled:opacity-60 cursor-pointer rounded-md border border-[#202020] px-3 py-1.5 text-[14px] font-medium text-[#f4f2f2]`}
        >
          {leaveWorkspaceMutation.isPending ? 
          <>
          <div className=""></div>
          Leaving...
          </> :
           "Leave Workspace"}
        </button>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-[#242424] py-3">
        <div className="min-w-0">
          <h3 className="text-[20px] font-medium text-white">Delete workspace</h3>
          <p className="mt-0.5 text-[14px] text-[#929292]">
            Permanently remove this workspace with all of its projects, tasks,
            and members.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDeleteConfirmOpen(true)}
          disabled={isLoading || !AllowdeleteWorkspace}
          title={
            !AllowdeleteWorkspace
              ? "Only the workspace owner can delete this workspace."
              : undefined
          }
          className="shrink-0 cursor-pointer rounded-md bg-red-600 px-3 py-1.5 text-[14px] font-medium text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:bg-red-950 disabled:text-red-300 disabled:opacity-60 disabled:hover:bg-red-950"
        >
          Delete Workspace
        </button>
      </div>
    </section>

           {transferConfirmOpen && (
              <MemberList workspaceId={workspaceId} setTransferConfirmOpen={()=>setTransferConfirmOpen(false)} memberships={memberships}/>
            )}

        {deleteConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-project-title"
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#151515] p-6 text-white shadow-2xl"
          >
            <h2 id="delete-project-title" className="text-lg font-semibold">
              Delete workspace?
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              This workspace will be completely removed. This action cannot
              be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteConfirmOpen(false)}
                className="rounded-lg border cursor-pointer border-white/15 px-4 py-2 text-sm text-gray-200 hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={handleDeleteWorkspace.isPending}
                onClick={() => handleDeleteWorkspace.mutate(workspaceId)}
                className="inline-flex cursor-pointer min-w-40 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {handleDeleteWorkspace.isPending
                  ? <>
                      <span
                        aria-hidden="true"
                        className="block h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-white/35 border-t-white"
                      />
                      Deleting...
                    </>
                  : "Delete workspace"}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
