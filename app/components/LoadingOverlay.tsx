"use client";

import { cn } from "@/lib/utils";
import Spinner from "./Spinner";

interface LoadingOverlayProps {
  isLoading: boolean;
  children: React.ReactNode;
  message?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  overlayClassName?: string;
}

export default function LoadingOverlay({
  isLoading,
  children,
  message,
  size = "md",
  className,
  overlayClassName,
}: LoadingOverlayProps) {
  return (
    <div className={cn("relative", className)}>
      {children}
      {isLoading && (
        <div
          className={cn(
            "loading-overlay flex flex-col items-center justify-center gap-3",
            overlayClassName
          )}
          role="status"
          aria-live="polite"
          aria-label={message || "Loading"}
        >
          <Spinner size={size} ariaLabel={message || "Loading"} />
          {message && <p className="text-sm text-[#666666]">{message}</p>}
        </div>
      )}
    </div>
  );
}