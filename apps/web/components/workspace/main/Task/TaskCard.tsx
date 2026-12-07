import { useDraggable } from "@dnd-kit/core";
import { Grip } from "lucide-react";
import type { TaskSummary } from "../../../../lib/http/client";

type TaskPriority = "Low" | "Medium" | "High" | "Urgent";

type TaskCardProps = {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskSummary["status"];
  dueDate: string;
  assigneeInitials?: string;
  commentCount?: number;
};

const priorityStyles: Record<TaskPriority, string> = {
  Low: "bg-sky-950/70 text-sky-400",
  Medium: "bg-amber-950/70 text-amber-400",
  High: "bg-red-950/70 text-red-400",
  Urgent: "bg-red-950 text-red-300",
};

const statusLabels: Record<TaskSummary["status"], string> = {
  TODO: "Todo",
  IN_PROGRESS: "In Progress",
  IN_REVIEW: "In Review",
  DONE: "Done",
};

export default function TaskCard({
  id,
  title,
  description,
  priority,
  status,
  dueDate,
  assigneeInitials,
  commentCount = 0,
}: TaskCardProps) {
  const { attributes, listeners, setNodeRef, isDragging, transform } =
    useDraggable({
      id,
      data: { status },
    });

    const style = {
        transform: transform
            ? `translate(${transform.x}px,${transform.y}px)`
            : undefined
    };

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={`rounded-md border border-[#222] bg-[#0b0b0b] p-3 ${
        isDragging ? "opacity-70 shadow-xl border-4 border-blue-900" : "opacity-100"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-xs font-semibold text-white">{title}</h3>
        <div
          {...listeners}
          {...attributes}
          className="cursor-grab touch-none text-gray-400 active:cursor-grabbing"
        >
          <Grip />
        </div>

        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] ${priorityStyles[priority]}`}
        >
          {priority}
        </span>
      </div>
      <p className="mt-1 text-[10px] leading-relaxed text-[#a3a3a3]">
        {description}
      </p>
      <div className="mt-3 flex items-center justify-between text-[9px] text-[#a3a3a3]">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1">
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              className="h-3 w-3"
            >
              <rect
                x="2.5"
                y="3.5"
                width="11"
                height="10"
                rx="1"
                stroke="currentColor"
              />
              <path
                d="M5 2.5v2M11 2.5v2M2.5 6.5h11"
                stroke="currentColor"
                strokeLinecap="round"
              />
            </svg>
            {dueDate}
          </span>
          {commentCount > 0 && (
            <span className="flex items-center gap-1">
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                className="h-3 w-3"
              >
                <path
                  d="M3 3.5h10v7H8l-3.5 2v-2H3v-7Z"
                  stroke="currentColor"
                  strokeLinejoin="round"
                />
              </svg>
              {commentCount}
            </span>
          )}
        </div>
        {assigneeInitials ? (
          <span
            className="flex h-5 w-5 items-center justify-center rounded-full bg-cyan-950 text-[8px] font-medium text-cyan-300"
            aria-label={`Assigned to ${assigneeInitials}`}
          >
            {assigneeInitials}
          </span>
        ) : (
          <span className="text-[#777]">Unassigned</span>
        )}
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-[#222] pt-2 text-[9px] text-[#a3a3a3]">
        <span>{statusLabels[status]}</span>
      </div>
    </article>
  );
}
