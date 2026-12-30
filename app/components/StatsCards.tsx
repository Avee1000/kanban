"use client";

import { Skeleton } from "./Skeleton";

interface StatsCardsProps {
  tasks: { id: string }[];
  completedCount: number;
  overdueCount: number;
  loading?: boolean;
}

export default function StatsCards({ tasks, completedCount, overdueCount, loading = false }: StatsCardsProps) {
  if (loading) {
    return (
      <div className="mb-5 grid grid-cols-3 gap-2 md:max-w-[520px]">
        <Skeleton variant="rectangular" height={64} className="rounded-xl border border-stone-100 p-3" />
        <Skeleton variant="rectangular" height={64} className="rounded-xl border border-stone-100 p-3" />
        <Skeleton variant="rectangular" height={64} className="rounded-xl border border-stone-100 p-3" />
      </div>
    );
  }

  return (
    <div className="mb-5 grid grid-cols-3 gap-2 md:max-w-[520px]">
      <div className="rounded-xl border border-[#e9e7e4] bg-white px-3 py-2.5">
        <p className="text-[10px] font-medium uppercase tracking-wide text-stone-400">Total tasks</p>
        <p className="mt-1 text-xl font-semibold">{tasks.length}</p>
      </div>
      <div className="rounded-xl border border-[#e9e7e4] bg-white px-3 py-2.5">
        <p className="text-[10px] font-medium uppercase tracking-wide text-stone-400">Completed</p>
        <p className="mt-1 text-xl font-semibold text-emerald-600">{completedCount}</p>
      </div>
      <div className="rounded-xl border border-[#e9e7e4] bg-white px-3 py-2.5">
        <p className="text-[10px] font-medium uppercase tracking-wide text-stone-400">Overdue</p>
        <p className="mt-1 text-xl font-semibold text-rose-600">{overdueCount}</p>
      </div>
    </div>
  );
}