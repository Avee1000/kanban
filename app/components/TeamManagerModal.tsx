"use client";

import { X, Plus } from "lucide-react";
import type { TeamMember, Task } from "@/lib/types";
import LoadingButton from "./LoadingButton";

interface TeamManagerModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  members: TeamMember[];
  tasks: Task[];
  onCreateMember: (event: React.FormEvent<HTMLFormElement>) => void;
  creating?: boolean;
}

export default function TeamManagerModal({
  open,
  setOpen,
  members,
  tasks,
  onCreateMember,
  creating = false,
}: TeamManagerModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-stone-900/25 backdrop-blur-[2px] sm:items-center modal-enter">
      <button className="absolute inset-0" aria-label="Close team manager" onClick={() => setOpen(false)} disabled={creating} />
      <section role="dialog" aria-modal="true" aria-labelledby="team-title" className="relative max-h-[90vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl sm:w-[420px] sm:rounded-2xl">
        <div className="mb-5 flex items-center">
          <div>
            <h2 id="team-title" className="text-base font-semibold">Team members</h2>
            <p className="mt-1 text-xs text-stone-400">Add people to assign work across your board.</p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            disabled={creating}
            className="ml-auto grid h-8 w-8 place-items-center rounded-lg text-stone-400 hover:bg-stone-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <form onSubmit={onCreateMember} className="flex gap-2">
          <input
            name="name"
            required
            maxLength={60}
            placeholder="Member name"
            disabled={creating}
            className="h-10 min-w-0 flex-1 rounded-lg border border-stone-200 px-3 text-sm outline-none focus:border-[#9b9a97] disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <LoadingButton
            type="submit"
            loading={creating}
            loadingText="Adding..."
            className="flex h-10 items-center rounded-lg bg-[#37352f] px-3 text-xs font-medium text-white hover:bg-[#2f2e29]"
          >
            <Plus className="mr-1 h-4 w-4" /> Add
          </LoadingButton>
        </form>
        <div className="mt-4 max-h-64 space-y-2 overflow-y-auto">
          {members.map((member) => (
            <div key={member.id} className="flex items-center rounded-lg border border-stone-100 px-3 py-2">
              <div className="grid h-8 w-8 place-items-center rounded-full text-[10px] font-bold text-white" style={{ backgroundColor: member.color }}>
                {member.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}
              </div>
              <span className="ml-2.5 min-w-0 truncate text-sm font-medium text-stone-700">{member.name}</span>
              <span className="ml-auto shrink-0 text-[10px] text-stone-400">
                {tasks.filter((task) => task.assigneeIds.includes(member.id)).length} tasks
              </span>
            </div>
          ))}
          {members.length === 0 && <p className="py-6 text-center text-xs text-stone-400">No team members yet.</p>}
        </div>
      </section>
    </div>
  );
}