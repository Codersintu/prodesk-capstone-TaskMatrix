"use client";

import { SubmitHandler, useForm } from "react-hook-form";
import {
  taskModelFormInput,
  taskModelInput,
  taskModelSchema,
} from "../../../../lib/CreateSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import Arrright from "../../Icon/Arrright";
import Crossline from "../../Icon/Crossline";
import FolderIcon from "../../Icon/FolderIcon";
import { createTask } from "../../../../lib/http/client";
import type { UserSummary } from "../../../../lib/http/client";
import { toast } from "react-toastify";
import { useQueryClient } from "@tanstack/react-query";

export type CreatetaskModelProps = {
  projectId: string;
  projectMembers: UserSummary[];
  onClose: () => void;
};

export default function CreatetaskModel({
  projectId,
  projectMembers,
  onClose,
}: CreatetaskModelProps) {
  const queryClient = useQueryClient();
  const date= new Date();
  const methods = useForm<taskModelInput, unknown, taskModelFormInput>({
    resolver: zodResolver(taskModelSchema),
    defaultValues: {
      priority: "MEDIUM",
      status: "TODO",
      assigneeIds: [],
      startDate: date.toISOString().split("T")[0],
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = methods;

  const onSubmit: SubmitHandler<taskModelFormInput> = async (values) => {
    try {
      await createTask({
        ...values,
        projectId,
        startDate: values.startDate,
        dueDate: values.dueDate || null,
        assigneeIds: values.assigneeIds ?? [],
      });
      await queryClient.invalidateQueries({ queryKey: ["tasks", projectId] });
      toast.success("Task created.");
      onClose();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to create task.",
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
      <section
        aria-labelledby="create-task-title"
        aria-modal="true"
        className="relative my-auto w-full max-w-lg overflow-hidden rounded-3xl border border-white/10 bg-[#111116] text-white shadow-2xl shadow-black/50"
        role="dialog"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-violet-600/20 blur-[90px]"
        />

        <div className="relative border-b border-white/8 px-6 pb-5 pt-6 sm:px-8 sm:pt-8">
          {onClose && (
            <button
              aria-label="Close create task dialog"
              className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full text-white/55 transition hover:bg-white/8 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
              type="button"
              onClick={onClose}
            >
              <Crossline />
            </button>
          )}

          <div className="flex items-start gap-4 pr-8">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-500/10 text-violet-300">
              <FolderIcon />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">
                Project task
              </p>
              <h2
                className="mt-1 text-2xl font-semibold tracking-tight"
                id="create-task-title"
              >
                Create a task
              </h2>
              <p className="mt-2 max-w-sm text-sm leading-6 text-white/55">
                Add a task and assign it to members of this project.
              </p>
            </div>
          </div>
        </div>

        <form
          className="relative space-y-5 px-6 py-6 sm:px-8"
          onSubmit={handleSubmit(onSubmit)}
        >
          <div>
            <label
              className="mb-2 block text-sm font-medium text-white/85"
              htmlFor="task-title"
            >
              Task title <span className="text-violet-300">*</span>
            </label>
            <input
              autoFocus
              id="task-title"
              placeholder="e.g. Review project proposal"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={
                errors.title ? "task-title-error" : "task-title-hint"
              }
              className="w-full rounded-xl border border-white/12 bg-black/25 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-violet-400/70 focus:ring-4 focus:ring-violet-500/10"
              {...register("title")}
            />
            {errors.title ? (
              <p className="mt-2 text-xs text-rose-300" id="task-title-error">
                {errors.title.message}
              </p>
            ) : (
              <p className="mt-2 text-xs text-white/40" id="task-title-hint">
                Give the task a clear, specific title.
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm text-white/85">
              Priority
              <select
                className="mt-2 w-full rounded-xl border border-white/12 bg-[#17171d] px-3 py-3 text-sm text-white"
                {...register("priority")}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </label>
            <label className="text-sm text-white/85">
              Status
              <select
                className="mt-2 w-full rounded-xl border border-white/12 bg-[#17171d] px-3 py-3 text-sm text-white"
                {...register("status")}
              >
                <option value="TODO">To do</option>
                <option value="IN_PROGRESS">In progress</option>
                <option value="IN_REVIEW">In review</option>
                <option value="DONE">Done</option>
              </select>
            </label>
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-medium text-white/85">
              Assign to project members
            </legend>
            {projectMembers.length === 0 ? (
              <p className="rounded-xl border border-white/10 p-3 text-sm text-white/45">
                This project has no members to assign.
              </p>
            ) : (
              <div className="max-h-40 space-y-2 overflow-y-auto rounded-xl border border-white/10 p-3">
                {projectMembers.map((member) => (
                  <label
                    key={member.id}
                    className="flex items-center gap-3 text-sm text-white/80"
                  >
                    <input
                      type="checkbox"
                      value={member.id}
                      className="h-4 w-4 accent-violet-500"
                      {...register("assigneeIds")}
                    />
                    <span>{member.name ?? member.email ?? "Unnamed member"}</span>
                  </label>
                ))}
              </div>
            )}
            {errors.assigneeIds && (
              <p className="mt-2 text-xs text-rose-300">
                {errors.assigneeIds.message}
              </p>
            )}
          </fieldset>

          <div>
            <label
              htmlFor="task-start-date"
              className="mb-2 block text-sm font-medium text-white/85"
            >
              start date{" "}
            </label>
            <div className="relative">
              <input
                id="task-start-date"
                type="date"
                aria-invalid={Boolean(errors.startDate)}
                aria-describedby={
                  errors.startDate ? "task-start-date-error" : "task-start-date-hint"
                }
                className="w-full rounded-xl border border-white/12 bg-black/25 px-4 py-3 pr-12 text-sm text-white outline-none transition focus:border-violet-400/70 focus:ring-4 focus:ring-violet-500/10 scheme-dark [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-4 [&::-webkit-calendar-picker-indicator]:h-4 [&::-webkit-calendar-picker-indicator]:w-4 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-70"
                {...register("startDate")}
              />
              <p
                className="mt-2 text-xs text-white/40"
                id="task-start-date-hint"
              >
                Choose a start date.
              </p>
              {errors.startDate && (
                <p
                  className="mt-2 text-xs text-rose-300"
                  id="task-start-date-error"
                >
                  {errors.startDate.message}
                </p>
              )}
            </div>
          </div>

            <div>
            <label
              htmlFor="task-due-date"
              className="mb-2 block text-sm font-medium text-white/85"
            >
              Due date{" "}
              <span className="font-normal text-white/40">Optional</span>
            </label>
            <div className="relative">
              <input
                id="task-due-date"
                type="date"
                aria-invalid={Boolean(errors.dueDate)}
                aria-describedby={
                  errors.dueDate ? "task-due-date-error" : "task-due-date-hint"
                }
                className="w-full rounded-xl border border-white/12 bg-black/25 px-4 py-3 pr-12 text-sm text-white outline-none transition focus:border-violet-400/70 focus:ring-4 focus:ring-violet-500/10 scheme-dark [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-4 [&::-webkit-calendar-picker-indicator]:h-4 [&::-webkit-calendar-picker-indicator]:w-4 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-70"
                {...register("dueDate")}
              />
              <p
                className="mt-2 text-xs text-white/40"
                id="task-due-date-hint"
              >
                Choose a due date, or leave this blank.
              </p>
              {errors.dueDate && (
                <p
                  className="mt-2 text-xs text-rose-300"
                  id="task-due-date-error"
                >
                  {errors.dueDate.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              className="mb-2 block text-sm font-medium text-white/85"
              htmlFor="task-description"
            >
              Description{" "}
              <span className="font-normal text-white/40">Optional</span>
            </label>
            <textarea
              id="task-description"
              placeholder="Describe what needs to be done."
              rows={3}
              className="w-full resize-none rounded-xl border border-white/12 bg-black/25 px-4 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-white/30 focus:border-violet-400/70 focus:ring-4 focus:ring-violet-500/10"
              {...register("description")}
            />
            {errors.description && (
              <p className="mt-2 text-xs text-rose-300">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-white/8 pt-5 sm:flex-row sm:justify-end">
            {onClose && (
              <button
                className="rounded-xl border border-white/12 px-5 py-3 text-sm font-medium text-white/70 transition hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/50"
                type="button"
                onClick={onClose}
              >
                Cancel
              </button>
            )}
            <button
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? (
                <>
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white"
                  />
                  Creating...
                </>
              ) : (
                <>
                  Create task
                  <Arrright />
                </>
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
