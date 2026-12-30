"use client";

import { useState } from "react";
import { X } from "lucide-react";
import type { TeamMember, BoardLabel } from "@/lib/types";
import LoadingButton from "./LoadingButton";

interface CreateTaskModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  members: TeamMember[];
  labels: BoardLabel[];
  createAssignees: string[];
  setCreateAssignees: (ids: string[]) => void;
  createLabels: string[];
  setCreateLabels: (ids: string[]) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}

export default function CreateTaskModal({
  open,
  setOpen,
  members,
  labels,
  createAssignees,
  setCreateAssignees,
  createLabels,
  setCreateLabels,
  onSubmit,
}: CreateTaskModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit(event);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-stone-900/25 backdrop-blur-[2px] sm:items-center modal-enter">
      <button className="absolute inset-0" aria-label="Close create task" onClick={() => setOpen(false)} />
      <form onSubmit={handleSubmit} className="relative max-h-[90vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl sm:w-[440px] sm:rounded-2xl">
        <div className="mb-5 flex items-center">
          <h2 className="text-base font-semibold">Create new task</h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            disabled={isSubmitting}
            className="ml-auto grid h-8 w-8 place-items-center rounded-lg text-stone-400 hover:bg-stone-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <label className="block text-xs font-medium text-stone-600">
          Task title
          <input
            name="title"
            required
            autoFocus
            placeholder="What needs to be done?"
            disabled={isSubmitting}
            className="mt-1.5 h-11 w-full rounded-lg border border-stone-200 px-3 text-sm outline-none focus:border-[#9b9a97] focus:ring-2 focus:ring-stone-200 disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </label>
        <label className="mt-4 block text-xs font-medium text-stone-600">
          Description
          <textarea
            name="description"
            rows={3}
            placeholder="Add context or a short brief..."
            disabled={isSubmitting}
            className="mt-1.5 w-full resize-none rounded-lg border border-stone-200 px-3 py-2.5 text-sm outline-none focus:border-[#9b9a97] focus:ring-2 focus:ring-stone-200 disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </label>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="text-xs font-medium text-stone-600">
            Priority
            <select
              name="priority"
              defaultValue="normal"
              disabled={isSubmitting}
              className="mt-1.5 h-10 w-full rounded-lg border border-stone-200 px-3 text-sm outline-none disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
            </select>
          </label>
          <label className="text-xs font-medium text-stone-600">
            Due date
            <input
              name="due_date"
              type="date"
              disabled={isSubmitting}
              className="mt-1.5 h-10 w-full rounded-lg border border-stone-200 px-3 text-sm outline-none disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </label>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <fieldset className="min-w-0" disabled={isSubmitting}>
            <legend className="text-xs font-medium text-stone-600">Assignees</legend>
            <div className="mt-1.5 max-h-24 space-y-1 overflow-y-auto rounded-lg border border-stone-200 p-2">
              {members.length ? (
                members.map((member) => (
                  <label key={member.id} className="flex min-w-0 items-center gap-2 text-xs text-stone-600">
                    <input
                      type="checkbox"
                      checked={createAssignees.includes(member.id)}
                      onChange={() => {
                        const isAssigned = createAssignees.includes(member.id);
                        setCreateAssignees(
                          isAssigned
                            ? createAssignees.filter((id) => id !== member.id)
                            : [...createAssignees, member.id]
                        );
                      }}
                      disabled={isSubmitting}
                    />
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: member.color }} />
                    <span className="min-w-0 truncate">{member.name}</span>
                  </label>
                ))
              ) : (
                <p className="text-[11px] text-stone-400">Add members in Team</p>
              )}
            </div>
          </fieldset>
          <fieldset className="min-w-0" disabled={isSubmitting}>
            <legend className="text-xs font-medium text-stone-600">Labels</legend>
            <div className="mt-1.5 max-h-24 space-y-1 overflow-y-auto rounded-lg border border-stone-200 p-2">
              {labels.length ? (
                labels.map((label) => (
                  <label key={label.id} className="flex min-w-0 items-center gap-2 text-xs text-stone-600">
                    <input
                      type="checkbox"
                      checked={createLabels.includes(label.id)}
                      onChange={() => {
                        const isLabeled = createLabels.includes(label.id);
                        setCreateLabels(
                          isLabeled
                            ? createLabels.filter((id) => id !== label.id)
                            : [...createLabels, label.id]
                        );
                      }}
                      disabled={isSubmitting}
                    />
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: label.color }} />
                    <span className="min-w-0 truncate">{label.name}</span>
                  </label>
                ))
              ) : (
                <p className="text-[11px] text-stone-400">Create a label first</p>
              )}
            </div>
          </fieldset>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setOpen(false)}
            disabled={isSubmitting}
            className="h-10 rounded-lg px-4 text-sm font-medium text-stone-600 hover:bg-stone-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <LoadingButton
            type="submit"
            loading={isSubmitting}
            loadingText="Creating task..."
            className="h-10 rounded-lg bg-[#37352f] px-4 text-sm font-medium text-white hover:bg-[#2f2e29]"
          >
            Create task
          </LoadingButton>
        </div>
      </form>
    </div>
  );
}