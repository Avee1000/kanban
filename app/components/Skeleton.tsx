"use client";

import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
  variant?: "text" | "circular" | "rectangular";
  width?: string | number;
  height?: string | number;
  animation?: "pulse" | "wave";
}

export function Skeleton({
  className,
  variant = "text",
  width,
  height,
  animation = "pulse",
}: SkeletonProps) {
  const baseStyles = "bg-stone-200 rounded animate-pulse";
  const waveStyles = "bg-gradient-to-r from-stone-200 via-stone-100 to-stone-200 bg-[length:200%_100%] animate-wave";

  const variantStyles = {
    text: "h-4 rounded",
    circular: "rounded-full",
    rectangular: "rounded-lg",
  };

  const animationStyles = animation === "wave" ? waveStyles : baseStyles;

  return (
    <div
      className={cn(
        variantStyles[variant],
        animationStyles,
        className
      )}
      style={{
        width: width ? (typeof width === "number" ? `${width}px` : width) : undefined,
        height: height ? (typeof height === "number" ? `${height}px` : height) : undefined,
      }}
      aria-hidden="true"
    />
  );
}

export function SkeletonText({ lines = 3, className, ...props }: { lines?: number; className?: string } & Omit<SkeletonProps, "variant">) {
  return (
    <div className={cn("space-y-2", className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} variant="text" width={i === lines - 1 ? "60%" : "100%"} {...props} />
      ))}
    </div>
  );
}

export function SkeletonCard({ className, ...props }: { className?: string } & Omit<SkeletonProps, "variant">) {
  return (
    <div className={cn("rounded-xl border border-stone-100 bg-white p-3 space-y-3", className)}>
      <div className="flex items-center justify-between">
        <Skeleton variant="circular" width={8} height={8} {...props} />
        <Skeleton variant="circular" width={24} height={24} {...props} />
      </div>
      <Skeleton variant="text" width="80%" {...props} />
      <Skeleton variant="text" width="60%" {...props} />
      <div className="flex flex-wrap gap-1">
        <Skeleton variant="circular" width={40} height={16} {...props} />
        <Skeleton variant="circular" width={40} height={16} {...props} />
      </div>
      <div className="flex items-center justify-between pt-2">
        <Skeleton variant="circular" width={48} height={16} {...props} />
        <div className="flex -space-x-1.5">
          <Skeleton variant="circular" width={24} height={24} {...props} />
          <Skeleton variant="circular" width={24} height={24} {...props} />
        </div>
      </div>
    </div>
  );
}

export function SkeletonColumn({ className, taskCount = 3, ...props }: { className?: string; taskCount?: number } & Omit<SkeletonProps, "variant">) {
  return (
    <div className={cn("min-h-[420px] rounded-xl border border-stone-100 bg-stone-50 p-2.5 space-y-2", className)}>
      <div className="flex h-9 items-center px-1">
        <Skeleton variant="circular" width={8} height={8} {...props} />
        <Skeleton variant="text" width={80} height={16} {...props} />
        <Skeleton variant="text" width={32} height={16} className="ml-2" {...props} />
        <Skeleton variant="circular" width={28} height={28} className="ml-auto" {...props} />
        <Skeleton variant="circular" width={28} height={28} className="ml-1" {...props} />
      </div>
      <div className="space-y-2">
        {Array.from({ length: taskCount }).map((_, i) => (
          <SkeletonCard key={i} {...props} />
        ))}
      </div>
    </div>
  );
}

export function SkeletonModal({ className, ...props }: { className?: string } & Omit<SkeletonProps, "variant">) {
  return (
    <div className={cn("fixed inset-0 z-50 flex items-end justify-center bg-stone-900/25 backdrop-blur-[2px] sm:items-center", className)}>
      <div className="relative w-full overflow-y-auto bg-white shadow-2xl sm:w-[440px] sm:rounded-2xl">
        <div className="border-b border-stone-100 bg-white px-5 py-4">
          <div className="flex items-center justify-between">
            <Skeleton variant="text" width="120" height={20} {...props} />
            <Skeleton variant="circular" width={32} height={32} {...props} />
          </div>
        </div>
        <div className="p-5 space-y-5">
          <Skeleton variant="text" width="60%" height={28} {...props} />
          <div className="grid grid-cols-2 gap-3">
            <Skeleton variant="rectangular" height={44} {...props} />
            <Skeleton variant="rectangular" height={44} {...props} />
          </div>
          <Skeleton variant="rectangular" height={100} {...props} />
          <div className="grid grid-cols-2 gap-3">
            <Skeleton variant="rectangular" height={120} {...props} />
            <Skeleton variant="rectangular" height={120} {...props} />
          </div>
          <div className="space-y-2">
            <Skeleton variant="text" width="40" height={12} {...props} />
            <div className="space-y-1.5">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton variant="text" width="80%" height={14} key={i} {...props} />
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Skeleton variant="text" width="40" height={12} {...props} />
            <div className="space-y-1.5">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton variant="text" width="80%" height={14} key={i} {...props} />
              ))}
            </div>
          </div>
          <div className="space-y-2 pt-4 border-t border-stone-100">
            <Skeleton variant="text" width="32" height={12} {...props} />
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex gap-2">
                  <Skeleton variant="circular" width={28} height={28} {...props} />
                  <Skeleton variant="text" width="60%" height={14} {...props} />
                </div>
              ))}
            </div>
            <Skeleton variant="rectangular" height={44} {...props} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function SkeletonButton({ className, ...props }: { className?: string } & Omit<SkeletonProps, "variant">) {
  return (
    <Skeleton variant="rectangular" width={120} height={40} className={cn("rounded-lg", className)} {...props} />
  );
}

export function SkeletonInput({ className, ...props }: { className?: string } & Omit<SkeletonProps, "variant">) {
  return (
    <Skeleton variant="rectangular" width="100%" height={44} className={cn("rounded-lg", className)} {...props} />
  );
}

export function SkeletonSelect({ className, ...props }: { className?: string } & Omit<SkeletonProps, "variant">) {
  return (
    <Skeleton variant="rectangular" width="100%" height={44} className={cn("rounded-lg", className)} {...props} />
  );
}

export function SkeletonAvatar({ size = "md", className, ...props }: { size?: "sm" | "md" | "lg"; className?: string } & Omit<SkeletonProps, "variant">) {
  const sizeMap = { sm: 24, md: 32, lg: 40 };
  return (
    <Skeleton variant="circular" width={sizeMap[size]} height={sizeMap[size]} className={className} {...props} />
  );
}

export function SkeletonBadge({ className, ...props }: { className?: string } & Omit<SkeletonProps, "variant">) {
  return (
    <Skeleton variant="circular" width={60} height={20} className={cn("rounded-full", className)} {...props} />
  );
}