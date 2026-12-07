"use client";

import { useEffect, useState } from "react";
import {
  addProjectMember,
  removeprojectMember,
  type ProjectMemberSummary,
  type ProjectListResponse,
  type ProjectSummary,
  type UserSummary,
} from "../../../../lib/http/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import CreatetaskModel from "../Task/CreatetaskModel";
import { ArrowRight, Edit } from "lucide-react";
import { useForm } from "react-hook-form";
import {
  ProjectModelFormInput,
  projectModelInput,
} from "../../../../lib/CreateSchema";

type ProjectCardProps = ProjectSummary & {
  workspaceMembers: UserSummary[];
  canCreateProject: boolean;
  workspaceId: string;
};

export default function ProjectCard({
  id,
  name,
  description,
  deadline,
  status,
  createdBy,
  members: initialMembers = [],
  workspaceMembers,
  canCreateProject,
  workspaceId,
}: ProjectCardProps) {
  const [members, setMembers] =
    useState<ProjectMemberSummary[]>(initialMembers);
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [addMembersOpen, setAddMembersOpen] = useState(false);
  const [createTaskOpen, setCreateTaskOpen] = useState(false);
  const [teamOpen, setTeamOpen] = useState(false);
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [activeEditMode, setActiveEditMode] = useState(false);
  const displayName = createdBy.name ?? createdBy.email ?? "Unnamed user";

  useEffect(() => {
    setMembers(initialMembers);
  }, [initialMembers]);

  const availableMembers = workspaceMembers.filter(
    (workspaceMember) =>
      !members.some(
        (projectMember) => projectMember.user.id === workspaceMember.id,
      ),
  );

  const queryClient = useQueryClient();
  const addingMember = useMutation({
    mutationFn: (userIds: string[]) => addProjectMember(id, userIds),

    onSuccess: async () => {
      toast.success("Project member(s) added.");
      setSelectedMemberIds([]);
      setAddMembersOpen(false);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: ["projectdata"] });
    },
  });

  const removeMember = useMutation({
    mutationFn: (userId: string) => removeprojectMember(id, userId),

    onSuccess: async () => {
      toast.success("Project member removed.");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: ["projectdata"] });
    },
  });

  const handleDeleteProject = useMutation({
    mutationFn: () =>
      fetch(`/api/auth/project/delete/${id}`, { method: "DELETE" }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["projectdata"] });
      toast.success("Project deleted.");
      setDeleteConfirmOpen(false);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const form = useForm<ProjectModelFormInput>({
    defaultValues: {
      workspaceId: workspaceId,
      name,
      description: description ?? "",
      deadline: deadline?.slice(0, 10) ?? "",
      status: status ?? "ACTIVE",
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = form;

  const updateProject = useMutation({
    mutationFn: async (values: ProjectModelFormInput) => {
      const response = await fetch(`/api/auth/project/updateproject/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = await response.json();

      if (!response.ok) {
        toast.error(
          result?.message ?? result?.error ?? "Failed to update project.",
        );
        return;
      }

      return result.project;
    },
    onSuccess: async (updatedProject) => {
      queryClient.setQueriesData<ProjectListResponse>(
        { queryKey: ["projectdata"] },
        (current) =>
          current
            ? {
                ...current,
                projects: current.projects.map((project) =>
                  project.id === updatedProject?.id
                    ? { ...project, ...updatedProject }
                    : project,
                ),
              }
            : current,
      );
      await queryClient.invalidateQueries({ queryKey: ["projectdata"] });
      setActiveEditMode(false);
      toast.success("Project updated.");
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
  return (
    <>
      <article className="rounded-xl border border-[#222] bg-[#0b0b0b] p-4">
        {activeEditMode ? (
          // update project form
          <form
            className="relative space-y-5 px-6 py-6 sm:px-8"
            onSubmit={handleSubmit((values) => updateProject.mutate(values))}
          >
            <div>
              <input
                type="text"
                className="w-full rounded-xl border border-white/12 bg-black/25 px-4 py-3 text-sm text-white outline-none transition focus:border-violet-400/70 focus:ring-4 focus:ring-violet-500/10 scheme-dark"
                placeholder="Project name"
                {...register("name", {
                  required: "Give your workspace a name.",
                  minLength: {
                    value: 2,
                    message: "Use at least 2 characters.",
                  },
                  maxLength: {
                    value: 100,
                    message: "Keep the name under 100 characters.",
                  },
                })}
              />
              {errors.name && (
                <p
                  className="mt-2 text-xs text-rose-300"
                  id="workspace-name-error"
                >
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="text-white outline-blue-950 ">
              <select
                {...register("status")}
                className="w-full rounded-xl border border-white/12 bg-black/25 px-4 py-3 text-sm text-white outline-none transition focus:border-violet-400/70 focus:ring-4 focus:ring-violet-500/10 scheme-dark"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="ARCHIVED">ARCHIVED</option>
              </select>
            </div>

            <div className="relative">
              <input
                type="date"
                className="w-full rounded-xl border border-white/12 bg-black/25 px-4 py-3 pr-12 text-sm text-white outline-none transition focus:border-violet-400/70 focus:ring-4 focus:ring-violet-500/10 scheme-dark [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-4 [&::-webkit-calendar-picker-indicator]:h-4 [&::-webkit-calendar-picker-indicator]:w-4 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-70"
                {...register("deadline")}
              />

              {errors.deadline && (
                <p
                  className="mt-2 text-xs text-rose-300"
                  id="project-deadline-error"
                >
                  {errors.deadline.message}
                </p>
              )}
            </div>

            <div>
              <textarea
                className="w-full rounded-xl border border-white/12 bg-black/25 px-4 py-3 text-sm text-white outline-none transition focus:border-violet-400/70 focus:ring-4 focus:ring-violet-500/10 scheme-dark"
                placeholder="Project description (optional)"
                rows={3}
                defaultValue={description ?? ""}
                {...register("description", {
                  maxLength: {
                    value: 500,
                    message: "Keep the description under 500 characters.",
                  },
                })}
              />
              {errors.description && (
                <p className="mt-2 text-xs text-rose-300">
                  {errors.description.message}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-5">
              <button
                onClick={() => setActiveEditMode(false)}
                className="cursor-pointer rounded-lg bg-gray-600 px-3 py-2 text-xs font-medium text-white hover:bg-red-500"
              >
                cancel
              </button>

              <button
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                disabled={!isDirty || isSubmitting || updateProject.isPending}
                type="submit"
              >
                {updateProject.isPending ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white"
                    />
                    updating...
                  </>
                ) : (
                  <>
                    update
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>

        ) : (
          // display project details
          <>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="truncate text-xl font-semibold text-white">
                  {name}
                </h3>

                <span
                  className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-[10px] ${
                    status === "ACTIVE"
                      ? "bg-gray-800 text-green-400"
                      : "bg-gray-800 text-gray-300"
                  }`}
                >
                  {status}
                </span>
              </div>
              {canCreateProject && (
                <div className="relative flex gap-3">
                  <button
                    type="button"
                    onClick={() => setCreateTaskOpen(true)}
                    className="mr-2 cursor-pointer rounded-lg bg-violet-600 px-3 py-2 text-xs font-medium text-white hover:bg-violet-500"
                  >
                    Add task
                  </button>

                  <button
                    onClick={() => setActiveEditMode(!activeEditMode)}
                    type="button"
                    className="cursor-pointer rounded-lg bg-violet-600 px-3 py-2 text-xs font-medium text-white hover:bg-violet-500"
                  >
                    <Edit className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    aria-label={`Project actions for ${name}`}
                    aria-expanded={menuOpen}
                    onClick={() => setMenuOpen((open) => !open)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-xl text-gray-400 hover:bg-white/10 hover:text-white"
                  >
                    ⋮
                  </button>
                  {menuOpen && (
                    <div className="absolute right-0 top-full z-10 mt-1 w-32 rounded-lg border border-[#333] bg-[#151515] p-1 shadow-xl">
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          setDeleteConfirmOpen(true);
                        }}
                        className="px-2 py-1 text-left text-sm text-red-300 hover:bg-red-950/50"
                      >
                        Delete project
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <p className="mt-3 min-h-8 text-sm leading-relaxed text-[#a3a3a3]">
              {description || "No description"}
            </p>

            <p className="text-sm text-[#a3a3a3]">
              deadline:{" "}
              {deadline
                ? new Date(deadline).toLocaleDateString()
                : "No deadline"}
            </p>
          </>
        )}
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#222] pt-3">
          <div className="flex min-w-0 items-center gap-2 text-xs text-[#a3a3a3]">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-950 text-amber-300">
              {displayName.slice(0, 1).toUpperCase()}
            </span>
            <span className="truncate">
              Lead · <span className="text-[#dedede]">{displayName}</span>
            </span>
          </div>

          <div className="flex shrink-0 items-center">
            {members.slice(0, 4).map(({ user }) => {
              const memberName = user.name ?? user.email ?? "Unnamed member";
              return (
                <span
                  key={user.id}
                  title={memberName}
                  className="-ml-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#0b0b0b] bg-violet-950 text-[9px] text-violet-200 first:ml-0"
                >
                  {memberName.slice(0, 2).toUpperCase()}
                </span>
              );
            })}
            {canCreateProject && (
              <button
                type="button"
                aria-label={`Add members to ${name}`}
                onClick={() => setAddMembersOpen(true)}
                className="ml-1 flex h-7 w-7 items-center justify-center rounded-full border border-dashed border-gray-500 text-base text-gray-300 hover:border-violet-400 hover:text-white"
              >
                +
              </button>
            )}
          </div>
        </div>
        {canCreateProject && (
          <>
            <button
              type="button"
              aria-expanded={teamOpen}
              onClick={() => setTeamOpen((open) => !open)}
              className="mt-3 text-xs text-violet-300 hover:text-violet-200"
            >
              {teamOpen ? "Hide team" : `Manage team (${members.length})`}
            </button>

            {teamOpen && (
              <div className="mt-3 space-y-2 border-t border-[#222] pt-3">
                {members.length === 0 ? (
                  <p className="text-xs text-gray-400">
                    No project members yet.
                  </p>
                ) : (
                  members.map(({ user }) => {
                    const memberName =
                      user.name ?? user.email ?? "Unnamed member";
                    return (
                      <div
                        key={user.id}
                        className="flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm text-white">
                            {memberName}
                          </p>
                          {user.email && (
                            <p className="truncate text-xs text-gray-500">
                              {user.email}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => removeMember.mutate(user.id)}
                          className="shrink-0 cursor-pointer rounded-md px-2 py-1 text-xs text-red-300 hover:bg-red-950/50"
                        >
                          remove
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </>
        )}
      </article>

      {deleteConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-project-title"
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#151515] p-6 text-white shadow-2xl"
          >
            <h2 id="delete-project-title" className="text-lg font-semibold">
              Delete {name}?
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              This project will be removed from this preview. This action cannot
              be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteConfirmOpen(false)}
                className="rounded-lg border border-white/15 px-4 py-2 text-sm text-gray-200 hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={handleDeleteProject.isPending}
                onClick={() => handleDeleteProject.mutate()}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {handleDeleteProject.isPending
                  ? "Deleting..."
                  : "Delete project"}
              </button>
            </div>
          </section>
        </div>
      )}

      {addMembersOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-project-members-title"
            className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#151515] p-6 text-white shadow-2xl"
          >
            <h2
              id="add-project-members-title"
              className="text-lg font-semibold"
            >
              Add members to {name}
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              Select active members of this workspace.
            </p>

            <div className="mt-5 max-h-64 space-y-2 overflow-y-auto">
              {availableMembers.length === 0 ? (
                <p className="rounded-lg border border-[#292929] p-3 text-sm text-gray-400">
                  All active workspace members are already on this project.
                </p>
              ) : (
                availableMembers.map((member) => (
                  <div
                    key={member.id}
                    className="flex cursor-pointer items-center gap-3 rounded-lg border border-[#292929] p-3 hover:bg-white/5"
                  >
                    <input
                      type="checkbox"
                      aria-label={`Select ${member.name ?? member.email ?? "member"}`}
                      checked={selectedMemberIds.includes(member.id)}
                      onChange={(event) =>
                        setSelectedMemberIds((selected) =>
                          event.target.checked
                            ? [...selected, member.id]
                            : selected.filter((id) => id !== member.id),
                        )
                      }
                      className="h-4 w-4 accent-violet-500"
                    />
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-950 text-xs text-violet-200">
                      {(member.name ?? member.email ?? "?")
                        .slice(0, 1)
                        .toUpperCase()}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm">
                        {member.name ?? "Unnamed member"}
                      </span>
                      <span className="block truncate text-xs text-gray-400">
                        {member.email}
                      </span>
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setAddMembersOpen(false);
                  setSelectedMemberIds([]);
                }}
                className="rounded-lg border border-white/15 px-4 py-2 text-sm text-gray-200 hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => addingMember.mutate(selectedMemberIds)}
                disabled={
                  selectedMemberIds.length === 0 || addingMember.isPending
                }
                className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {addingMember.isPending ? "Adding..." : "Add selected"}
              </button>
            </div>
          </section>
        </div>
      )}
      {createTaskOpen && (
        <CreatetaskModel
          projectId={id}
          projectMembers={members.map(({ user }) => user)}
          onClose={() => setCreateTaskOpen(false)}
        />
      )}
    </>
  );
}
