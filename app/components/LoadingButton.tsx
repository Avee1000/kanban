"use client";

import { forwardRef, ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import Spinner from "./Spinner";

interface LoadingButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  loadingText?: string;
  spinnerSize?: "sm" | "md";
  children: React.ReactNode;
}

export const LoadingButton = forwardRef<HTMLButtonElement, LoadingButtonProps>(
  ({ loading, loadingText, spinnerSize = "sm", children, className, disabled, ...props }, ref) => {
    const isLoading = loading || disabled;

    return (
      <button
        ref={ref}
        disabled={isLoading}
        className={cn(
          "btn-loading inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-stone-200 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed",
          className
        )}
        {...props}
      >
        <span className={cn("btn-text", isLoading && "opacity-0")}>
          {children}
        </span>
        {isLoading && (
          <span className="btn-spinner flex items-center justify-center">
            <Spinner size={spinnerSize} ariaLabel={loadingText || "Loading"} />
          </span>
        )}
        {loadingText && isLoading && (
          <span className="btn-loading-text sr-only">{loadingText}</span>
        )}
      </button>
    );
  }
);

LoadingButton.displayName = "LoadingButton";

export default LoadingButton;