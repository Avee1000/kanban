"use client";

import { MoreHorizontal, CalendarDays } from "lucide-react";
import type { Task, TeamMember, BoardLabel } from "@/lib/types";
import { priorityStyles } from "@/lib/constants";
import { formatDueDate, dueTone as dueToneUtil } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface TaskCardProps {
  task: Task;
  setDetailTask: (task: Task | null) => void;
  labels: BoardLabel[];
  members: TeamMember[];
  todayKey: string;
  isMoving?: boolean;
  isDragging?: boolean;
  setDraggedId: (id: string | null) => void;
}

export default function TaskCard({
  task,
  setDetailTask,
  labels,
  members,
  todayKey,
  isMoving = false,
  isDragging = false,
  setDraggedId,
}: TaskCardProps) {
  const handleTaskClick = () => setDetailTask(task);

  const taskLabels = task.labelIds
    .map((id) => labels.find((label) => label.id === id))
    .filter((label): label is BoardLabel => Boolean(label));

  const taskAssignees = task.assigneeIds
    .map((id) => members.find((member) => member.id === id))
    .filter((member): member is TeamMember => Boolean(member));

  return (
    <article
      draggable={!isMoving}
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", task.id);
        setDraggedId(task.id);
      }}
      onDragEnd={() => setDraggedId(null)}
      onClick={handleTaskClick}
      aria-grabbed={isDragging}
      className={cn(
        "group min-w-0 cursor-grab rounded-lg border border-[#e7e7e7] bg-white p-3 shadow-[0_1px_2px_rgba(51,51,51,0.04)] transition hover:-translate-y-0.5 hover:border-[#cacaca] hover:shadow-[0_8px_20px_rgba(51,51,51,0.08)] active:cursor-grabbing",
        isDragging && "task-card-dragging",
        isMoving && "opacity-50 pointer-events-none"
      )}
    >
      <div className="mb-2 flex items-center">
        <span
          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold capitalize ${priorityStyles[task.priority]}`}
        >
          {task.priority}
        </span>
        <button className="ml-auto grid h-6 w-6 place-items-center rounded text-[#cacaca] opacity-0 hover:bg-[#f0f0f0] group-hover:opacity-100" aria-label="Task options">
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </div>
      <h3 className="wrap-break-word text-[13px] font-semibold leading-5 text-[#333333]">{task.title}</h3>
      {task.description && (
        <p className="mt-1.5 break-words text-[11px] leading-4 text-[#666666] line-clamp-2">{task.description}</p>
      )}
      {taskLabels.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {taskLabels.map((label) => (
            <span
              key={label.id}
              className="max-w-full break-words rounded px-1.5 py-0.5 text-[9px] font-medium"
              style={{ backgroundColor: `${label.color}22`, color: label.color }}
            >
              {label.name}
            </span>
          ))}
        </div>
      )}
      <div className="mt-3 flex items-center">
        {task.due_date ? (
          <span
            className={`flex items-center rounded px-1.5 py-1 text-[10px] font-medium ${dueToneUtil(task.due_date, todayKey)}`}
          >
            <CalendarDays className="mr-1 h-3 w-3" />
            {task.due_date < todayKey && task.status !== "done" ? "Overdue · " : ""}
            {formatDueDate(task.due_date)}
          </span>
        ) : (
          <span className="h-5.5" />
        )}
        <div className="ml-auto flex -space-x-1.5">
          {taskAssignees.slice(0, 3).map((member) => (
            <div
              key={member.id}
              title={member.name}
              className="grid h-6 w-6 place-items-center rounded-full border-2 border-white text-[8px] font-bold text-white"
              style={{ backgroundColor: member.color }}
            >
              {member.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}
            </div>
          ))}
          {task.assigneeIds.length === 0 && (
            <div title="Unassigned" className="grid h-6 w-6 place-items-center rounded-full bg-[#f0f0f0] text-[9px] font-bold text-[#666666]">
              –
            </div>
          )}
        </div>
      </div>
    </article>
  );
}