"use client";

import { MoreHorizontal, CalendarDays } from "lucide-react";
import type { Task, TeamMember, BoardLabel, Priority } from "@/lib/types";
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
}

export default function TaskCard({
  task,
  setDetailTask,
  labels,
  members,
  todayKey,
  isMoving = false,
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
      key={task.id}
      draggable
      onDragStart={() => {}}
      onDragEnd={() => {}}
      onClick={handleTaskClick}
        className={cn(
          "group cursor-pointer rounded-lg border border-[#e9e7e4] bg-white p-3 shadow-[0_1px_2px_rgba(55,53,47,0.04)] transition hover:-translate-y-0.5 hover:border-[#d3d1cb] hover:shadow-[0_8px_20px_rgba(55,53,47,0.08)]",
          isMoving && "task-card-dragging opacity-50 pointer-events-none"
        )}
    >
      <div className="mb-2 flex items-center">
        <span
          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold capitalize ${priorityStyles[task.priority]}`}
        >
          {task.priority}
        </span>
        <button className="ml-auto grid h-6 w-6 place-items-center rounded text-stone-300 opacity-0 hover:bg-stone-50 group-hover:opacity-100" aria-label="Task options">
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </div>
      <h3 className="text-[13px] font-semibold leading-5 text-[#37352f]">{task.title}</h3>
      {task.description && (
        <p className="mt-1.5 line-clamp-2 text-[11px] leading-4 text-stone-500">{task.description}</p>
      )}
      {taskLabels.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {taskLabels.map((label) => (
            <span
              key={label.id}
              className="rounded px-1.5 py-0.5 text-[9px] font-medium"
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
          <span className="h-[22px]" />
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
            <div title="Unassigned" className="grid h-6 w-6 place-items-center rounded-full bg-[#f1f0ef] text-[9px] font-bold text-[#787774]">
              –
            </div>
          )}
        </div>
      </div>
    </article>
  );
}