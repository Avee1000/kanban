"use client";

import { Menu, Search, Plus, Loader2 } from "lucide-react";

interface HeaderProps {
  search: string;
  setSearch: (value: string) => void;
  priorityFilter: "all" | "low" | "normal" | "high";
  setPriorityFilter: (value: "all" | "low" | "normal" | "high") => void;
  createOpen: boolean;
  setCreateOpen: (open: boolean) => void;
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
  loading?: boolean;
}

export default function Header({
  search,
  setSearch,
  priorityFilter,
  setPriorityFilter,
  createOpen,
  setCreateOpen,
  mobileNavOpen,
  setMobileNavOpen,
  loading = false,
}: HeaderProps) {
  return (
    <header className="flex h-[72px] items-center border-b border-[#e9e7e4] bg-white px-4 lg:px-8 relative">
      {loading && (
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#37352f] to-[#8b83d8] animate-pulse" />
      )}
      <button
        className="mr-3 grid h-9 w-9 place-items-center rounded-lg border border-stone-200 lg:hidden"
        onClick={() => setMobileNavOpen(true)}
        aria-label="Open menu"
        disabled={loading}
      >
        <Menu className="h-4 w-4" />
      </button>
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-stone-400">Workspace</p>
        <h1 className="mt-0.5 text-lg font-semibold">My Board</h1>
      </div>
      <div className="ml-auto flex items-center gap-2">
        <div className="hidden items-center rounded-lg border border-stone-200 bg-white px-3 lg:flex relative">
          <Search className="h-4 w-4 text-stone-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search tasks..."
            disabled={loading}
            className="h-9 w-44 bg-transparent px-2 text-sm outline-none placeholder:text-stone-400 disabled:opacity-50 disabled:cursor-not-allowed"
          />
          {loading && (
            <Loader2 className="absolute right-2 h-4 w-4 text-stone-400 animate-spin" />
          )}
        </div>
        <select
          value={priorityFilter}
          onChange={(event) => setPriorityFilter(event.target.value as "all" | "low" | "normal" | "high")}
          disabled={loading}
          className="h-9 rounded-lg border border-stone-200 bg-white px-2 text-xs font-medium text-stone-600 outline-none disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <option value="all">All priorities</option>
          <option value="high">High</option>
          <option value="normal">Normal</option>
          <option value="low">Low</option>
        </select>
        <button
          onClick={() => setCreateOpen(true)}
          disabled={loading}
          className="flex h-9 items-center rounded-lg bg-[#37352f] px-3 text-sm font-medium text-white shadow-sm shadow-stone-300 hover:bg-[#2f2e29] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="mr-1.5 h-4 w-4" />
          <span className="hidden sm:inline">New task</span>
        </button>
      </div>
    </header>
  );
}