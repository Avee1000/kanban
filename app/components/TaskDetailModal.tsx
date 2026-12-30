"use client";

import { useState } from "react";
import { X, Clock3, Check, Trash2 } from "lucide-react";
import type { Task, TeamMember, BoardLabel, ColumnConfig, Comment, Activity } from "@/lib/types";
import { formatDueDate, timeAgo } from "@/lib/utils";
import { priorityStyles } from "@/lib/constants";
import LoadingButton from "./LoadingButton";
import { SkeletonModal } from "./Skeleton";

interface TaskDetailModalProps {
  task: Task | null;
  setDetailTask: (task: Task | null) => void;
  members: TeamMember[];
  labels: BoardLabel[];
  columns: ColumnConfig[];
  onUpdateDetail: (field: "title" | "description" | "priority" | "due_date" | "status", value: string) => void;
  onSaveDetailText: (field: "title" | "description", value: string) => void;
  onToggleTaskRelation: (taskId: string, relation: "assignee" | "label", id: string) => void;
  onDeleteTask: (taskId: string) => void;
  taskActivity: Activity[];
  taskComments: Comment[];
  newComment: string;
  setNewComment: (value: string) => void;
  onSubmitComment: (event: React.FormEvent<HTMLFormElement>) => void;
  nowMs: number;
  loading?: boolean;
  updatingTaskId: string | null;
  submittingComment: boolean;
  deletingTaskId: string | null;
  togglingRelationId: string | null;
}

export default function TaskDetailModal({
  task,
  setDetailTask,
  members,
  labels,
  columns,
  onUpdateDetail,
  onSaveDetailText,
  onToggleTaskRelation,
  onDeleteTask,
  taskActivity,
  taskComments,
  newComment,
  setNewComment,
  onSubmitComment,
  nowMs,
  loading = false,
  updatingTaskId,
  submittingComment,
  deletingTaskId,
  togglingRelationId,
}: TaskDetailModalProps) {
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const taskLabels = task?.labelIds
    .map((id) => labels.find((label) => label.id === id))
    .filter((label): label is BoardLabel => Boolean(label)) ?? [];

  if (!task) return null;

  if (loading) {
    return <SkeletonModal />;
  }

  const handleSubmitComment = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newComment.trim()) return;
    setIsSubmittingComment(true);
    try {
      await onSubmitComment(event);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleDeleteTask = async () => {
    setIsDeleting(true);
    try {
      await onDeleteTask(task.id);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 modal-enter">
      <button className="absolute inset-0 bg-stone-900/20 backdrop-blur-[1px]" aria-label="Close task details" onClick={() => setDetailTask(null)} disabled={isSubmittingComment || isDeleting} />
      <aside className="absolute inset-y-0 right-0 w-full overflow-y-auto bg-white shadow-2xl sm:w-[420px]">
        <div className="sticky top-0 z-10 flex h-[64px] items-center border-b border-stone-100 bg-white px-5">
          <span className={`mr-2 h-2 w-2 rounded-full ${columns.find((column) => column.id === task.status)?.dot}`} />
          <div className="relative flex-1">
            <select
              value={task.status}
              onChange={(event) => onUpdateDetail("status" as never, event.target.value as never)}
              disabled={isSubmittingComment || isDeleting || updatingTaskId === task.id}
              className="border-0 bg-transparent text-xs font-semibold text-stone-600 outline-none disabled:opacity-50 disabled:cursor-not-allowed pr-8 appearance-none w-full"
            >
              {columns.map((column) => (
                <option key={column.id} value={column.id}>
                  {column.title}
                </option>
              ))}
            </select>
            {updatingTaskId === task.id && (
              <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
                <span className="h-4 w-4 animate-spin border-2 border-stone-300 border-t-[#37352f] rounded-full" />
              </div>
            )}
          </div>
          <button
            onClick={() => setDetailTask(null)}
            disabled={isSubmittingComment || isDeleting || updatingTaskId === task.id}
            className="ml-auto grid h-8 w-8 place-items-center rounded-lg text-stone-400 hover:bg-stone-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="px-5 py-5">
          <div className="relative">
            <input
              value={task.title}
              onChange={(event) => {
                const nextTask = task ? { ...task, title: event.target.value } : null;
                setDetailTask(nextTask);
              }}
              onBlur={(event) => onSaveDetailText("title", event.target.value)}
              disabled={isSubmittingComment || isDeleting || updatingTaskId === task.id}
              className="w-full border-0 text-xl font-semibold tracking-tight outline-none disabled:opacity-50 disabled:cursor-not-allowed pr-8"
            />
            {updatingTaskId === task.id && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <span className="h-4 w-4 animate-spin border-2 border-stone-300 border-t-[#37352f] rounded-full" />
              </div>
            )}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <label className="text-xs font-medium text-stone-500">
              Priority
              <div className="relative">
                <select
                  value={task.priority}
                  onChange={(event) => onUpdateDetail("priority", event.target.value)}
                  disabled={isSubmittingComment || isDeleting || updatingTaskId === task.id}
                  className="mt-1.5 h-9 w-full rounded-lg border border-stone-200 px-2 text-sm text-stone-700 disabled:opacity-50 disabled:cursor-not-allowed pr-8 appearance-none"
                >
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                </select>
                {updatingTaskId === task.id && (
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
                    <span className="h-4 w-4 animate-spin border-2 border-stone-300 border-t-[#37352f] rounded-full" />
                  </div>
                )}
              </div>
            </label>
            <label className="text-xs font-medium text-stone-500">
              Due date
              <div className="relative">
                <input
                  type="date"
                  value={task.due_date ?? ""}
                  onChange={(event) => onUpdateDetail("due_date", event.target.value)}
                  disabled={isSubmittingComment || isDeleting || updatingTaskId === task.id}
                  className="mt-1.5 h-9 w-full rounded-lg border border-stone-200 px-2 text-sm text-stone-700 disabled:opacity-50 disabled:cursor-not-allowed pr-8"
                />
                {updatingTaskId === task.id && (
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
                    <span className="h-4 w-4 animate-spin border-2 border-stone-300 border-t-[#37352f] rounded-full" />
                  </div>
                )}
              </div>
            </label>
          </div>
          <label className="mt-5 block text-xs font-medium text-stone-500">
            Description
            <div className="relative">
              <textarea
                value={task.description ?? ""}
                onChange={(event) => {
                  const nextTask = task ? { ...task, description: event.target.value } : null;
                  setDetailTask(nextTask);
                }}
                onBlur={(event) => onSaveDetailText("description", event.target.value)}
                rows={5}
                placeholder="Add a description..."
                disabled={isSubmittingComment || isDeleting || updatingTaskId === task.id}
                className="mt-1.5 w-full resize-none rounded-lg border border-stone-200 px-3 py-2.5 text-sm leading-6 outline-none focus:border-[#9b9a97] disabled:opacity-50 disabled:cursor-not-allowed"
              />
              {updatingTaskId === task.id && (
                <div className="absolute right-3 top-3 pointer-events-none">
                  <span className="h-4 w-4 animate-spin border-2 border-stone-300 border-t-[#37352f] rounded-full" />
                </div>
              )}
            </div>
          </label>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <fieldset className="min-w-0" disabled={isSubmittingComment || isDeleting}>
              <legend className="text-xs font-medium text-stone-500">Assignees</legend>
              <div className="mt-1.5 max-h-28 space-y-1.5 overflow-y-auto rounded-lg border border-stone-200 p-2">
                {members.length ? (
                    members.map((member) => {
                      const relationKey = `${task.id}-assignee-${member.id}`;
                      const isToggling = togglingRelationId === relationKey;
                      return (
                        <label key={member.id} className="flex items-center gap-2 text-xs text-stone-600">
                          <input
                            type="checkbox"
                            checked={task.assigneeIds.includes(member.id)}
                            onChange={() => onToggleTaskRelation(task.id, "assignee", member.id)}
                            disabled={isSubmittingComment || isDeleting || isToggling}
                          />
                          {isToggling && <span className="h-3 w-3 animate-spin border-2 border-stone-300 border-t-[#37352f] rounded-full" />}
                          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: member.color }} />
                          {member.name}
                        </label>
                      );
                    })
                ) : (
                  <button type="button" onClick={() => {}} className="text-[11px] text-stone-400 hover:text-stone-700">
                    Add a team member
                  </button>
                )}
              </div>
            </fieldset>
            <fieldset className="min-w-0" disabled={isSubmittingComment || isDeleting}>
              <legend className="text-xs font-medium text-stone-500">Labels</legend>
              <div className="mt-1.5 max-h-28 space-y-1.5 overflow-y-auto rounded-lg border border-stone-200 p-2">
                {labels.length ? (
                    labels.map((label) => {
                      const relationKey = `${task.id}-label-${label.id}`;
                      const isToggling = togglingRelationId === relationKey;
                      return (
                        <label key={label.id} className="flex items-center gap-2 text-xs text-stone-600">
                          <input
                            type="checkbox"
                            checked={task.labelIds.includes(label.id)}
                            onChange={() => onToggleTaskRelation(task.id, "label", label.id)}
                            disabled={isSubmittingComment || isDeleting || isToggling}
                          />
                          {isToggling && <span className="h-3 w-3 animate-spin border-2 border-stone-300 border-t-[#37352f] rounded-full" />}
                          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: label.color }} />
                          {label.name}
                        </label>
                      );
                    })
                ) : (
                  <button type="button" onClick={() => {}} className="text-[11px] text-stone-400 hover:text-stone-700">
                    Create a label
                  </button>
                )}
              </div>
            </fieldset>
          </div>
          <div className="mt-6">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-stone-400">Activity</h3>
            {taskActivity.length === 0 ? (
              <p className="text-xs text-stone-400">No recorded changes yet.</p>
            ) : (
              <div className="space-y-2">
                {taskActivity.map((item) => (
                  <div key={item.id} className="flex gap-2 text-xs">
                    <Clock3 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stone-400" />
                    <p className="text-stone-600">
                      {item.details ?? item.action}
                      <span className="ml-1.5 text-[10px] text-stone-400">· {timeAgo(item.created_at, nowMs)}</span>
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-stone-400">Comments</h3>
            <div className="space-y-3">
              {taskComments.map((comment) => (
                <div key={comment.id} className="flex gap-2.5">
                  <div className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#f1f0ef] text-[9px] font-bold text-[#787774]">G</div>
                  <div className="flex-1 rounded-lg bg-stone-50 px-3 py-2">
                    <p className="text-xs leading-5 text-stone-700">{comment.body}</p>
                    <p className="mt-1 text-[10px] text-stone-400">
                      {new Date(comment.created_at).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={handleSubmitComment} className="mt-3 flex gap-2">
              <input
                value={newComment}
                onChange={(event) => setNewComment(event.target.value)}
                placeholder="Write a comment..."
                disabled={isSubmittingComment}
                className="h-10 flex-1 rounded-lg border border-stone-200 px-3 text-sm outline-none focus:border-[#9b9a97] disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <LoadingButton
                type="submit"
                loading={isSubmittingComment}
                loadingText="Posting..."
                className="h-10 w-10 grid place-items-center rounded-lg bg-[#37352f] text-white hover:bg-[#2f2e29] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Check className="h-4 w-4" />
              </LoadingButton>
            </form>
          </div>

          <LoadingButton
            onClick={handleDeleteTask}
            loading={isDeleting}
            loadingText="Deleting..."
            className="mt-8 flex h-9 items-center rounded-lg px-2 text-xs font-medium text-rose-500 hover:bg-rose-50"
          >
            <Trash2 className="mr-2 h-4 w-4" /> Delete task
          </LoadingButton>
        </div>
      </aside>
    </div>
  );
}