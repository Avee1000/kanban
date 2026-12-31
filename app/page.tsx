"use client";

import { useEffect, useMemo, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import type { Task, TeamMember, BoardLabel, Comment, Activity, Status, Priority } from "@/lib/types";
import { columns, demoTasks, demoMembers, demoLabels } from "@/lib/constants";
import { localId, localDateKey, generateShareCode } from "@/lib/utils";

import Sidebar from "@/app/components/Sidebar";
import Header from "@/app/components/Header";
import FiltersBar from "@/app/components/FiltersBar";
import StatsCards from "@/app/components/StatsCards";
import Board from "@/app/components/Board";
import ErrorDisplay from "@/app/components/ErrorDisplay";
import CreateTaskModal from "@/app/components/CreateTaskModal";
import TaskDetailModal from "@/app/components/TaskDetailModal";
import TeamManagerModal from "@/app/components/TeamManagerModal";
import LabelManagerModal from "@/app/components/LabelManagerModal";
import JoinTaskModal from "@/app/components/JoinTaskModal";

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>(isSupabaseConfigured ? [] : demoTasks);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<"all" | Priority>("all");
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [labelFilter, setLabelFilter] = useState("all");
  const [members, setMembers] = useState<TeamMember[]>(isSupabaseConfigured ? [] : demoMembers);
  const [labels, setLabels] = useState<BoardLabel[]>(isSupabaseConfigured ? [] : demoLabels);
  const [teamOpen, setTeamOpen] = useState(false);
  const [labelManagerOpen, setLabelManagerOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const [createAssignees, setCreateAssignees] = useState<string[]>([]);
  const [createLabels, setCreateLabels] = useState<string[]>([]);
  const [detailTask, setDetailTask] = useState<Task | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [newComment, setNewComment] = useState("");
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [todayKey, setTodayKey] = useState("");
  const [nowMs, setNowMs] = useState(0);

  const [movingTask, setMovingTask] = useState<string | null>(null);
  const [updatingTask, setUpdatingTask] = useState<string | null>(null);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [creatingMember, setCreatingMember] = useState(false);
  const [creatingLabel, setCreatingLabel] = useState(false);
  const [deletingTask, setDeletingTask] = useState<string | null>(null);
  const [togglingRelation, setTogglingRelation] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setTodayKey(localDateKey(new Date()));
      setNowMs(Date.now());
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!supabase) return;

    let active = true;
    let channel: ReturnType<typeof supabase.channel> | null = null;

    async function initialize() {
      setLoading(true);
      setError("");
      const { data: sessionData, error: sessionError } = await supabase!.auth.getSession();
      if (!active) return;
      if (sessionError) {
        setError(sessionError.message);
        setLoading(false);
        return;
      }
      if (!sessionData.session) {
        const { error: authError } = await supabase!.auth.signInAnonymously();
        if (!active) return;
        if (authError) {
          setError(authError.message);
          setLoading(false);
          return;
        }
      }

      const { data: authData } = await supabase!.auth.getUser();
      if (!active) return;
      if (!authData.user) {
        setError("Could not create a guest session.");
        setLoading(false);
        return;
      }
      setUserId(authData.user.id);

      const [taskResult, memberResult, labelResult, assigneeResult, taskLabelResult] = await Promise.all([
        supabase!.from("tasks").select("*").order("created_at", { ascending: false }),
        supabase!.from("team_members").select("id, name, color").order("name"),
        supabase!.from("labels").select("id, name, color").order("name"),
        supabase!.from("task_assignees").select("task_id, member_id"),
        supabase!.from("task_labels").select("task_id, label_id"),
      ]);

      if (!active) return;
      const loadError = taskResult.error ?? memberResult.error ?? labelResult.error ?? assigneeResult.error ?? taskLabelResult.error;
      if (loadError) setError(loadError.message);
      if (memberResult.data) setMembers(memberResult.data as TeamMember[]);
      if (labelResult.data) setLabels(labelResult.data as BoardLabel[]);
      if (taskResult.data) {
        const assigneesByTask = new Map<string, string[]>();
        const labelsByTask = new Map<string, string[]>();
        for (const assignment of assigneeResult.data ?? []) {
          assigneesByTask.set(assignment.task_id, [...(assigneesByTask.get(assignment.task_id) ?? []), assignment.member_id]);
        }
        for (const assignment of taskLabelResult.data ?? []) {
          labelsByTask.set(assignment.task_id, [...(labelsByTask.get(assignment.task_id) ?? []), assignment.label_id]);
        }
        setTasks((taskResult.data as Omit<Task, "assigneeIds" | "labelIds">[]).map((task) => ({
          ...task,
          assigneeIds: assigneesByTask.get(task.id) ?? [],
          labelIds: labelsByTask.get(task.id) ?? [],
        })));
      }
      setLoading(false);

      channel = supabase!.channel("task-board")
        .on("postgres_changes", { event: "*", schema: "public", table: "tasks" }, () => {
          if (!active) return;
          // Re-fetch so both owners and collaborators stay in sync live.
          refreshTasks();
        })
        .subscribe();
    }

    initialize().catch((initializeError: unknown) => {
      if (!active) return;
      setError(initializeError instanceof Error ? initializeError.message : "Failed to initialize the task board.");
      setLoading(false);
    });
    return () => {
      active = false;
      if (channel) supabase!.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    const taskId = detailTask?.id;
    if (!taskId || !supabase) return;
    let active = true;
    supabase
      .from("task_comments")
      .select("*")
      .eq("task_id", taskId)
      .order("created_at", { ascending: true })
      .then(({ data, error: commentLoadError }) => {
        if (!active) return;
        if (commentLoadError) setError(commentLoadError.message);
        else setComments((current) => [...current.filter((item) => item.task_id !== taskId), ...((data as Comment[]) ?? [])]);
      });
    supabase
      .from("task_activity")
      .select("*")
      .eq("task_id", taskId)
      .order("created_at", { ascending: false })
      .then(({ data, error: activityLoadError }) => {
        if (!active) return;
        if (activityLoadError) setError(activityLoadError.message);
        else setActivity((current) => [...current.filter((item) => item.task_id !== taskId), ...((data as Activity[]) ?? [])]);
      });
    return () => { active = false; };
  }, [detailTask?.id]);

  const filteredTasks = useMemo(() => {
    const term = search.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesSearch = !term || task.title.toLowerCase().includes(term) || task.description?.toLowerCase().includes(term);
      const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter;
      const matchesAssignee = assigneeFilter === "all" || task.assigneeIds.includes(assigneeFilter);
      const matchesLabel = labelFilter === "all" || task.labelIds.includes(labelFilter);
      return matchesSearch && matchesPriority && matchesAssignee && matchesLabel;
    });
  }, [tasks, search, priorityFilter, assigneeFilter, labelFilter]);

  const completedCount = tasks.filter((task) => task.status === "done").length;
  const overdueCount = tasks.filter((task) => {
    if (!todayKey || !task.due_date || task.status === "done") return false;
    return task.due_date < todayKey;
  }).length;
  const taskActivity = detailTask ? activity.filter((item) => item.task_id === detailTask.id) : [];
  const taskComments = detailTask ? comments.filter((item) => item.task_id === detailTask.id) : [];

  async function writeActivity(taskId: string, action: string, details: string) {
    if (!supabase) {
      const localActivity: Activity = { id: localId("activity"), task_id: taskId, action, details, created_at: new Date().toISOString() };
      setActivity((current) => [localActivity, ...current]);
      return;
    }
    const { data, error: activityError } = await supabase
      .from("task_activity")
      .insert({ task_id: taskId, action, details })
      .select("*")
      .single();
    if (activityError) setError(activityError.message);
    else if (data && detailTask?.id === taskId) setActivity((current) => [data as Activity, ...current]);
  }

  // ------------------------------------------------------------
  // Live task sharing by code
  // ------------------------------------------------------------

  // Re-fetch every task the signed-in user can see (own + shared) and
  // update the board. Known assignee/label relations are kept from state.
  async function refreshTasks() {
    if (!supabase) return;
    const { data: refreshed, error: refreshError } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: false });
    if (refreshError) {
      setError(refreshError.message);
      return;
    }
    if (refreshed) {
      setTasks((current) => refreshed.map((task) => ({
        ...(task as Omit<Task, "assigneeIds" | "labelIds">),
        assigneeIds: current.find((item) => item.id === task.id)?.assigneeIds ?? [],
        labelIds: current.find((item) => item.id === task.id)?.labelIds ?? [],
      })));
    }
  }

  // Create a share code for a task, or return the existing one.
  // Used by TaskDetailModal's "Share task" button.
  async function createShareCode(taskId: string): Promise<string | null> {
    if (!supabase) return generateShareCode(); // demo mode: just make one up
    if (!userId) {
      setError("Your guest session is unavailable. Refresh to try again.");
      return null;
    }

    // Reuse the code if this task has already been shared.
    const { data: existing, error: existingError } = await supabase
      .from("task_shares")
      .select("code")
      .eq("task_id", taskId)
      .limit(1);
    if (existingError) {
      setError(existingError.message);
      return null;
    }
    if (existing && existing.length > 0) return existing[0].code;

    // No code yet: insert a freshly generated one. If the random code is
    // already taken (unique violation), simply retry with a new code.
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const code = generateShareCode();
      const { data, error: insertError } = await supabase
        .from("task_shares")
        .insert({ task_id: taskId, code, created_by: userId })
        .select("code")
        .single();
      if (!insertError && data?.code) return data.code;
      if (insertError && insertError.code !== "23505") {
        setError(insertError.message);
        return null;
      }
    }
    setError("Could not create a share code. Please try again.");
    return null;
  }

  // Redeem a share code: the server (redeem_share_code SQL function) adds
  // the current user to task_collaborators, then we refresh the board so
  // the shared task appears immediately. Throws a readable Error on failure.
  async function redeemShareCode(code: string): Promise<string | null> {
    if (!supabase) throw new Error("Supabase is not configured.");
    const { data, error: redeemError } = await supabase.rpc("redeem_share_code", {
      input_code: code.trim(),
    });
    if (redeemError) throw new Error(redeemError.message);
    await refreshTasks();
    return (data as string) ?? null;
  }

  async function saveTaskRelations(taskId: string, assigneeIds: string[], labelIds: string[]): Promise<boolean> {
    if (!supabase) return true;
    const [deleteAssignees, deleteLabels] = await Promise.all([
      supabase.from("task_assignees").delete().eq("task_id", taskId),
      supabase.from("task_labels").delete().eq("task_id", taskId),
    ]);
    const relationError = deleteAssignees.error ?? deleteLabels.error;
    if (relationError) {
      setError(relationError.message);
      return false;
    }
    const inserts = await Promise.all([
      assigneeIds.length ? supabase.from("task_assignees").insert(assigneeIds.map((member_id) => ({ task_id: taskId, member_id }))) : Promise.resolve({ error: null }),
      labelIds.length ? supabase.from("task_labels").insert(labelIds.map((label_id) => ({ task_id: taskId, label_id }))) : Promise.resolve({ error: null }),
    ]);
    const insertError = inserts[0].error ?? inserts[1].error;
    if (insertError) {
      setError(insertError.message);
      return false;
    }
    return true;
  }

  async function saveTaskRelation(taskId: string, relation: "assignee" | "label", id: string, adding: boolean): Promise<boolean> {
    if (!supabase) return true;
    const table = relation === "assignee" ? "task_assignees" : "task_labels";
    const key = relation === "assignee" ? "member_id" : "label_id";
    const request = adding
      ? supabase.from(table).insert({ task_id: taskId, [key]: id })
      : supabase.from(table).delete().eq("task_id", taskId).eq(key, id);
    const { error: relationError } = await request;
    if (relationError) {
      setError(relationError.message);
      return false;
    }
    return true;
  }

  async function submitCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") ?? "").trim();
    if (!title) return;

    const draft = {
      title,
      description: String(form.get("description") ?? "").trim() || null,
      priority: String(form.get("priority") ?? "normal") as Priority,
      due_date: String(form.get("due_date") ?? "") || null,
      status: "todo" as Status,
      assigneeIds: createAssignees,
      labelIds: createLabels,
    };

    if (!supabase) {
      const created: Task = {
        id: localId("demo"),
        ...draft,
        user_id: "demo",
        created_at: new Date().toISOString(),
      };
      setTasks((current) => [created, ...current]);
      await writeActivity(created.id, "task_created", "Task created");
      setCreateOpen(false);
      setCreateAssignees([]);
      setCreateLabels([]);
      return;
    }

    if (!userId) {
      setError("Your guest session is unavailable. Refresh to try again.");
      return;
    }
    const { data, error: createError } = await supabase
      .from("tasks")
      .insert({
        title: draft.title,
        description: draft.description,
        priority: draft.priority,
        due_date: draft.due_date,
        status: draft.status,
        user_id: userId,
      })
      .select("*")
      .single();
    if (createError) setError(createError.message);
    else {
      const created: Task = { ...(data as Omit<Task, "assigneeIds" | "labelIds">), assigneeIds: createAssignees, labelIds: createLabels };
      setTasks((current) => [created, ...current]);
      await saveTaskRelations(created.id, created.assigneeIds, created.labelIds);
      setCreateOpen(false);
      setCreateAssignees([]);
      setCreateLabels([]);
      await writeActivity(created.id, "task_created", "Task created");
    }
  }

  async function moveTask(taskId: string, status: Status) {
    const task = tasks.find((item) => item.id === taskId);
    if (!task || task.status === status) return;
    setMovingTask(taskId);
    try {
      setTasks((current) => current.map((item) => item.id === taskId ? { ...item, status } : item));
      setDetailTask((current) => current?.id === taskId ? { ...current, status } : current);

      if (supabase) {
        const { error: updateError } = await supabase.from("tasks").update({ status }).eq("id", taskId);
        if (updateError) {
          setError(updateError.message);
          setTasks((current) => current.map((item) => item.id === taskId ? task : item));
          setDetailTask((current) => current?.id === taskId ? task : current);
          return;
        }
      }
      await writeActivity(taskId, "status_changed", `Moved from ${columns.find((column) => column.id === task.status)?.title} → ${columns.find((column) => column.id === status)?.title}`);
    } finally {
      setMovingTask(null);
    }
  }

  async function updateDetail(field: "title" | "description" | "priority" | "due_date" | "status", value: string) {
    if (!detailTask) return;
    const previousValue = detailTask[field] ?? "";
    if (previousValue === value) return;
    setUpdatingTask(detailTask.id);
    try {
      const updated = { ...detailTask, [field]: field === "priority" ? value as Priority : value || null } as Task;
      setDetailTask(updated);
      setTasks((current) => current.map((task) => task.id === updated.id ? updated : task));
      if (supabase) {
        const { error: updateError } = await supabase.from("tasks").update({ [field]: value || null }).eq("id", detailTask.id);
        if (updateError) {
          setError(updateError.message);
          return;
        }
      }
      await writeActivity(detailTask.id, "task_updated", `${field.replace("_", " ")} updated`);
    } finally {
      setUpdatingTask(null);
    }
  }

  async function saveDetailText(field: "title" | "description", value: string) {
    if (!detailTask) return;
    const previousValue = tasks.find((task) => task.id === detailTask.id)?.[field] ?? "";
    if (previousValue === value) return;
    setUpdatingTask(detailTask.id);
    try {
      setTasks((current) => current.map((task) => task.id === detailTask.id ? { ...task, [field]: value || null } : task));
      if (supabase) {
        const { error: updateError } = await supabase.from("tasks").update({ [field]: value || null }).eq("id", detailTask.id);
        if (updateError) {
          setError(updateError.message);
          return;
        }
      }
      await writeActivity(detailTask.id, "task_updated", `${field} updated`);
    } finally {
      setUpdatingTask(null);
    }
  }

  async function toggleTaskRelation(taskId: string, relation: "assignee" | "label", id: string) {
    const task = tasks.find((item) => item.id === taskId);
    if (!task) return;
    const property = relation === "assignee" ? "assigneeIds" : "labelIds";
    const currentIds = task[property];
    const nextIds = currentIds.includes(id) ? currentIds.filter((item) => item !== id) : [...currentIds, id];
    const updated = { ...task, [property]: nextIds };
    setTasks((current) => current.map((item) => item.id === taskId ? updated : item));
    setDetailTask((current) => current?.id === taskId ? updated : current);
    setTogglingRelation(`${taskId}-${relation}-${id}`);

    try {
      const saved = await saveTaskRelation(taskId, relation, id, nextIds.includes(id));
      if (!saved) {
        setTasks((current) => current.map((item) => item.id === taskId ? task : item));
        setDetailTask((current) => current?.id === taskId ? task : current);
        return;
      }
      const relatedName = relation === "assignee"
        ? members.find((member) => member.id === id)?.name
        : labels.find((label) => label.id === id)?.name;
      const added = nextIds.includes(id);
      await writeActivity(taskId, `${relation}_${added ? "added" : "removed"}`, `${added ? "Added" : "Removed"} ${relatedName ?? relation}`);
    } finally {
      setTogglingRelation(null);
    }
  }

  async function createMember(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const name = String(form.get("name") ?? "").trim();
    if (!name) return;
    const color = "#b7a5e8";
    setCreatingMember(true);
    try {
      if (!supabase) {
        setMembers((current) => [...current, { id: localId("member"), name, color }]);
        formElement.reset();
        return;
      }
      if (!userId) {
        setError("Your guest session is unavailable. Refresh to try again.");
        return;
      }
      const { data, error: memberError } = await supabase
        .from("team_members")
        .insert({ name, color, user_id: userId })
        .select("id, name, color")
        .single();
      if (memberError) setError(memberError.message);
      else {
        setMembers((current) => [...current, data as TeamMember]);
        formElement.reset();
      }
    } finally {
      setCreatingMember(false);
    }
  }

  async function createLabel(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const name = String(form.get("name") ?? "").trim();
    if (!name) return;
    const color = String(form.get("color") ?? "#8b83d8");
    setCreatingLabel(true);
    try {
      if (!supabase) {
        setLabels((current) => [...current, { id: localId("label"), name, color }]);
        formElement.reset();
        return;
      }
      if (!userId) {
        setError("Your guest session is unavailable. Refresh to try again.");
        return;
      }
      const { data, error: labelError } = await supabase
        .from("labels")
        .insert({ name, color, user_id: userId })
        .select("id, name, color")
        .single();
      if (labelError) setError(labelError.message);
      else {
        setLabels((current) => [...current, data as BoardLabel]);
        formElement.reset();
      }
    } finally {
      setCreatingLabel(false);
    }
  }

  async function deleteTask(taskId: string) {
    setDeletingTask(taskId);
    try {
      if (supabase) {
        const { error: deleteError } = await supabase.from("tasks").delete().eq("id", taskId);
        if (deleteError) {
          setError(deleteError.message);
          return;
        }
      }
      setTasks((current) => current.filter((task) => task.id !== taskId));
      setDetailTask((current) => current?.id === taskId ? null : current);
    } finally {
      setDeletingTask(null);
    }
  }

  async function submitComment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!detailTask || !newComment.trim()) return;
    const body = newComment.trim();
    setSubmittingComment(true);
    try {
      if (!supabase) {
        setComments((current) => [...current, { id: localId("comment"), task_id: detailTask.id, body, created_at: new Date().toISOString() }]);
        setNewComment("");
        await writeActivity(detailTask.id, "comment_added", "Comment added");
        return;
      }
      if (!userId) return;
      const { data, error: commentError } = await supabase
        .from("task_comments")
        .insert({ task_id: detailTask.id, user_id: userId, body })
        .select("*")
        .single();
      if (commentError) setError(commentError.message);
      else {
        setComments((current) => [...current, data as Comment]);
        setNewComment("");
        await writeActivity(detailTask.id, "comment_added", "Comment added");
      }
    } finally {
      setSubmittingComment(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f6f2] text-[#333333]">
      <Sidebar
        setTeamOpen={setTeamOpen}
        setLabelManagerOpen={setLabelManagerOpen}
        mobileNavOpen={mobileNavOpen}
        setMobileNavOpen={setMobileNavOpen}
        loading={loading}
      />
      {mobileNavOpen && <button aria-label="Close menu" className="fixed inset-0 z-30 bg-stone-900/20 lg:hidden" onClick={() => setMobileNavOpen(false)} />}

      <main className="lg:ml-55">
        <Header
          search={search}
          setSearch={setSearch}
          priorityFilter={priorityFilter}
          setPriorityFilter={setPriorityFilter}
          setCreateOpen={setCreateOpen}
          setJoinOpen={setJoinOpen}
          setMobileNavOpen={setMobileNavOpen}
          loading={loading}
        />

        <div className="px-4 py-5 lg:px-8">
          <FiltersBar
            search={search}
            setSearch={setSearch}
            assigneeFilter={assigneeFilter}
            setAssigneeFilter={setAssigneeFilter}
            labelFilter={labelFilter}
            setLabelFilter={setLabelFilter}
            members={members}
            labels={labels}
            setLabelManagerOpen={setLabelManagerOpen}
            loading={loading}
          />
          <StatsCards
            tasks={tasks}
            completedCount={completedCount}
            overdueCount={overdueCount}
            loading={loading}
          />

          <ErrorDisplay error={error} onDismiss={() => setError("")} />

          <Board
            columns={columns}
            filteredTasks={filteredTasks}
            draggedId={draggedId}
            setDraggedId={setDraggedId}
            moveTask={moveTask}
            setDetailTask={setDetailTask}
            setCreateOpen={setCreateOpen}
            todayKey={todayKey}
            labels={labels}
            members={members}
            loading={loading}
            movingTaskId={movingTask}
          />
        </div>
      </main>

      <CreateTaskModal
        open={createOpen}
        setOpen={setCreateOpen}
        members={members}
        labels={labels}
        createAssignees={createAssignees}
        setCreateAssignees={setCreateAssignees}
        createLabels={createLabels}
        setCreateLabels={setCreateLabels}
        onSubmit={submitCreate}
      />

      <TaskDetailModal
        task={detailTask}
        setDetailTask={setDetailTask}
        members={members}
        labels={labels}
        columns={columns}
        onUpdateDetail={updateDetail}
        onSaveDetailText={saveDetailText}
        onToggleTaskRelation={toggleTaskRelation}
        onDeleteTask={deleteTask}
        onCreateShareCode={createShareCode}
        taskActivity={taskActivity}
        taskComments={taskComments}
        newComment={newComment}
        setNewComment={setNewComment}
        onSubmitComment={submitComment}
        nowMs={nowMs}
        loading={loading}
        updatingTaskId={updatingTask}
        submittingComment={submittingComment}
        deletingTaskId={deletingTask}
        togglingRelationId={togglingRelation}
      />
      <TeamManagerModal
        open={teamOpen}
        setOpen={setTeamOpen}
        members={members}
        tasks={tasks}
        onCreateMember={createMember}
        creating={creatingMember}
      />

      <LabelManagerModal
        open={labelManagerOpen}
        setOpen={setLabelManagerOpen}
        labels={labels}
        onCreateLabel={createLabel}
        creating={creatingLabel}
      />

      <JoinTaskModal open={joinOpen} setOpen={setJoinOpen} onJoin={redeemShareCode} />
    </div>
  );
}
