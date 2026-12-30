export type Status = "todo" | "in_progress" | "in_review" | "done";
export type Priority = "low" | "normal" | "high";

export type Task = {
  id: string;
  title: string;
  description: string | null;
  status: Status;
  priority: Priority;
  due_date: string | null;
  user_id: string;
  created_at: string;
  assigneeIds: string[];
  labelIds: string[];
};

export type TeamMember = {
  id: string;
  name: string;
  color: string;
};

export type BoardLabel = {
  id: string;
  name: string;
  color: string;
};

export type Comment = {
  id: string;
  task_id: string;
  body: string;
  created_at: string;
};

export type Activity = {
  id: string;
  task_id: string;
  action: string;
  details: string | null;
  created_at: string;
};

export type ColumnConfig = {
  id: Status;
  title: string;
  dot: string;
};