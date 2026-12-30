import type { ColumnConfig, Priority, TeamMember, BoardLabel, Task } from "./types";

export const columns: ColumnConfig[] = [
  { id: "todo", title: "To Do", dot: "bg-[#888888]" },
  { id: "in_progress", title: "In Progress", dot: "bg-[#3b82f6]" },
  { id: "in_review", title: "In Review", dot: "bg-[#d9730d]" },
  { id: "done", title: "Done", dot: "bg-[#000000]" },
];

export const demoTasks: Task[] = [
  {
    id: "demo-1",
    title: "Redesign onboarding flow",
    description: "Simplify the first-run experience and add a progress checklist.",
    status: "todo",
    priority: "high",
    due_date: "2026-12-31",
    user_id: "demo",
    created_at: "2026-12-27T09:00:00Z",
    assigneeIds: ["member-maya"],
    labelIds: ["label-design"],
  },
  {
    id: "demo-2",
    title: "Write launch announcement",
    description: "Prepare the first release announcement for the team.",
    status: "todo",
    priority: "normal",
    due_date: "2027-01-05",
    user_id: "demo",
    created_at: "2026-12-27T10:00:00Z",
    assigneeIds: ["member-noah"],
    labelIds: ["label-content"],
  },
  {
    id: "demo-3",
    title: "Build analytics dashboard",
    description: "Create the overview cards and activity chart.",
    status: "in_progress",
    priority: "high",
    due_date: "2026-12-30",
    user_id: "demo",
    created_at: "2026-12-26T09:00:00Z",
    assigneeIds: ["member-maya", "member-noah"],
    labelIds: ["label-feature"],
  },
  {
    id: "demo-4",
    title: "Mobile navigation QA",
    description: "Test navigation and drawers across supported breakpoints.",
    status: "in_review",
    priority: "normal",
    due_date: "2027-01-02",
    user_id: "demo",
    created_at: "2026-12-25T09:00:00Z",
    assigneeIds: [],
    labelIds: ["label-bug"],
  },
  {
    id: "demo-5",
    title: "Set up design tokens",
    description: "Document spacing, radius, and typography conventions.",
    status: "done",
    priority: "low",
    due_date: null,
    user_id: "demo",
    created_at: "2026-12-20T09:00:00Z",
    assigneeIds: ["member-maya"],
    labelIds: ["label-design"],
  },
];

export const demoMembers: TeamMember[] = [
  { id: "member-maya", name: "Maya Chen", color: "#b7a5e8" },
  { id: "member-noah", name: "Noah Williams", color: "#fb923c" },
];

export const demoLabels: BoardLabel[] = [
  { id: "label-design", name: "Design", color: "#a48add" },
  { id: "label-feature", name: "Feature", color: "#444444" },
  { id: "label-bug", name: "Bug", color: "#fb7185" },
  { id: "label-content", name: "Content", color: "#fbbf24" },
];

export const priorityStyles: Record<Priority, string> = {
  low: "bg-[#f5f5f5] text-[#666666]",
  normal: "bg-amber-100 text-amber-800",
  high: "bg-rose-100 text-rose-800",
};