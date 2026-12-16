import { MembershipSummary } from "@/lib/http/client"
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";

type memberlistProps={
    workspaceId: string,
    setTransferConfirmOpen: ()=> void,
    memberships: MembershipSummary[]
}
export function MemberList({workspaceId,setTransferConfirmOpen, memberships}: memberlistProps){
    const [selectedMemberUserId, setSelectedMemberUserId]= useState<string>("");
    const router= useRouter();
    const eligibleMembers = memberships.filter(
      (member) =>
        member.status === "ACTIVE" &&
        (member.role === "ADMIN" || member.role === "MEMBER"),
    );

     const TransferMutation= useMutation({
        mutationFn: async(workspaceId: string)=> {
           const response= await fetch(`/api/auth/memberships/transfer/${encodeURIComponent(workspaceId)}`,{
            method: "PUT",
            body: JSON.stringify({ userId: selectedMemberUserId }),
            headers: { "Content-Type": "application/json" },
           })

           const result= await response.json();

           if(!response.ok){
            const message = result?.message ?? result?.error;
            throw new Error(
              typeof message === "string"
                ? message
                : "Failed to transfer workspace ownership.",
            );
           }

           return result;
        },

        onSuccess:()=>{
            toast.success("Ownerships Transfer succesfully!")
            setTransferConfirmOpen();
            router.refresh();
        },

        onError: (error: Error) => {
          toast.error(error.message);
        }
      });
    
    return(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-project-title"
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#151515] p-6 text-white shadow-2xl"
          >
            <h2 id="delete-project-title" className="text-lg font-semibold">
              Transfer Ownerships?
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              ownerships will be completely Transfer. This action cannot
              be undone.
            </p>

            <div className="max-h-40 space-y-2 overflow-y-auto rounded-xl border border-white/10 p-3">
                {eligibleMembers.map((member) => (
                  <label
                    key={member.id}
                    className="flex items-center gap-3 text-sm text-white/80"
                  >
                    <input
                      type="radio"
                      name="ownership-transfer-member"
                      value={member.user.id}
                      className="h-4 w-4 accent-violet-500"
                      checked={selectedMemberUserId === member.user.id}
                      onChange={()=> setSelectedMemberUserId(member.user.id)}
                    />
                    <span>{member.user.name ?? member.user.email ?? "Unnamed member"}</span>
                  </label>
                ))}
                {eligibleMembers.length === 0 && (
                  <p className="text-sm text-gray-400">
                    No active admins or members are available to become owner.
                  </p>
                )}
              </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={setTransferConfirmOpen}
                className="rounded-lg cursor-pointer border border-white/15 px-4 py-2 text-sm text-gray-200 hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!selectedMemberUserId || TransferMutation.isPending}
                onClick={()=> TransferMutation.mutate(workspaceId)}
                className="inline-flex min-w-40 items-center justify-center gap-2 cursor-pointer rounded-lg bg-red-600 px-4 py-2 text-sm font-medium hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {TransferMutation.isPending ? <>
                    <span
                      aria-hidden="true"
                      className="block shrink-0 h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white "
                    />
                    Transfer...
                </> : "Transfer Ownership"}
                
              </button>
            </div>
          </section>
        </div>
    )
}