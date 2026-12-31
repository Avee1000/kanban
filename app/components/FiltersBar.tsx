"use client";

import { Search, Tags, Loader2 } from "lucide-react";
import type { TeamMember, BoardLabel } from "@/lib/types";

interface FiltersBarProps {
  search: string;
  setSearch: (value: string) => void;
  assigneeFilter: string;
  setAssigneeFilter: (value: string) => void;
  labelFilter: string;
  setLabelFilter: (value: string) => void;
  members: TeamMember[];
  labels: BoardLabel[];
  setLabelManagerOpen: (open: boolean) => void;
  loading?: boolean;
}

export default function FiltersBar({
  search,
  setSearch,
  assigneeFilter,
  setAssigneeFilter,
  labelFilter,
  setLabelFilter,
  members,
  labels,
  setLabelManagerOpen,
  loading = false,
}: FiltersBarProps) {
  return (
    <div className="relative mb-4 flex min-w-0 flex-wrap items-center gap-2">
      {loading && (
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#000000] to-[#333333] animate-pulse" />
      )}
      <div className="flex h-9 min-w-[180px] flex-1 items-center rounded-lg border border-[#e7e7e7] bg-white px-3 lg:hidden relative">
        <Search className="h-4 w-4 shrink-0 text-[#999999]" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search tasks..."
          disabled={loading}
          className="h-9 w-full bg-transparent px-2 text-sm outline-none placeholder:text-[#999999] disabled:opacity-50 disabled:cursor-not-allowed pr-8"
        />
        {loading && (
          <Loader2 className="absolute right-2 h-4 w-4 text-[#999999] animate-spin" />
        )}
      </div>
      <select
        value={assigneeFilter}
        onChange={(event) => setAssigneeFilter(event.target.value)}
        disabled={loading}
        className="h-9 min-w-0 max-w-full truncate rounded-lg border border-[#e7e7e7] bg-white px-2 text-xs font-medium text-[#666666] outline-none disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <option value="all">All assignees</option>
        {members.map((member) => (
          <option key={member.id} value={member.id}>
            {member.name}
          </option>
        ))}
      </select>
      <select
        value={labelFilter}
        onChange={(event) => setLabelFilter(event.target.value)}
        disabled={loading}
        className="h-9 min-w-0 max-w-full truncate rounded-lg border border-[#e7e7e7] bg-white px-2 text-xs font-medium text-[#666666] outline-none disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <option value="all">All labels</option>
        {labels.map((label) => (
          <option key={label.id} value={label.id}>
            {label.name}
          </option>
        ))}
      </select>
      <button
        onClick={() => setLabelManagerOpen(true)}
        disabled={loading}
        className="flex h-9 shrink-0 items-center whitespace-nowrap rounded-lg border border-[#e7e7e7] bg-white px-2.5 text-xs font-medium text-[#666666] hover:bg-[#f0f0f0] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Tags className="mr-1.5 h-3.5 w-3.5 shrink-0" /> Manage labels
      </button>
    </div>
  );
}