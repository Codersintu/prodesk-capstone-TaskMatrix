"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DndContext, type DragEndEvent } from "@dnd-kit/core";
import {
  getAllProject,
  getTasksByProject,
  updateTaskStatus,
  type TaskSummary,
} from "../../../../lib/http/client";
import TaskCard from "./TaskCard";
import CreatetaskModel from "./CreatetaskModel";
import TaskColumn from "./TaskColumn";
import { toast } from "react-toastify";

const taskColumns = [
  { name: "TODO", label: "To do" },
  { name: "IN_PROGRESS", label: "In progress" },
  { name: "IN_REVIEW", label: "In review" },
  { name: "DONE", label: "Done" },
] as const;

function isTaskStatus(status: unknown): status is TaskSummary["status"] {
  return taskColumns.some((column) => column.name === status);
}

const priorityLabels: Record<TaskSummary["priority"], "Low" | "Medium" | "High" | "Urgent"> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent",
};

export type StatusProps = {
  taskId: string;
  status: TaskSummary["status"];
}

function getTaskDate(date: string | null) {
  if (!date) return "No due date";
  return new Date(date).toLocaleDateString();
}

export default function KanbanBoard({
  workspaceId,
}: {
  workspaceId: string;
}) {
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [createTaskOpen, setCreateTaskOpen] = useState(false);

  const projectsQuery = useQuery({
    queryKey: ["projectdata", workspaceId],
    queryFn: () => getAllProject(workspaceId),
  });

  const projects = projectsQuery.data?.projects ?? [];
  const projectId = projects.some((project) => project.id === selectedProjectId)
    ? selectedProjectId
    : (projects[0]?.id ?? "");
  const selectedProject = projects.find((project) => project.id === projectId);

  const tasksQuery = useQuery({
    queryKey: ["tasks", projectId],
    queryFn: () => getTasksByProject(projectId),
    enabled: Boolean(projectId),
  });

  const queryClient = useQueryClient();

  const updateStatus = useMutation({
    mutationFn: ({ taskId, status }: StatusProps) =>
      updateTaskStatus(taskId, status),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["tasks", projectId] });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || !projectId) return;

    const taskId = String(active.id);
    const nextStatus = over.data.current?.status;
    const currentStatus = active.data.current?.status;

    if (!isTaskStatus(nextStatus)) return;
    if (currentStatus === nextStatus) return;

    updateStatus.mutate({ taskId, status: nextStatus });
  };

  return (
      <DndContext onDragEnd={handleDragEnd}>
        <section
          className="h-full overflow-y-auto p-4 text-white sm:p-5"
          aria-label="Project tasks"
        >
          <nav
            aria-label="Breadcrumb"
            className="mb-2 text-[10px] text-[#8a8a8a]"
          >
            Projects <span className="mx-1">/</span>{" "}
            <span className="text-[#b8b8b8]">Tasks</span>
          </nav>

          <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <label
                htmlFor="task-project"
                className="mb-2 block text-xl font-semibold text-[#a3a3a3]"
              >
                Project
              </label>
              {projectsQuery.isLoading ? (
                <p className="text-sm text-gray-400">Loading projects...</p>
              ) : projectsQuery.isError ? (
                <p role="alert" className="text-sm text-rose-300">
                  Could not load projects: {projectsQuery.error.message}
                </p>
              ) : projects.length === 0 ? (
                <p className="text-sm text-gray-400">
                  No projects are available in this workspace.
                </p>
              ) : (
                <select
                  id="task-project"
                  value={projectId}
                  onChange={(event) => setSelectedProjectId(event.target.value)}
                  className="min-w-56 rounded-md border border-[#333] bg-[#111] px-3 py-2 text-sm text-white"
                >
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {selectedProject && (
              <button
                type="button"
                onClick={() => setCreateTaskOpen(true)}
                className="rounded-md bg-[#7057ef] px-3 py-2 text-xs font-medium hover:bg-[#806af4]"
              >
                Add task
              </button>
            )}
          </header>

          {selectedProject && (
            <h1 className="mb-4 text-base font-semibold">
              {selectedProject.name}
            </h1>
          )}

          {tasksQuery.isLoading && projectId ? (
            <p className="text-sm text-gray-400">Loading tasks...</p>
          ) : tasksQuery.isError ? (
            <p role="alert" className="text-sm text-rose-300">
              Could not load tasks: {tasksQuery.error.message}
            </p>
          ) : selectedProject ? (
            <div className="grid min-w-2xl grid-cols-4 gap-3">
              {taskColumns.map((column) => {
                const tasks =
                  tasksQuery.data?.tasks.filter(
                    (task) => task.status === column.name,
                  ) ?? [];

                return (
                    <TaskColumn key={column.name} column={column} tasks={tasks}>
                    <div className="flex flex-col gap-2">
                      {tasks.map((task) => {
                        const assignee = task.assignees[0]?.user;
                        const assigneeName =
                          assignee?.name ?? assignee?.email ?? "";

                        return (
                          <TaskCard
                            key={task.id}
                            id={task.id}
                            title={task.title}
                            description={task.description ?? ""}
                            priority={priorityLabels[task.priority]}
                            status={task.status}
                            dueDate={getTaskDate(task.dueDate)}
                            assigneeInitials={
                              assigneeName
                                ? assigneeName.slice(0, 2).toUpperCase()
                                : undefined
                            }
                          />
                        );
                      })}
                      {tasks.length === 0 && (
                        <p className="py-2 text-center text-xs text-gray-500">
                          No tasks
                        </p>
                      )}
                    </div>
                    </TaskColumn>
                );
              })}
            </div>
          ) : null}
        </section>


      {createTaskOpen && selectedProject && (
        <CreatetaskModel
          projectId={selectedProject.id}
          projectMembers={
            selectedProject.members?.map(({ user }) => user) ?? []
          }
          onClose={() => setCreateTaskOpen(false)}
        />
      )}
      </DndContext>
  );
}
