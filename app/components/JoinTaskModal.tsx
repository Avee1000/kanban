"use client";

import { useState } from "react";
import { X, TicketPlus } from "lucide-react";
import LoadingButton from "./LoadingButton";

interface JoinTaskModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  // Redeems a share code and returns the joined task id. Throws on failure.
  onJoin: (code: string) => Promise<string | null>;
}

export default function JoinTaskModal({
  open,
  setOpen,
  onJoin,
}: JoinTaskModalProps) {
  const [code, setCode] = useState("");
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Close the modal and clear feedback so it starts fresh next time.
  const close = () => {
    setOpen(false);
    setError("");
    setSuccess("");
    setCode("");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = code.trim();
    if (!trimmed || joining) return;
    setJoining(true);
    setError("");
    setSuccess("");
    try {
      const taskId = await onJoin(trimmed);
      if (!taskId) throw new Error("Could not join with that code.");
      // Show a short success note, then close the modal.
      setSuccess("Task added to your board!");
      window.setTimeout(close, 900);
    } catch (joinError) {
      setError(
        joinError instanceof Error
          ? joinError.message
          : "Could not join with that code.",
      );
    } finally {
      setJoining(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-stone-900/25 backdrop-blur-[2px] sm:items-center modal-enter">
      <button
        className="absolute inset-0"
        aria-label="Close join task"
        onClick={close}
      />
      <form
        onSubmit={handleSubmit}
        className="relative w-full rounded-t-2xl bg-white p-5 shadow-2xl sm:w-[420px] sm:rounded-2xl"
      >
        <div className="mb-5 flex items-center">
          <div>
            <h2 className="text-base font-semibold">Join a shared task</h2>
            <p className="mt-1 text-xs text-[#999999]">
              Enter the share code you were given to add the task to your board.
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            className="ml-auto grid h-8 w-8 place-items-center rounded-lg text-[#999999] hover:bg-[#f0f0f0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <input
          value={code}
          onChange={(event) => setCode(event.target.value.toUpperCase())}
          required
          maxLength={10}
          autoFocus
          placeholder="K4P92M"
          disabled={joining}
          className="h-12 w-full rounded-lg border border-[#e7e7e7] px-3 text-center font-mono text-lg tracking-[0.25em] uppercase outline-none focus:border-[#000000] focus:ring-2 focus:ring-[#e7e7e7] disabled:opacity-50 disabled:cursor-not-allowed"
        />
        {error && <p className="mt-2 text-xs text-rose-600">{error}</p>}
        {success && <p className="mt-2 text-xs text-emerald-600">{success}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={close}
            disabled={joining}
            className="h-10 rounded-lg px-4 text-sm font-medium text-[#666666] hover:bg-[#f0f0f0] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <LoadingButton
            type="submit"
            loading={joining}
            loadingText="Joining..."
            className="h-10 rounded-lg bg-[#000000] px-3 gap-2 text-sm font-medium text-white hover:bg-[#1a1a1a]"
          >
            <div className="flex items-center gap-2">
              <TicketPlus className="h-4 w-4 inline-flex" />
              <span>Join task</span>
            </div>
          </LoadingButton>
        </div>
      </form>
    </div>
  );
}
