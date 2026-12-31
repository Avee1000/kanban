"use client";

import { Menu, Search, Plus, Loader2, KeyRound } from "lucide-react";

interface HeaderProps {
  search: string;
  setSearch: (value: string) => void;
  priorityFilter: "all" | "low" | "normal" | "high";
  setPriorityFilter: (value: "all" | "low" | "normal" | "high") => void;
  setCreateOpen: (open: boolean) => void;
  setJoinOpen: (open: boolean) => void;
  setMobileNavOpen: (open: boolean) => void;
  loading?: boolean;
}

export default function Header({
  search,
  setSearch,
  priorityFilter,
  setPriorityFilter,
  setCreateOpen,
  setJoinOpen,
  setMobileNavOpen,
  loading = false,
}: HeaderProps) {
  return (
    <header className="relative flex h-[72px] min-w-0 items-center border-b border-[#e7e7e7] bg-white px-3 sm:px-4 lg:px-8">
      {loading && (
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#000000] to-[#333333] animate-pulse" />
      )}
      <button
        className="mr-2 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[#e7e7e7] sm:mr-3 sm:h-9 sm:w-9 lg:hidden"
        onClick={() => setMobileNavOpen(true)}
        aria-label="Open menu"
        disabled={loading}
      >
        <Menu className="h-4 w-4" />
      </button>
      <div className="min-w-0 shrink-0">
        <p className="hidden text-[11px] font-medium uppercase tracking-[0.16em] text-[#999999] sm:block">Workspace</p>
        <h1 className="truncate text-base font-semibold sm:mt-0.5 sm:text-lg">My Board</h1>
      </div>
      <div className="ml-auto flex min-w-0 items-center gap-1 sm:gap-2">
        <div className="hidden items-center rounded-lg border border-[#e7e7e7] bg-white px-3 lg:flex relative">
          <Search className="h-4 w-4 text-[#999999]" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search tasks..."
            disabled={loading}
            className="h-9 w-44 bg-transparent px-2 text-sm outline-none placeholder:text-[#999999] disabled:opacity-50 disabled:cursor-not-allowed"
          />
          {loading && (
            <Loader2 className="absolute right-2 h-4 w-4 text-[#999999] animate-spin" />
          )}
        </div>
        <select
          value={priorityFilter}
          onChange={(event) => setPriorityFilter(event.target.value as "all" | "low" | "normal" | "high")}
          disabled={loading}
          className="h-9 min-w-0 max-w-[96px] truncate rounded-lg border border-[#e7e7e7] bg-white px-1.5 text-[11px] font-medium text-[#666666] outline-none disabled:opacity-50 disabled:cursor-not-allowed sm:max-w-none sm:px-2 sm:text-xs"
        >
          <option value="all">All priorities</option>
          <option value="high">High</option>
          <option value="normal">Normal</option>
          <option value="low">Low</option>
        </select>
        <button
          onClick={() => setJoinOpen(true)}
          disabled={loading}
          className="flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#e7e7e7] bg-white px-2 text-sm font-medium text-[#333333] hover:bg-[#f0f0f0] disabled:opacity-50 disabled:cursor-not-allowed sm:px-3"
        >
          <KeyRound className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">Join by code</span>
        </button>
        <button
          onClick={() => setCreateOpen(true)}
          disabled={loading}
          className="flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-[#000000] px-2 text-sm font-medium text-white shadow-sm shadow-[#e7e7e7]/50 hover:bg-[#1a1a1a] disabled:opacity-50 disabled:cursor-not-allowed sm:gap-0 sm:px-3"
        >
          <Plus className="h-4 w-4 shrink-0 sm:mr-1.5" />
          <span className="hidden sm:inline">New task</span>
        </button>
      </div>
    </header>
  );
}