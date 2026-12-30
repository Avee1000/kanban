"use client";

import { ChevronDown, LayoutGrid, Menu, MoreHorizontal, Tags, Users, Archive, Settings, Loader2 } from "lucide-react";

interface SidebarProps {
  teamOpen: boolean;
  setTeamOpen: (open: boolean) => void;
  labelManagerOpen: boolean;
  setLabelManagerOpen: (open: boolean) => void;
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
  loading?: boolean;
}

export default function Sidebar({
  teamOpen,
  setTeamOpen,
  labelManagerOpen,
  setLabelManagerOpen,
  mobileNavOpen,
  setMobileNavOpen,
  loading = false,
}: SidebarProps) {
  return (
    <aside className={`fixed inset-y-0 left-0 z-40 w-[220px] border-r border-[#e9e7e4] bg-white px-3 py-4 transition-transform lg:translate-x-0 ${mobileNavOpen ? "translate-x-0" : "-translate-x-full"}`}>
      <div className="mb-6 flex h-9 items-center px-2">
        <div className="mr-2 grid h-8 w-8 place-items-center rounded-lg bg-[#37352f] text-sm font-bold text-white">NP</div>
        <span className="font-semibold tracking-tight">Next Play</span>
        <ChevronDown className="ml-auto h-4 w-4 text-stone-400" />
      </div>
      <nav className="space-y-1">
        <button className="flex h-10 w-full items-center rounded-lg bg-[#f1f0ef] px-3 text-sm font-medium text-[#37352f]" disabled={loading}>
          <LayoutGrid className="mr-3 h-4 w-4" /> My Board
        </button>
        <button onClick={() => setTeamOpen(true)} className="flex h-10 w-full items-center rounded-lg px-3 text-sm text-stone-600 hover:bg-stone-50 disabled:opacity-50 disabled:cursor-not-allowed" disabled={loading}>
          <Users className="mr-3 h-4 w-4" /> Team
        </button>
        <button onClick={() => setLabelManagerOpen(true)} className="flex h-10 w-full items-center rounded-lg px-3 text-sm text-stone-600 hover:bg-stone-50 disabled:opacity-50 disabled:cursor-not-allowed" disabled={loading}>
          <Tags className="mr-3 h-4 w-4" /> Labels
        </button>
        <button className="flex h-10 w-full items-center rounded-lg px-3 text-sm text-stone-600 hover:bg-stone-50 disabled:opacity-50 disabled:cursor-not-allowed" disabled={loading}>
          <Archive className="mr-3 h-4 w-4" /> Archive
        </button>
      </nav>
      <div className="absolute bottom-4 left-3 right-3">
        <button className="flex h-10 w-full items-center rounded-lg px-3 text-sm text-stone-600 hover:bg-stone-50 disabled:opacity-50 disabled:cursor-not-allowed" disabled={loading}>
          <Settings className="mr-3 h-4 w-4" /> Settings
        </button>
        <div className="mt-3 flex items-center border-t border-stone-100 px-2 pt-4">
          <div className="grid h-8 w-8 place-items-center rounded-full bg-[#f1f0ef] text-xs font-semibold text-[#787774]">G</div>
          <div className="ml-2 min-w-0">
            <p className="text-xs font-semibold">Guest User</p>
            <p className="text-[10px] text-stone-400">Personal workspace</p>
          </div>
          <MoreHorizontal className="ml-auto h-4 w-4 text-stone-400" />
        </div>
      </div>
      {loading && (
        <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
          <Loader2 className="h-6 w-6 text-[#37352f] animate-spin" />
        </div>
      )}
    </aside>
  );
}