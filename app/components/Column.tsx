"use client";

import { useState } from "react";
import { Plus, MoreHorizontal } from "lucide-react";
import type { ColumnConfig, Task, BoardLabel, TeamMember, Status } from "@/lib/types";
import TaskCard from "./TaskCard";
import { SkeletonCard } from "./Skeleton";

interface ColumnProps {
  column: ColumnConfig;
  tasks: Task[];
  draggedId: string | null;
  setDraggedId: (id: string | null) => void;
  moveTask: (taskId: string, status: Status) => void;
  setDetailTask: (task: Task | null) => void;
  setCreateOpen: (open: boolean) => void;
  todayKey: string;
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
  labels,
  members,
  loading = false,
  movingTaskId,
}: ColumnProps) {
  const columnTasks = tasks.filter((task) => task.status === column.id);
  const [isDragOver, setIsDragOver] = useState(false);

  return (
    <section
      className={`min-h-[420px] min-w-0 rounded-xl border border-[#e7e7e7] bg-[#f5f5f5] p-2.5 transition-colors ${
        draggedId && isDragOver ? "column-drag-over" : ""
      }`}
      onDragOver={(event) => {
        if (!draggedId) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        setIsDragOver(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsDragOver(false);
        }
      }}
      onDrop={(event) => {
        event.preventDefault();
        const taskId = event.dataTransfer.getData("text/plain") || draggedId;
        if (taskId) moveTask(taskId, column.id);
        setIsDragOver(false);
        setDraggedId(null);
      }}
    >
      <div className="mb-2.5 flex h-9 items-center px-1">
        <span className={`mr-2 h-2 w-2 shrink-0 rounded-full ${column.dot}`} />
        <h2 className="min-w-0 truncate text-sm font-semibold">{column.title}</h2>
        <span className="ml-2 rounded-md bg-white px-1.5 py-0.5 text-[11px] font-medium text-[#999999]">
          {columnTasks.length}
        </span>
        <button
          onClick={() => setCreateOpen(true)}
          disabled={loading}
          className="ml-auto grid h-7 w-7 shrink-0 place-items-center rounded-md text-[#999999] hover:bg-white hover:text-[#333333] disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label={`Add to ${column.title}`}
        >
          <Plus className="h-4 w-4" />
        </button>
        <button className="ml-1 grid h-7 w-7 shrink-0 place-items-center rounded-md text-[#999999] hover:bg-white" aria-label={`${column.title} options`}>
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
                isDragging={draggedId === task.id}
                setDraggedId={setDraggedId}
              />
            ))}
            {columnTasks.length === 0 && (
              <button
                onClick={() => setCreateOpen(true)}
                disabled={loading}
                className="flex h-24 w-full items-center justify-center gap-1 rounded-lg border border-dashed border-[#cacaca] text-xs text-[#999999] hover:border-[#cacaca] hover:bg-white/70 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus className="h-4 w-4 shrink-0" /> Add task
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
}