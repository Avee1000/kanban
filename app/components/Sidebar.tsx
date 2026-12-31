"use client";

import { ChevronDown, LayoutGrid, MoreHorizontal, Tags, Users, Archive, Settings, Loader2 } from "lucide-react";

interface SidebarProps {
  setTeamOpen: (open: boolean) => void;
  setLabelManagerOpen: (open: boolean) => void;
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
  loading?: boolean;
}

export default function Sidebar({
  setTeamOpen,
  setLabelManagerOpen,
  mobileNavOpen,
  setMobileNavOpen,
  loading = false,
}: SidebarProps) {
  return (
    <aside className={`fixed inset-y-0 left-0 z-40 w-55 border-r border-[#e7e7e7] bg-white px-3 py-4 transition-transform lg:translate-x-0 ${mobileNavOpen ? "translate-x-0" : "-translate-x-full"}`}>
      <div className="mb-6 flex h-9 items-center px-2">
        <div className="mr-2 grid h-8 w-8 place-items-center rounded-lg bg-[#000000] text-sm font-bold text-white">NP</div>
        <span className="font-semibold tracking-tight">Next Play</span>
        <ChevronDown className="ml-auto h-4 w-4 text-[#999999]" />
      </div>
      <nav className="space-y-1">
        <button onClick={() => setMobileNavOpen(false)} className="flex h-10 w-full items-center whitespace-nowrap rounded-lg bg-[#f0f0f0] px-3 text-sm font-medium text-[#333333]" disabled={loading}>
          <LayoutGrid className="mr-3 h-4 w-4 shrink-0" /> My Board
        </button>
        <button onClick={() => { setTeamOpen(true); setMobileNavOpen(false); }} className="flex h-10 w-full items-center whitespace-nowrap rounded-lg px-3 text-sm text-[#666666] hover:bg-[#f0f0f0] disabled:opacity-50 disabled:cursor-not-allowed" disabled={loading}>
          <Users className="mr-3 h-4 w-4 shrink-0" /> Team
        </button>
        <button onClick={() => { setLabelManagerOpen(true); setMobileNavOpen(false); }} className="flex h-10 w-full items-center whitespace-nowrap rounded-lg px-3 text-sm text-[#666666] hover:bg-[#f0f0f0] disabled:opacity-50 disabled:cursor-not-allowed" disabled={loading}>
          <Tags className="mr-3 h-4 w-4 shrink-0" /> Labels
        </button>
        <button onClick={() => setMobileNavOpen(false)} className="flex h-10 w-full items-center whitespace-nowrap rounded-lg px-3 text-sm text-[#666666] hover:bg-[#f0f0f0] disabled:opacity-50 disabled:cursor-not-allowed" disabled={loading}>
          <Archive className="mr-3 h-4 w-4 shrink-0" /> Archive
        </button>
      </nav>
      <div className="absolute bottom-4 left-3 right-3">
        {/* <button onClick={() => setMobileNavOpen(false)} className="flex h-10 w-full items-center whitespace-nowrap rounded-lg px-3 text-sm text-[#666666] hover:bg-[#f0f0f0] disabled:opacity-50 disabled:cursor-not-allowed" disabled={loading}>
          <Settings className="mr-3 h-4 w-4 shrink-0" /> Settings
        </button> */}
        <div className="mt-3 flex items-center border-t border-[#e7e7e7] px-2 pt-4">
          <div className="grid h-8 w-8 place-items-center rounded-full bg-[#f0f0f0] text-xs font-semibold text-[#666666]">G</div>
          <div className="ml-2 min-w-0">
            <p className="text-xs font-semibold">Guest User</p>
            <p className="text-[10px] text-[#999999]">Personal workspace</p>
          </div>
          <MoreHorizontal className="ml-auto h-4 w-4 text-[#999999]" />
        </div>
      </div>
      {loading && (
        <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
          <Loader2 className="h-6 w-6 text-[#333333] animate-spin" />
        </div>
      )}
    </aside>
  );
}