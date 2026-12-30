"use client";

import { X } from "lucide-react";

interface ErrorDisplayProps {
  error: string;
  onDismiss: () => void;
}

export default function ErrorDisplay({ error, onDismiss }: ErrorDisplayProps) {
  if (!error) return null;
  return (
    <div className="mb-4 flex items-center justify-between rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
      <span>{error}</span>
      <button onClick={onDismiss} aria-label="Dismiss error">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}