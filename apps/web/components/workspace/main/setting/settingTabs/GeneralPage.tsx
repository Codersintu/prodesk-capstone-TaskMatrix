import type { WorkspaceInput } from "@/lib/CreateSchema";
import { getWorkspaceDetails } from "@/lib/http/client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

type WorkspaceUpdateResponse = {
  id: string;
  name: string;
  description: string | null;
};

export default function GeneralPage({ workspaceId }: { workspaceId: string }) {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ["workspaceDetails", workspaceId],
    queryFn: () => getWorkspaceDetails(workspaceId),
  });

  const totalTask =
    (data?.stats.activeTasks ?? 0) +
    (data?.stats.completedTasks ?? 0) +
    (data?.stats.inProgressTasks ?? 0);
  const createdAt = data?.createdAt
    ? new Date(data.createdAt).toLocaleDateString()
    : "";

  const form = useForm<WorkspaceInput>({
    defaultValues: {
      name: "",
      description: "",
    },
  });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = form;

  useEffect(() => {
    if (data && !isDirty) {
      reset({
        name: data.name,
        description: data.description ?? "",
      });
    }
  }, [data?.name, data?.description, isDirty, reset]);

  const updateWorkspaceDetail = useMutation({
    mutationFn: async (
      values: WorkspaceInput,
    ): Promise<WorkspaceUpdateResponse> => {
      const response = await fetch(
        `/api/auth/workspace/update/${encodeURIComponent(workspaceId)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        },
      );

      const result = await response.json();
      if (!response.ok) {
        throw new Error(
          result?.message ?? result?.error ?? "Failed to update workspace.",
        );
      }

      return result.workspace as WorkspaceUpdateResponse;
    },
    onSuccess: async (workspace) => {
      reset({
        name: workspace.name,
        description: workspace.description ?? "",
      });
      await queryClient.invalidateQueries({
        queryKey: ["workspaceDetails", workspaceId],
      });
      toast.success("Workspace updated.");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return (
    <div className="space-y-3 py-4 text-white">
      <section
        aria-labelledby="workspace-general-heading"
        className="rounded-md border border-[#222] bg-[#0b0b0b] p-4 sm:p-5"
      >
        <h2
          id="workspace-general-heading"
          className="text-xl font-semibold"
        >
          General
        </h2>
        <p className="mt-1 text-[12px] text-[#929292]">
          Basic information about this workspace.
        </p>

        <div className="mt-3 flex items-center gap-3">
          <div
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-md bg-[#211b46] text-xl font-semibold text-[#c2b8ff]"
          >
            {data?.name.slice(0,1).toUpperCase()}
          </div>
          <p className="text-[11px] text-[#929292]">
            The icon uses the first letter of the workspace name.
          </p>
        </div>

        <form
          onSubmit={handleSubmit((values) => updateWorkspaceDetail.mutate(values))}
          className="mt-3 space-y-3"
        >
          <label className="block text-[15px] text-[#a3a3a3]">
            Workspace Name
            <input
              className="mt-1.5 block w-full rounded-md border border-[#252525] bg-[#090909] px-3 py-2 text-[13px] text-white outline-none transition focus:border-[#7057ef]"
              {...register("name",{
                required: "give workspace name",
                minLength:{
                  value: 2,
                  message: "Use at least 2 characters.",
                },
                maxLength: {
                  value: 100,
                   message: "Keep the name under 100 characters.",
                }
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
          </label>

          <label className="block text-[15px] text-[#a3a3a3]">
            Workspace description (optional)
            <textarea
              rows={3}
              className="mt-1.5 block w-full resize-y rounded-md border border-[#252525] bg-[#090909] px-3 py-2 text-[13px] leading-5 text-white outline-none transition focus:border-[#7057ef]"
              {...register("description",{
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
          </label>

          <button
            type="submit"
            disabled={!isDirty || updateWorkspaceDetail.isPending || isSubmitting}
            className="rounded-md bg-[#7057ef] px-6 py-2 text-[14px] font-medium text-white transition hover:bg-[#806af4] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            {updateWorkspaceDetail.isPending ? (
                  <>
                    saving...
                  </>
                ) : (
                  <>
                    save
                  </>
                )}
          </button>
        </form>
      </section>

      <section
        aria-labelledby="workspace-details-heading"
        className="rounded-md border border-[#222] bg-[#0b0b0b] p-4 sm:p-5"
      >
        <h2
          id="workspace-details-heading"
          className="text-2xl font-semibold"
        >
          Workspace details
        </h2>
        <dl className="mt-2 divide-y divide-[#242424] text-[14px]">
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
            <dd className="font-medium text-white">            {data?.memberships.length}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-2">
            <dt className="text-[#929292]">Projects</dt>
            <dd className="font-medium text-white">{data?.recentProjects.length}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 pt-2">
            <dt className="text-[#929292]">Tasks</dt>
            <dd className="font-medium text-white">{totalTask}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
