import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getWorkspaceMember,
  removeMemberFromWorkspace,
  updateMemberFromWorkspace,
  type WorkspaceMemberSummary,
} from "../../../../lib/http/client";
import InvitememberModel from "../Invitation/InvitememberModel";
import { EllipsisVertical } from "lucide-react";
import { toast } from "react-toastify";
import MemberSkeletonLoader from "./MemberSkeletonLoader";

export default function MemberPage({ workspaceId }: { workspaceId: string }) {
  const [openInvitePage, setopenInvitePage] = useState(false);
  const [openEditPage, setopenEditPage] = useState<string | null>(null);
  const [editRoleOn, setEditRoleOn] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<"ADMIN" | "MEMBER">(
    "MEMBER",
  );

  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["workspaceMember", workspaceId],
    queryFn: getWorkspaceMember,
  });
  const workspace = data?.find(
    (item: WorkspaceMemberSummary) => item.id === workspaceId,
  );
  const memberships = workspace?.memberships ?? [];
  const canInviteMembers = workspace?.currentUserRole === "OWNER";
  const canManageMembers =
    workspace?.currentUserRole === "OWNER" ||
    workspace?.currentUserRole === "ADMIN";

  const removeMember = useMutation({
    mutationFn: (membershipId: string) =>
      removeMemberFromWorkspace(membershipId),

    onSuccess: () => {
      toast.success("Member removed successfully");
      setopenEditPage(null);
    },

    onError: (error: any) => {
      return toast.error(error?.message ?? "Error removing member");
    },

    onSettled: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["workspaceMember", workspaceId],
      });
    },
  });

  const updateMember = useMutation({
    mutationFn: ({
      membershipId,
      role,
    }: {
      membershipId: string;
      role: "ADMIN" | "MEMBER";
    }) => updateMemberFromWorkspace(membershipId, { role }),
    onSuccess: async (result) => {
      queryClient.setQueryData<WorkspaceMemberSummary[]>(
        ["workspaceMember", workspaceId],
        (current) =>
          current?.map((item) =>
            item.id === workspaceId
              ? {
                  ...item,
                  memberships: item.memberships.map((membership) =>
                    membership.id === result.membership.id
                      ? { ...membership, role: result.membership.role }
                      : membership,
                  ),
                }
              : item,
          ),
      );
      await queryClient.invalidateQueries({
        queryKey: ["workspaceMember", workspaceId],
      });
      toast.success("Member role updated.");
      setEditRoleOn(null);
      setopenEditPage(null);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return (
    <>
      <section
        className="h-full overflow-y-auto p-4 text-white sm:p-5"
        aria-labelledby="members-heading"
      >
        <nav
          aria-label="Breadcrumb"
          className="mb-2 text-[10px] text-[#8a8a8a]"
        >
          Workspace <span className="mx-1">/</span>{" "}
          <span className="text-[#b8b8b8]">Members</span>
        </nav>
        <header className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h1 id="members-heading" className="text-base font-semibold">
              Team Members
            </h1>
            <p className="mt-1 text-[11px] text-[#a3a3a3]">
              Manage your workspace members.
            </p>
          </div>

          {canInviteMembers && (
            <button
              type="button"
              onClick={() => setopenInvitePage(true)}
              className="flex shrink-0 items-center gap-1.5 rounded-md bg-[#7057ef] px-3 py-2 text-[10px] font-medium hover:bg-[#806af4]"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                className="h-3 w-3"
              >
                <path
                  d="M6 7a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm-4 7v-1a4 4 0 0 1 8 0v1H2Zm10-8h4m-2-2v4"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Invite Member
            </button>
          )}
        </header>
        <div className="overflow-x-auto rounded-md border border-[#222] bg-[#0b0b0b]">
          <table className="w-full min-w-2xl border-collapse text-left text-[10px]">
            <thead>
              <tr className="text-[9px] uppercase tracking-wide text-[#8a8a8a]">
                <th scope="col" className="px-3 py-3 font-medium text-sm">
                  Member
                </th>
                <th scope="col" className="px-3 py-3 font-medium text-sm">
                  Email
                </th>
                <th scope="col" className="px-3 py-3 font-medium text-sm">
                  Role
                </th>
                <th scope="col" className="px-3 py-3 font-medium text-sm">
                  Status
                </th>
                <th scope="col" className="px-3 py-3 text-right font-medium">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <MemberSkeletonLoader/>
              ) : isError ? (
                <tr>
                  <td className="px-3 py-4 text-rose-300" colSpan={5}>
                    Unable to load members.
                  </td>
                </tr>
              ) : memberships.length === 0 ? (
                <tr>
                  <td className="px-3 py-4 text-gray-400" colSpan={5}>
                    No active members found.
                  </td>
                </tr>
              ) : (
                memberships.map((membership) => {
                  const member = membership.user;
                  const displayName =
                    member.name ?? member.email ?? "Unnamed member";

                  return (
                    <tr
                      key={member.id}
                      className="relative border-t border-[#222]"
                    >
                      <td className="whitespace-nowrap px-3 py-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[8px] font-medium`}
                          >
                            {displayName.slice(0, 2).toUpperCase()}
                          </span>
                          <span className="font-medium text-[#e5e5e5] text-sm">
                            {displayName}
                          </span>
                          {membership.role === "OWNER" && (
                            <span className="text-[9px] text-[#8a8a8a]">
                              (owner)
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="whitespace-nowrap text-sm px-3 py-2 text-[#c4c4c4]">
                        {member.email ?? "—"}
                      </td>
                      <td className="px-3 py-2">
                        {editRoleOn === membership.id ? (
                          <div className="flex items-center gap-2">
                            <select
                              value={selectedRole}
                              onChange={(event) => {
                                const role = event.target.value;
                                if (role === "ADMIN" || role === "MEMBER") {
                                  setSelectedRole(role);
                                }
                              }}
                              aria-label={`Role for ${displayName}`}
                              className="rounded-md border border-[#333] bg-[#111] px-2 py-1 text-xs text-white focus:border-violet-500 focus:outline-none"
                            >
                              <option value="MEMBER">Member</option>
                              <option value="ADMIN">Admin</option>
                            </select>
                            <button
                              type="button"
                              disabled={
                                updateMember.isPending ||
                                selectedRole === membership.role
                              }
                              onClick={() =>
                                updateMember.mutate({
                                  membershipId: membership.id,
                                  role: selectedRole,
                                })
                              }
                              className="rounded-md bg-violet-600 px-2 py-1 text-xs text-white hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {updateMember.isPending ? "Saving..." : "Save"}
                            </button>
                            <button
                              type="button"
                              disabled={updateMember.isPending}
                              onClick={() => setEditRoleOn(null)}
                              className="rounded-md px-2 py-1 text-xs text-gray-300 hover:bg-white/10 disabled:opacity-50"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : membership.role === "OWNER" ? (
                          <span className="rounded-full bg-violet-950/70 px-2 py-1 text-[9px] text-violet-300">
                            Owner
                          </span>
                        ) : (
                          <span className="rounded-full bg-[#404116] px-2 py-1 text-[9px] text-white">
                            {membership.role}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        <span
                          className={`rounded-full px-2 py-1 text-[9px] ${
                            membership.status === "INVITED"
                              ? "bg-amber-950/70 text-amber-400"
                              : "bg-emerald-950/70 text-emerald-400"
                          }`}
                        >
                          {membership.status}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right">
                        {canManageMembers && membership.role !== "OWNER" && (
                          <div className="">
                            <button
                              onClick={() =>
                                setopenEditPage((current) =>
                                  current === membership.id
                                    ? null
                                    : membership.id,
                                )
                              }
                              type="button"
                              aria-label={`Actions for ${displayName}`}
                              aria-expanded={openEditPage === membership.id}
                              className="text-[#777] hover:text-red-400 cursor-pointer"
                            >
                              <EllipsisVertical className="h-4 w-4" />
                            </button>
                            {openEditPage === membership.id && (
                              <div className="absolute right-10 -top-12 z-10 mt-1 min-w-24 rounded-xl border border-gray-700 bg-[#080808] p-1 text-white shadow-xl">
                                <div className="flex flex-col gap-2 text-center">
                                  <button
                                    type="button"
                                    disabled={removeMember.isPending}
                                    onClick={() =>
                                      removeMember.mutate(membership.id)
                                    }
                                    className="rounded-md bg-black px-2 py-1 text-[11px] text-white hover:bg-red-600 *:disabled:cursor-not-allowed disabled:bg-gray-600 disabled:text-gray-400"
                                  >
                                    {removeMember.isPending
                                      ? "Removing..."
                                      : "Delete"}
                                  </button>
                                  {(workspace?.currentUserRole === "OWNER" ||
                                    membership.role !== "ADMIN") && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setopenEditPage(null);
                                        setSelectedRole(
                                          membership.role === "ADMIN"
                                            ? "ADMIN"
                                            : "MEMBER",
                                        );
                                        setEditRoleOn(membership.id);
                                      }}
                                      className="rounded-md bg-black px-2 py-1 text-[11px] text-white hover:bg-blue-600"
                                    >
                                      Edit role
                                    </button>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
      {canInviteMembers && openInvitePage && (
        <InvitememberModel
          workspaceId={workspaceId}
          onClose={() => setopenInvitePage(false)}
        />
      )}
    </>
  );
}
