import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDueDate(value: string | null) {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00`);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function dueTone(value: string | null, todayKey: string) {
  if (!value || !todayKey) return "text-[#666666] bg-[#f5f5f5]";
  const today = new Date(`${todayKey}T00:00:00`);
  const due = new Date(`${value}T00:00:00`);
  const days = Math.ceil((due.getTime() - today.getTime()) / 86400000);
  if (days < 0) return "text-rose-600 bg-rose-50";
  if (days <= 3) return "text-amber-700 bg-amber-100";
  return "text-[#666666] bg-[#f5f5f5]";
}

export function timeAgo(value: string, now: number) {
  if (!now) return "just now";
  const minutes = Math.max(0, Math.floor((now - new Date(value).getTime()) / 60000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function localId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function localDateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

// Characters allowed in share codes. 0/O/1/I are left out on purpose
// so codes stay easy to read out loud and type by hand.
const SHARE_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

// Generate a short, human-friendly share code like "K4P92M".
export function generateShareCode(length = 6) {
  let code = "";
  for (let i = 0; i < length; i += 1) {
    code += SHARE_CODE_CHARS[Math.floor(Math.random() * SHARE_CODE_CHARS.length)];
  }
  return code;
}