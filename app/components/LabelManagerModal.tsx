"use client";

import { X, Plus } from "lucide-react";
import type { BoardLabel } from "@/lib/types";
import LoadingButton from "./LoadingButton";

interface LabelManagerModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  labels: BoardLabel[];
  onCreateLabel: (event: React.FormEvent<HTMLFormElement>) => void;
  creating?: boolean;
}

export default function LabelManagerModal({
  open,
  setOpen,
  labels,
  onCreateLabel,
  creating = false,
}: LabelManagerModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-stone-900/25 backdrop-blur-[2px] sm:items-center modal-enter">
      <button className="absolute inset-0" aria-label="Close label manager" onClick={() => setOpen(false)} disabled={creating} />
      <section role="dialog" aria-modal="true" aria-labelledby="labels-title" className="relative max-h-[90vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl sm:w-[420px] sm:rounded-2xl">
        <div className="mb-5 flex items-center">
          <div>
            <h2 id="labels-title" className="text-base font-semibold">Board labels</h2>
            <p className="mt-1 text-xs text-[#999999]">Create tags and filter tasks by label.</p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            disabled={creating}
            className="ml-auto grid h-8 w-8 place-items-center rounded-lg text-[#999999] hover:bg-[#f0f0f0] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <form onSubmit={onCreateLabel} className="flex gap-2">
          <input
            name="name"
            required
            maxLength={32}
            placeholder="Label name"
            disabled={creating}
            className="h-10 min-w-0 flex-1 rounded-lg border border-[#e7e7e7] px-3 text-sm outline-none focus:border-[#000000] disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <select
            name="color"
            defaultValue="#8b83d8"
            aria-label="Label color"
            disabled={creating}
            className="h-10 rounded-lg border border-[#e7e7e7] bg-white px-2 text-xs disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="#8b83d8">Violet</option>
            <option value="#63a88b">Green</option>
            <option value="#dd8080">Rose</option>
            <option value="#d8aa59">Amber</option>
            <option value="#529cca">Blue</option>
          </select>
          <LoadingButton
            type="submit"
            loading={creating}
            loadingText="Adding..."
            className="flex h-10 items-center rounded-lg bg-[#000000] px-3 text-xs font-medium text-white hover:bg-[#1a1a1a]"
          >
            <Plus className=" h-4 w-4 inline-flex" /> <span>Add</span> 
          </LoadingButton>
        </form>
        <div className="mt-4 flex flex-wrap gap-2">
          {labels.map((label) => (
            <span
              key={label.id}
              className="rounded-full px-2.5 py-1 text-xs font-medium"
              style={{ backgroundColor: `${label.color}22`, color: label.color }}
            >
              {label.name}
            </span>
          ))}
          {labels.length === 0 && <p className="w-full py-5 text-center text-xs text-[#999999]">No labels created yet.</p>}
        </div>
      </section>
    </div>
  );
}