"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Archive,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  LayoutGrid,
  Menu,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

type Status = "todo" | "in_progress" | "in_review" | "done";
type Priority = "low" | "normal" | "high";

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: Status;
  priority: Priority;
  due_date: string | null;
  user_id: string;
  created_at: string;
};

type Comment = {
  id: string;
  task_id: string;
  body: string;
  created_at: string;
};

type Activity = {
  id: string;
  task_id: string;
  action: string;
  details: string | null;
  created_at: string;
};

const columns: Array<{ id: Status; title: string; dot: string }> = [
  { id: "todo", title: "To Do", dot: "bg-slate-400" },
  { id: "in_progress", title: "In Progress", dot: "bg-blue-500" },
  { id: "in_review", title: "In Review", dot: "bg-violet-500" },
  { id: "done", title: "Done", dot: "bg-emerald-500" },
];

const demoTasks: Task[] = [
  { id: "demo-1", title: "Redesign onboarding flow", description: "Simplify the first-run experience and add a progress checklist.", status: "todo", priority: "high", due_date: "2026-12-31", user_id: "demo", created_at: "2026-12-27T09:00:00Z" },
  { id: "demo-2", title: "Write launch announcement", description: "Prepare the first release announcement for the team.", status: "todo", priority: "normal", due_date: "2027-01-05", user_id: "demo", created_at: "2026-12-27T10:00:00Z" },
  { id: "demo-3", title: "Build analytics dashboard", description: "Create the overview cards and activity chart.", status: "in_progress", priority: "high", due_date: "2026-12-30", user_id: "demo", created_at: "2026-12-26T09:00:00Z" },
  { id: "demo-4", title: "Mobile navigation QA", description: "Test navigation and drawers across supported breakpoints.", status: "in_review", priority: "normal", due_date: "2027-01-02", user_id: "demo", created_at: "2026-12-25T09:00:00Z" },
  { id: "demo-5", title: "Set up design tokens", description: "Document spacing, radius, and typography conventions.", status: "done", priority: "low", due_date: null, user_id: "demo", created_at: "2026-12-20T09:00:00Z" },
];

const priorityStyles: Record<Priority, string> = {
  low: "bg-slate-100 text-slate-600",
  normal: "bg-amber-50 text-amber-700",
  high: "bg-rose-50 text-rose-700",
};

function formatDueDate(value: string | null) {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00`);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function dueTone(value: string | null, todayKey: string) {
  if (!value || !todayKey) return "text-slate-500 bg-slate-50";
  const today = new Date(`${todayKey}T00:00:00`);
  const due = new Date(`${value}T00:00:00`);
  const days = Math.ceil((due.getTime() - today.getTime()) / 86400000);
  if (days < 0) return "text-rose-600 bg-rose-50";
  if (days <= 3) return "text-amber-700 bg-amber-50";
  return "text-slate-500 bg-slate-50";
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>(isSupabaseConfigured ? [] : demoTasks);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<"all" | Priority>("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [detailTask, setDetailTask] = useState<Task | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [newComment, setNewComment] = useState("");
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [todayKey, setTodayKey] = useState("");

  useEffect(() => {
    setTodayKey(new Date().toISOString().slice(0, 10));
  }, []);

  useEffect(() => {
    if (!supabase) return;

    let channel: ReturnType<typeof supabase.channel> | null = null;

    async function initialize() {
      setLoading(true);
      setError("");
      const { data: sessionData } = await supabase!.auth.getSession();
      if (!sessionData.session) {
        const { error: authError } = await supabase!.auth.signInAnonymously();
        if (authError) {
          setError(authError.message);
          setLoading(false);
          return;
        }
      }

      const { data: authData } = await supabase!.auth.getUser();
      if (!authData.user) {
        setError("Could not create a guest session.");
        setLoading(false);
        return;
      }

      const { data, error: taskError } = await supabase!
        .from("tasks")
        .select("*")
        .order("created_at", { ascending: false });

      if (taskError) setError(taskError.message);
      else setTasks((data as Task[]) ?? []);
      setLoading(false);

      channel = supabase!.channel("task-board")
        .on("postgres_changes", { event: "*", schema: "public", table: "tasks" }, () => {
          supabase!.from("tasks").select("*").order("created_at", { ascending: false }).then(({ data: refreshed }) => {
            if (refreshed) setTasks(refreshed as Task[]);
          });
        })
        .subscribe();
    }

    initialize();
    return () => {
      if (channel) supabase!.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (!detailTask || !supabase) return;
    supabase
      .from("task_comments")
      .select("*")
      .eq("task_id", detailTask.id)
      .order("created_at", { ascending: true })
      .then(({ data }) => setComments((data as Comment[]) ?? []));
    supabase
      .from("task_activity")
      .select("*")
      .eq("task_id", detailTask.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => setActivity((data as Activity[]) ?? []));
  }, [detailTask]);

  const filteredTasks = useMemo(() => {
    const term = search.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesSearch = !term || task.title.toLowerCase().includes(term) || task.description?.toLowerCase().includes(term);
      const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter;
      return matchesSearch && matchesPriority;
    });
  }, [tasks, search, priorityFilter]);

  const completedCount = tasks.filter((task) => task.status === "done").length;
  const overdueCount = tasks.filter((task) => {
    if (!todayKey || !task.due_date || task.status === "done") return false;
    return task.due_date < todayKey;
  }).length;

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
    };

    if (!supabase) {
      setTasks((current) => [{
        id: `demo-${Date.now()}`,
        ...draft,
        user_id: "demo",
        created_at: new Date().toISOString(),
      }, ...current]);
      setCreateOpen(false);
      return;
    }

    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) {
      setError("Your guest session is unavailable. Refresh to try again.");
      return;
    }
    const { data, error: createError } = await supabase
      .from("tasks")
      .insert({ ...draft, user_id: auth.user.id })
      .select("*")
      .single();
    if (createError) setError(createError.message);
    else {
      setTasks((current) => [data as Task, ...current]);
      setCreateOpen(false);
    }
  }

  async function moveTask(taskId: string, status: Status) {
    const task = tasks.find((item) => item.id === taskId);
    if (!task || task.status === status) return;
    setTasks((current) => current.map((item) => item.id === taskId ? { ...item, status } : item));
    setDetailTask((current) => current?.id === taskId ? { ...current, status } : current);

    if (!supabase) return;
    const { error: updateError } = await supabase.from("tasks").update({ status }).eq("id", taskId);
    if (updateError) {
      setError(updateError.message);
      setTasks((current) => current.map((item) => item.id === taskId ? task : item));
      return;
    }
    await supabase.from("task_activity").insert({
      task_id: taskId,
      action: "status_changed",
      details: `${columns.find((column) => column.id === task.status)?.title} → ${columns.find((column) => column.id === status)?.title}`,
    });
  }

  async function updateDetail(field: "title" | "description" | "priority" | "due_date", value: string) {
    if (!detailTask) return;
    const updated = { ...detailTask, [field]: field === "priority" ? value as Priority : value || null } as Task;
    setDetailTask(updated);
    setTasks((current) => current.map((task) => task.id === updated.id ? updated : task));
    if (!supabase) return;
    const { error: updateError } = await supabase.from("tasks").update({ [field]: value || null }).eq("id", detailTask.id);
    if (updateError) setError(updateError.message);
  }

  async function deleteTask(taskId: string) {
    setTasks((current) => current.filter((task) => task.id !== taskId));
    setDetailTask(null);
    if (!supabase) return;
    const { error: deleteError } = await supabase.from("tasks").delete().eq("id", taskId);
    if (deleteError) setError(deleteError.message);
  }

  async function submitComment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!detailTask || !newComment.trim()) return;
    const body = newComment.trim();

    if (!supabase) {
      setComments((current) => [...current, { id: `comment-${Date.now()}`, task_id: detailTask.id, body, created_at: new Date().toISOString() }]);
      setNewComment("");
      return;
    }
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return;
    const { data, error: commentError } = await supabase
      .from("task_comments")
      .insert({ task_id: detailTask.id, user_id: auth.user.id, body })
      .select("*")
      .single();
    if (commentError) setError(commentError.message);
    else {
      setComments((current) => [...current, data as Comment]);
      setNewComment("");
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-[#252735]">
      <aside className={`fixed inset-y-0 left-0 z-40 w-[220px] border-r border-[#eceef3] bg-white px-3 py-4 transition-transform lg:translate-x-0 ${mobileNavOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="mb-6 flex h-9 items-center px-2">
          <div className="mr-2 grid h-8 w-8 place-items-center rounded-lg bg-[#635bff] text-sm font-bold text-white">NP</div>
          <span className="font-semibold tracking-tight">Next Play</span>
          <ChevronDown className="ml-auto h-4 w-4 text-slate-400" />
        </div>
        <nav className="space-y-1">
          <button className="flex h-10 w-full items-center rounded-lg bg-[#f0efff] px-3 text-sm font-medium text-[#6259da]">
            <LayoutGrid className="mr-3 h-4 w-4" /> My Board
          </button>
          <button className="flex h-10 w-full items-center rounded-lg px-3 text-sm text-slate-500 hover:bg-slate-50">
            <Users className="mr-3 h-4 w-4" /> Team
          </button>
          <button className="flex h-10 w-full items-center rounded-lg px-3 text-sm text-slate-500 hover:bg-slate-50">
            <Archive className="mr-3 h-4 w-4" /> Archive
          </button>
        </nav>
        <div className="absolute bottom-4 left-3 right-3">
          <button className="flex h-10 w-full items-center rounded-lg px-3 text-sm text-slate-500 hover:bg-slate-50">
            <Settings className="mr-3 h-4 w-4" /> Settings
          </button>
          <div className="mt-3 flex items-center border-t border-slate-100 px-2 pt-4">
            <div className="grid h-8 w-8 place-items-center rounded-full bg-[#dde8ff] text-xs font-semibold text-[#60789d]">G</div>
            <div className="ml-2 min-w-0">
              <p className="text-xs font-semibold">Guest User</p>
              <p className="text-[10px] text-slate-400">Personal workspace</p>
            </div>
            <MoreHorizontal className="ml-auto h-4 w-4 text-slate-400" />
          </div>
        </div>
      </aside>
      {mobileNavOpen && <button aria-label="Close menu" className="fixed inset-0 z-30 bg-slate-900/20 lg:hidden" onClick={() => setMobileNavOpen(false)} />}

      <main className="lg:ml-[220px]">
        <header className="flex h-[72px] items-center border-b border-[#eceef3] bg-white px-4 lg:px-8">
          <button className="mr-3 grid h-9 w-9 place-items-center rounded-lg border border-slate-200 lg:hidden" onClick={() => setMobileNavOpen(true)} aria-label="Open menu">
            <Menu className="h-4 w-4" />
          </button>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-slate-400">Workspace</p>
            <h1 className="mt-0.5 text-lg font-semibold">My Board</h1>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="hidden items-center rounded-lg border border-slate-200 bg-white px-3 md:flex">
              <Search className="h-4 w-4 text-slate-400" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tasks..." className="h-9 w-44 bg-transparent px-2 text-sm outline-none placeholder:text-slate-400" />
            </div>
            <select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value as "all" | Priority)} className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-600 outline-none">
              <option value="all">All priorities</option>
              <option value="high">High</option>
              <option value="normal">Normal</option>
              <option value="low">Low</option>
            </select>
            <button onClick={() => setCreateOpen(true)} className="flex h-9 items-center rounded-lg bg-[#6259da] px-3 text-sm font-medium text-white shadow-sm shadow-indigo-200 hover:bg-[#554bcf]">
              <Plus className="mr-1.5 h-4 w-4" /> <span className="hidden sm:inline">New task</span>
            </button>
          </div>
        </header>

        <div className="px-4 py-5 lg:px-8">
          <div className="mb-5 grid grid-cols-3 gap-2 md:max-w-[520px]">
            <div className="rounded-xl border border-[#eaecf2] bg-white px-3 py-2.5">
              <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">Total tasks</p>
              <p className="mt-1 text-xl font-semibold">{tasks.length}</p>
            </div>
            <div className="rounded-xl border border-[#eaecf2] bg-white px-3 py-2.5">
              <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">Completed</p>
              <p className="mt-1 text-xl font-semibold text-emerald-600">{completedCount}</p>
            </div>
            <div className="rounded-xl border border-[#eaecf2] bg-white px-3 py-2.5">
              <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">Overdue</p>
              <p className="mt-1 text-xl font-semibold text-rose-600">{overdueCount}</p>
            </div>
          </div>

          {error && (
            <div className="mb-4 flex items-center justify-between rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              <span>{error}</span>
              <button onClick={() => setError("")} aria-label="Dismiss error"><X className="h-4 w-4" /></button>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              {columns.map((column) => (
                <div key={column.id} className="h-[320px] animate-pulse rounded-xl border border-slate-100 bg-slate-100/60" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              {columns.map((column) => {
                const columnTasks = filteredTasks.filter((task) => task.status === column.id);
                return (
                  <section
                    key={column.id}
                    className="min-h-[420px] rounded-xl border border-[#ebedf3] bg-[#f1f3f8]/70 p-2.5"
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => {
                      event.preventDefault();
                      if (draggedId) moveTask(draggedId, column.id);
                      setDraggedId(null);
                    }}
                  >
                    <div className="mb-2.5 flex h-9 items-center px-1">
                      <span className={`mr-2 h-2 w-2 rounded-full ${column.dot}`} />
                      <h2 className="text-sm font-semibold">{column.title}</h2>
                      <span className="ml-2 rounded-md bg-white px-1.5 py-0.5 text-[11px] font-medium text-slate-400">{columnTasks.length}</span>
                      <button onClick={() => setCreateOpen(true)} className="ml-auto grid h-7 w-7 place-items-center rounded-md text-slate-400 hover:bg-white hover:text-slate-700" aria-label={`Add to ${column.title}`}>
                        <Plus className="h-4 w-4" />
                      </button>
                      <button className="ml-1 grid h-7 w-7 place-items-center rounded-md text-slate-400 hover:bg-white" aria-label={`${column.title} options`}>
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="space-y-2">
                      {columnTasks.map((task) => (
                        <article
                          key={task.id}
                          draggable
                          onDragStart={() => setDraggedId(task.id)}
                          onDragEnd={() => setDraggedId(null)}
                          onClick={() => setDetailTask(task)}
                          className="group cursor-pointer rounded-lg border border-[#e7e9ef] bg-white p-3 shadow-[0_1px_2px_rgba(30,35,66,0.03)] transition hover:-translate-y-0.5 hover:border-[#dfe1e9] hover:shadow-[0_8px_20px_rgba(30,35,66,0.08)]"
                        >
                          <div className="mb-2 flex items-center">
                            <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold capitalize ${priorityStyles[task.priority]}`}>{task.priority}</span>
                            <button className="ml-auto grid h-6 w-6 place-items-center rounded text-slate-300 opacity-0 hover:bg-slate-50 group-hover:opacity-100" aria-label="Task options">
                              <MoreHorizontal className="h-4 w-4" />
                            </button>
                          </div>
                          <h3 className="text-[13px] font-semibold leading-5 text-[#303243]">{task.title}</h3>
                          {task.description && <p className="mt-1.5 line-clamp-2 text-[11px] leading-4 text-slate-400">{task.description}</p>}
                          <div className="mt-3 flex items-center">
                            {task.due_date ? (
                              <span className={`flex items-center rounded px-1.5 py-1 text-[10px] font-medium ${dueTone(task.due_date, todayKey)}`}>
                                <CalendarDays className="mr-1 h-3 w-3" /> {formatDueDate(task.due_date)}
                              </span>
                            ) : (
                              <span className="h-[22px]" />
                            )}
                            <div className="ml-auto grid h-6 w-6 place-items-center rounded-full bg-[#e9e3ff] text-[9px] font-bold text-[#7563bd]">G</div>
                          </div>
                        </article>
                      ))}
                      {columnTasks.length === 0 && (
                        <button onClick={() => setCreateOpen(true)} className="flex h-24 w-full flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 text-xs text-slate-400 hover:border-[#cbc8ef] hover:bg-white/60">
                          <Plus className="mb-1 h-4 w-4" /> Add task
                        </button>
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/25 backdrop-blur-[2px] sm:items-center">
          <button className="absolute inset-0" aria-label="Close create task" onClick={() => setCreateOpen(false)} />
          <form onSubmit={submitCreate} className="relative w-full rounded-t-2xl bg-white p-5 shadow-2xl sm:w-[440px] sm:rounded-2xl">
            <div className="mb-5 flex items-center">
              <h2 className="text-base font-semibold">Create new task</h2>
              <button type="button" onClick={() => setCreateOpen(false)} className="ml-auto grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100"><X className="h-4 w-4" /></button>
            </div>
            <label className="block text-xs font-medium text-slate-600">Task title
              <input name="title" required autoFocus placeholder="What needs to be done?" className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#7770de] focus:ring-2 focus:ring-[#7770de]/10" />
            </label>
            <label className="mt-4 block text-xs font-medium text-slate-600">Description
              <textarea name="description" rows={3} placeholder="Add context or a short brief..." className="mt-1.5 w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#7770de] focus:ring-2 focus:ring-[#7770de]/10" />
            </label>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <label className="text-xs font-medium text-slate-600">Priority
                <select name="priority" defaultValue="normal" className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none">
                  <option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option>
                </select>
              </label>
              <label className="text-xs font-medium text-slate-600">Due date
                <input name="due_date" type="date" className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none" />
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setCreateOpen(false)} className="h-10 rounded-lg px-4 text-sm font-medium text-slate-500 hover:bg-slate-50">Cancel</button>
              <button type="submit" className="h-10 rounded-lg bg-[#6259da] px-4 text-sm font-medium text-white hover:bg-[#554bcf]">Create task</button>
            </div>
          </form>
        </div>
      )}

      {detailTask && (
        <div className="fixed inset-0 z-50">
          <button className="absolute inset-0 bg-slate-900/20 backdrop-blur-[1px]" aria-label="Close task details" onClick={() => setDetailTask(null)} />
          <aside className="absolute inset-y-0 right-0 w-full overflow-y-auto bg-white shadow-2xl sm:w-[420px]">
            <div className="sticky top-0 z-10 flex h-[64px] items-center border-b border-slate-100 bg-white px-5">
              <span className={`mr-2 h-2 w-2 rounded-full ${columns.find((column) => column.id === detailTask.status)?.dot}`} />
              <select value={detailTask.status} onChange={(event) => moveTask(detailTask.id, event.target.value as Status)} className="border-0 bg-transparent text-xs font-semibold text-slate-600 outline-none">
                {columns.map((column) => <option key={column.id} value={column.id}>{column.title}</option>)}
              </select>
              <button onClick={() => setDetailTask(null)} className="ml-auto grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100"><X className="h-4 w-4" /></button>
            </div>
            <div className="px-5 py-5">
              <input value={detailTask.title} onChange={(event) => updateDetail("title", event.target.value)} className="w-full border-0 text-xl font-semibold tracking-tight outline-none" />
              <div className="mt-5 grid grid-cols-2 gap-3">
                <label className="text-xs font-medium text-slate-500">Priority
                  <select value={detailTask.priority} onChange={(event) => updateDetail("priority", event.target.value)} className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 px-2 text-sm text-slate-700">
                    <option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option>
                  </select>
                </label>
                <label className="text-xs font-medium text-slate-500">Due date
                  <input type="date" value={detailTask.due_date ?? ""} onChange={(event) => updateDetail("due_date", event.target.value)} className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 px-2 text-sm text-slate-700" />
                </label>
              </div>
              <label className="mt-5 block text-xs font-medium text-slate-500">Description
                <textarea value={detailTask.description ?? ""} onChange={(event) => updateDetail("description", event.target.value)} rows={5} placeholder="Add a description..." className="mt-1.5 w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-sm leading-6 outline-none focus:border-[#7770de]" />
              </label>

              <div className="mt-6">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">Activity</h3>
                {activity.length === 0 ? <p className="text-xs text-slate-400">No recorded changes yet.</p> : (
                  <div className="space-y-2">
                    {activity.slice(0, 4).map((item) => (
                      <div key={item.id} className="flex gap-2 text-xs">
                        <Clock3 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <p className="text-slate-500">{item.details ?? item.action}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-6">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">Comments</h3>
                <div className="space-y-3">
                  {comments.map((comment) => (
                    <div key={comment.id} className="flex gap-2.5">
                      <div className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#e9e3ff] text-[9px] font-bold text-[#7563bd]">G</div>
                      <div className="flex-1 rounded-lg bg-slate-50 px-3 py-2">
                        <p className="text-xs leading-5 text-slate-600">{comment.body}</p>
                        <p className="mt-1 text-[10px] text-slate-400">{new Date(comment.created_at).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <form onSubmit={submitComment} className="mt-3 flex gap-2">
                  <input value={newComment} onChange={(event) => setNewComment(event.target.value)} placeholder="Write a comment..." className="h-10 flex-1 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#7770de]" />
                  <button type="submit" className="grid h-10 w-10 place-items-center rounded-lg bg-[#6259da] text-white"><Check className="h-4 w-4" /></button>
                </form>
              </div>

              <button onClick={() => deleteTask(detailTask.id)} className="mt-8 flex h-9 items-center rounded-lg px-2 text-xs font-medium text-rose-500 hover:bg-rose-50">
                <Trash2 className="mr-2 h-4 w-4" /> Delete task
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
