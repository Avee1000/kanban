"use client";

import { useState } from "react";
import { X, Clock3, Check, Trash2, Share2, Copy } from "lucide-react";
import type {
  Task,
  TeamMember,
  BoardLabel,
  ColumnConfig,
  Comment,
  Activity,
} from "@/lib/types";
import { timeAgo } from "@/lib/utils";
import LoadingButton from "./LoadingButton";
import { SkeletonModal } from "./Skeleton";
import Spinner from "./Spinner";

interface TaskDetailModalProps {
  task: Task | null;
  setDetailTask: (task: Task | null) => void;
  members: TeamMember[];
  labels: BoardLabel[];
  columns: ColumnConfig[];
  onUpdateDetail: (
    field: "title" | "description" | "priority" | "due_date" | "status",
    value: string,
  ) => void;
  onSaveDetailText: (field: "title" | "description", value: string) => void;
  onToggleTaskRelation: (
    taskId: string,
    relation: "assignee" | "label",
    id: string,
  ) => void;
  onDeleteTask: (taskId: string) => void;
  // Creates (or returns) the share code for a task. Returns null on failure.
  onCreateShareCode: (taskId: string) => Promise<string | null>;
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
  onCreateShareCode,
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
  // Share section state. The code is keyed by task id so it automatically
  // "resets" when a different task is opened (derived during render below).
  const [share, setShare] = useState<{ taskId: string; code: string } | null>(
    null,
  );
  const [sharing, setSharing] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!task) return null;

  if (loading) {
    return <SkeletonModal />;
  }
  const isSubmitting = isSubmittingComment || submittingComment;
  const isDeletingTask = isDeleting || deletingTaskId === task.id;
  // The share code for the currently open task (null when not shared yet).
  const shareCode = share?.taskId === task.id ? share.code : null;

  const handleSubmitComment = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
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

  // Ask the parent for this task's share code and display it.
  const handleShareTask = async () => {
    if (sharing) return;
    setSharing(true);
    try {
      const code = await onCreateShareCode(task.id);
      if (code) setShare({ taskId: task.id, code });
    } finally {
      setSharing(false);
    }
  };

  // Copy the code to the clipboard and flash "Copied" feedback.
  const copyShareCode = async () => {
    if (!shareCode) return;
    try {
      await navigator.clipboard.writeText(shareCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard access can be blocked; the code stays visible to copy manually.
    }
  };

  return (
    <div className="fixed inset-0 z-50 modal-enter">
      <button
        className="absolute inset-0 bg-stone-900/20 backdrop-blur-[1px]"
        aria-label="Close task details"
        onClick={() => setDetailTask(null)}
        disabled={isSubmitting || isDeletingTask}
      />
      <aside className="absolute inset-y-0 right-0 w-full overflow-y-auto bg-white shadow-2xl sm:w-105">
        <div className="sticky top-0 z-10 flex h-16 items-center border-b border-[#e7e7e7] bg-white px-5">
          <span
            className={`mr-2 h-2 w-2 rounded-full ${columns.find((column) => column.id === task.status)?.dot}`}
          />
          <div className="relative flex-1">
            <select
              value={task.status}
              onChange={(event) => onUpdateDetail("status", event.target.value)}
              disabled={
                isSubmitting || isDeletingTask || updatingTaskId === task.id
              }
              className="border-0 bg-transparent text-xs font-semibold text-[#666666] outline-none disabled:opacity-50 disabled:cursor-not-allowed pr-8 appearance-none w-full"
            >
              {columns.map((column) => (
                <option key={column.id} value={column.id}>
                  {column.title}
                </option>
              ))}
            </select>
            {updatingTaskId === task.id && (
              <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
                <Spinner size="sm" className="pointer-events-none" />
              </div>
            )}
          </div>
          <button
            onClick={() => setDetailTask(null)}
            disabled={
              isSubmitting || isDeletingTask || updatingTaskId === task.id
            }
            className="ml-auto grid h-8 w-8 place-items-center rounded-lg text-[#999999] hover:bg-[#f0f0f0] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="px-5 py-5">
          <div className="relative">
            <input
              value={task.title}
              onChange={(event) => {
                const nextTask = task
                  ? { ...task, title: event.target.value }
                  : null;
                setDetailTask(nextTask);
              }}
              onBlur={(event) => onSaveDetailText("title", event.target.value)}
              disabled={
                isSubmitting || isDeletingTask || updatingTaskId === task.id
              }
              className="w-full min-w-0 border-0 pr-8 text-xl font-semibold tracking-tight outline-none disabled:opacity-50 disabled:cursor-not-allowed"
            />
            {updatingTaskId === task.id && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <Spinner size="sm" className="pointer-events-none" />
              </div>
            )}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <label className="text-xs font-medium text-[#666666]">
              Priority
              <div className="relative">
                <select
                  value={task.priority}
                  onChange={(event) =>
                    onUpdateDetail("priority", event.target.value)
                  }
                  disabled={
                    isSubmitting || isDeletingTask || updatingTaskId === task.id
                  }
                  className="mt-1.5 h-9 w-full rounded-lg border border-[#e7e7e7] px-2 text-sm text-[#333333] disabled:opacity-50 disabled:cursor-not-allowed pr-8 appearance-none"
                >
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                </select>
                {updatingTaskId === task.id && (
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
                    <Spinner size="sm" className="pointer-events-none" />
                  </div>
                )}
              </div>
            </label>
            <label className="text-xs font-medium text-[#666666]">
              Due date
              <div className="relative">
                <input
                  type="date"
                  value={task.due_date ?? ""}
                  onChange={(event) =>
                    onUpdateDetail("due_date", event.target.value)
                  }
                  disabled={
                    isSubmitting || isDeletingTask || updatingTaskId === task.id
                  }
                  className="mt-1.5 h-9 w-full rounded-lg border border-[#e7e7e7] px-2 text-sm text-[#333333] disabled:opacity-50 disabled:cursor-not-allowed pr-8"
                />
                {updatingTaskId === task.id && (
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
                    <Spinner size="sm" className="pointer-events-none" />
                  </div>
                )}
              </div>
            </label>
          </div>
          <label className="mt-5 block text-xs font-medium text-[#666666]">
            Description
            <div className="relative">
              <textarea
                value={task.description ?? ""}
                onChange={(event) => {
                  const nextTask = task
                    ? { ...task, description: event.target.value }
                    : null;
                  setDetailTask(nextTask);
                }}
                onBlur={(event) =>
                  onSaveDetailText("description", event.target.value)
                }
                rows={5}
                placeholder="Add a description..."
                disabled={
                  isSubmitting || isDeletingTask || updatingTaskId === task.id
                }
                className="mt-1.5 w-full resize-none rounded-lg border border-[#e7e7e7] px-3 py-2.5 text-sm leading-6 outline-none focus:border-[#000000] disabled:opacity-50 disabled:cursor-not-allowed"
              />
              {updatingTaskId === task.id && (
                <div className="absolute right-3 top-3 pointer-events-none">
                  <Spinner size="sm" className="pointer-events-none" />
                </div>
              )}
            </div>
          </label>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <fieldset
              className="min-w-0"
              disabled={isSubmitting || isDeletingTask}
            >
              <legend className="text-xs font-medium text-[#666666]">
                Assignees
              </legend>
              <div className="mt-1.5 max-h-28 space-y-1.5 overflow-y-auto rounded-lg border border-[#e7e7e7] p-2">
                {members.length ? (
                  members.map((member) => {
                    const relationKey = `${task.id}-assignee-${member.id}`;
                    const isToggling = togglingRelationId === relationKey;
                    return (
                      <label
                        key={member.id}
                        className="flex min-w-0 items-center gap-2 text-xs text-[#666666]"
                      >
                        <input
                          type="checkbox"
                          checked={task.assigneeIds.includes(member.id)}
                          onChange={() =>
                            onToggleTaskRelation(task.id, "assignee", member.id)
                          }
                          disabled={
                            isSubmitting || isDeletingTask || isToggling
                          }
                        />
                        {isToggling && (
                          <Spinner size="xs" className="shrink-0" />
                        )}
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: member.color }}
                        />
                        <span className="min-w-0 truncate">{member.name}</span>
                      </label>
                    );
                  })
                ) : (
                  <button
                    type="button"
                    onClick={() => {}}
                    className="text-[11px] text-[#999999] hover:text-[#666666]"
                  >
                    Add a team member
                  </button>
                )}
              </div>
            </fieldset>
            <fieldset
              className="min-w-0"
              disabled={isSubmitting || isDeletingTask}
            >
              <legend className="text-xs font-medium text-[#666666]">
                Labels
              </legend>
              <div className="mt-1.5 max-h-28 space-y-1.5 overflow-y-auto rounded-lg border border-[#e7e7e7] p-2">
                {labels.length ? (
                  labels.map((label) => {
                    const relationKey = `${task.id}-label-${label.id}`;
                    const isToggling = togglingRelationId === relationKey;
                    return (
                      <label
                        key={label.id}
                        className="flex min-w-0 items-center gap-2 text-xs text-[#666666]"
                      >
                        <input
                          type="checkbox"
                          checked={task.labelIds.includes(label.id)}
                          onChange={() =>
                            onToggleTaskRelation(task.id, "label", label.id)
                          }
                          disabled={
                            isSubmitting || isDeletingTask || isToggling
                          }
                        />
                        {isToggling && (
                          <Spinner size="xs" className="shrink-0" />
                        )}
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: label.color }}
                        />
                        <span className="min-w-0 truncate">{label.name}</span>
                      </label>
                    );
                  })
                ) : (
                  <button
                    type="button"
                    onClick={() => {}}
                    className="text-[11px] text-[#999999] hover:text-[#666666]"
                  >
                    Create a label
                  </button>
                )}
              </div>
            </fieldset>
          </div>
          <div className="mt-6">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#999999]">
              Share
            </h3>
            {shareCode ? (
              <div className="flex items-center gap-2">
                <code className="min-w-0 flex-1 rounded-lg border border-[#e7e7e7] bg-[#f5f5f5] px-3 py-3 text-center font-mono text-base font-semibold tracking-[0.3em] text-[#333333]">
                  {shareCode}
                </code>
                <button
                  type="button"
                  onClick={copyShareCode}
                  className="flex h-12 w-30 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#e7e7e7] px-3 text-xs font-medium text-[#333333] hover:bg-[#f0f0f0]"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            ) : (
              <LoadingButton
                onClick={handleShareTask}
                loading={sharing}
                loadingText="Creating code..."
                className="flex h-9 items-center rounded-lg border border-[#e7e7e7] px-3 text-xs font-medium text-[#333333] hover:bg-[#f0f0f0]"
              >
                <div className="flex gap-2 items-center">
                  <Share2 className="h-4 w-4 inline-flex" />{" "}
                  <span>Share task</span>
                </div>
              </LoadingButton>
            )}
            <p className="mt-2 text-[11px] text-[#999999]">
              Anyone who redeems this code gets this task on their board.
            </p>
          </div>

          <div className="mt-6">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#999999]">
              Activity
            </h3>
            {taskActivity.length === 0 ? (
              <p className="text-xs text-[#999999]">No recorded changes yet.</p>
            ) : (
              <div className="space-y-2">
                {taskActivity.map((item) => (
                  <div key={item.id} className="flex gap-2 text-xs">
                    <Clock3 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#999999]" />
                    <p className="min-w-0 break-words text-[#666666]">
                      {item.details ?? item.action}
                      <span className="ml-1.5 text-[10px] text-[#999999]">
                        · {timeAgo(item.created_at, nowMs)}
                      </span>
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#999999]">
              Comments
            </h3>
            <div className="space-y-3">
              {taskComments.map((comment) => (
                <div key={comment.id} className="flex gap-2.5">
                  <div className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#f0f0f0] text-[9px] font-bold text-[#666666]">
                    G
                  </div>
                  <div className="min-w-0 flex-1 rounded-lg bg-[#f5f5f5] px-3 py-2">
                    <p className="break-words text-xs leading-5 text-[#333333]">
                      {comment.body}
                    </p>
                    <p className="mt-1 text-[10px] text-[#999999]">
                      {new Date(comment.created_at).toLocaleString([], {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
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
                disabled={isSubmitting}
                className="h-10 min-w-0 flex-1 rounded-lg border border-[#e7e7e7] px-3 text-sm outline-none focus:border-[#000000] disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <LoadingButton
                type="submit"
                loading={isSubmitting}
                loadingText="Posting..."
                className="h-10 w-10 grid place-items-center rounded-lg bg-[#000000] text-white hover:bg-[#1a1a1a] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Check className="h-4 w-4" />
              </LoadingButton>
            </form>
          </div>

          <LoadingButton
            onClick={handleDeleteTask}
            loading={isDeletingTask}
            loadingText="Deleting..."
            className="mt-8 flex h-9 items-center rounded-lg px-2 text-xs font-medium text-rose-500 gap-2 bg-rose-50 hover:bg-rose-100"
          >
            <div className=" flex justify-center items-center">
              <Trash2 className="mr-1 h-4 w-4 inline-flex" />
              <span>Delete task</span>
            </div>
          </LoadingButton>
        </div>
      </aside>
    </div>
  );
}
