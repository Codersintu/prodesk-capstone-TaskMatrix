import { useDroppable } from "@dnd-kit/core";
import type { TaskSummary } from "../../../../lib/http/client";

type TaskColumnProps = {
  column: {
    name: TaskSummary["status"];
    label: string;
  };
  tasks: TaskSummary[];
  children: React.ReactNode;
};

export default function TaskColumn({ column, tasks, children }: TaskColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.name,
    data: { status: column.name },
  });

  return (
    <section
      ref={setNodeRef}
      aria-label={column.label}
      className={`${isOver ? "bg-violet-950" : ""} min-w-0 rounded-md border border-[#222] bg-[#090909] p-2.5`}
    >
      <header className="mb-2 flex items-center justify-between">
        <h2 className="text-[10px] font-semibold tracking-wide">
          {column.label}
        </h2>
        <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#242424] px-1 text-[8px] text-[#c4c4c4]">
          {tasks.length}
        </span>
      </header>

      {children}
    </section>
  );
}
