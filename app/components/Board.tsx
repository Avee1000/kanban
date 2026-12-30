"use client";

import type { ColumnConfig, Task, BoardLabel, TeamMember, Status } from "@/lib/types";
import Column from "./Column";
import { SkeletonColumn } from "./Skeleton";

interface BoardProps {
  columns: ColumnConfig[];
  filteredTasks: Task[];
  draggedId: string | null;
  setDraggedId: (id: string | null) => void;
  moveTask: (taskId: string, status: Status) => void;
  setDetailTask: (task: Task | null) => void;
  setCreateOpen: (open: boolean) => void;
  todayKey: string;
  nowMs: number;
  labels: BoardLabel[];
  members: TeamMember[];
  loading: boolean;
  movingTaskId: string | null;
}

export default function Board({
  columns,
  filteredTasks,
  draggedId,
  setDraggedId,
  moveTask,
  setDetailTask,
  setCreateOpen,
  todayKey,
  nowMs,
  labels,
  members,
  loading,
  movingTaskId,
}: BoardProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {columns.map((column) => (
          <SkeletonColumn key={column.id} taskCount={3} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {columns.map((column) => (
        <Column
          key={column.id}
          column={column}
          tasks={filteredTasks}
          draggedId={draggedId}
          setDraggedId={setDraggedId}
          moveTask={moveTask}
          setDetailTask={setDetailTask}
          setCreateOpen={setCreateOpen}
          todayKey={todayKey}
          nowMs={nowMs}
          labels={labels}
          members={members}
          loading={loading}
          movingTaskId={movingTaskId}
        />
      ))}
    </div>
  );
}