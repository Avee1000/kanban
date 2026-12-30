"use client";

import { Plus, MoreHorizontal } from "lucide-react";
import type { ColumnConfig, Task, BoardLabel, TeamMember, Status } from "@/lib/types";
import TaskCard from "./TaskCard";
import { SkeletonCard } from "./Skeleton";
import { priorityStyles } from "@/lib/constants";
import { formatDueDate, dueTone as dueToneUtil } from "@/lib/utils";

interface ColumnProps {
  column: ColumnConfig;
  tasks: Task[];
  draggedId: string | null;
  setDraggedId: (id: string | null) => void;
  moveTask: (taskId: string, status: Status) => void;
  setDetailTask: (task: Task | null) => void;
  setCreateOpen: (open: boolean) => void;
  todayKey: string;
  nowMs: number;
  labels: BoardLabel[];
  members: TeamMember[];
  loading?: boolean;
  movingTaskId: string | null;
}

export default function Column({
  column,
  tasks,
  draggedId,
  setDraggedId,
  moveTask,
  setDetailTask,
  setCreateOpen,
  todayKey,
  nowMs,
  labels,
  members,
  loading = false,
  movingTaskId,
}: ColumnProps) {
  const columnTasks = tasks.filter((task) => task.status === column.id);

  return (
    <section
      className={`min-h-[420px] rounded-xl border border-[#e9e7e4] bg-[#f7f6f3] p-2.5 transition-colors ${
        draggedId ? "column-drag-over" : ""
      }`}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        if (draggedId) moveTask(draggedId, column.id);
        setDraggedId(null);
      }}
    >
      <div className="mb-2.5 flex h-9 items-center px-1">
        <span className={`mr-2 h-2 w-2 rounded-full ${column.dot}`} />
        <h2 className="text-sm font-semibold">{column.title}</h2>
        <span className="ml-2 rounded-md bg-white px-1.5 py-0.5 text-[11px] font-medium text-stone-400">
          {columnTasks.length}
        </span>
        <button
          onClick={() => setCreateOpen(true)}
          disabled={loading}
          className="ml-auto grid h-7 w-7 place-items-center rounded-md text-stone-400 hover:bg-white hover:text-stone-700 disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label={`Add to ${column.title}`}
        >
          <Plus className="h-4 w-4" />
        </button>
        <button className="ml-1 grid h-7 w-7 place-items-center rounded-md text-stone-400 hover:bg-white" aria-label={`${column.title} options`}>
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </div>
      <div className="space-y-2">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))
        ) : (
          <>
            {columnTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                setDetailTask={setDetailTask}
                labels={labels}
                members={members}
                todayKey={todayKey}
                isMoving={movingTaskId === task.id}
              />
            ))}
            {columnTasks.length === 0 && (
              <button
                onClick={() => setCreateOpen(true)}
                disabled={loading}
                className="flex h-24 w-full flex-col items-center justify-center rounded-lg border border-dashed border-stone-300 text-xs text-stone-400 hover:border-stone-400 hover:bg-white/60 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus className="mb-1 h-4 w-4" /> Add task
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
}