create extension if not exists "pgcrypto";

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  status text not null default 'todo'
    check (status in ('todo', 'in_progress', 'in_review', 'done')),
  priority text not null default 'normal'
    check (priority in ('low', 'normal', 'high')),
  due_date date,
  user_id uuid not null default auth.uid()
    references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.task_comments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  user_id uuid not null default auth.uid()
    references auth.users(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  color text not null default '#b7a5e8',
  user_id uuid not null default auth.uid()
    references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.labels (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  color text not null default '#8b83d8',
  user_id uuid not null default auth.uid()
    references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create unique index if not exists labels_user_name_unique
  on public.labels (user_id, lower(name));

create table if not exists public.task_assignees (
  task_id uuid not null references public.tasks(id) on delete cascade,
  member_id uuid not null references public.team_members(id) on delete cascade,
  user_id uuid not null default auth.uid()
    references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (task_id, member_id)
);

create table if not exists public.task_labels (
  task_id uuid not null references public.tasks(id) on delete cascade,
  label_id uuid not null references public.labels(id) on delete cascade,
  user_id uuid not null default auth.uid()
    references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (task_id, label_id)
);

create table if not exists public.task_activity (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  user_id uuid not null default auth.uid()
    references auth.users(id) on delete cascade,
  action text not null,
  details text,
  created_at timestamptz not null default now()
);

alter table public.tasks enable row level security;
alter table public.task_comments enable row level security;
alter table public.task_activity enable row level security;
alter table public.team_members enable row level security;
alter table public.labels enable row level security;
alter table public.task_assignees enable row level security;
alter table public.task_labels enable row level security;

drop policy if exists "Users can read own tasks" on public.tasks;
drop policy if exists "Users can create own tasks" on public.tasks;
drop policy if exists "Users can update own tasks" on public.tasks;
drop policy if exists "Users can delete own tasks" on public.tasks;
create policy "Users can read own tasks" on public.tasks
  for select using (auth.uid() = user_id);
create policy "Users can create own tasks" on public.tasks
  for insert with check (auth.uid() = user_id);
create policy "Users can update own tasks" on public.tasks
  for update using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
create policy "Users can delete own tasks" on public.tasks
  for delete using (auth.uid() = user_id);

drop policy if exists "Users can read own team members" on public.team_members;
drop policy if exists "Users can create own team members" on public.team_members;
drop policy if exists "Users can delete own team members" on public.team_members;
create policy "Users can read own team members" on public.team_members
  for select using (auth.uid() = user_id);
create policy "Users can create own team members" on public.team_members
  for insert with check (auth.uid() = user_id);
create policy "Users can delete own team members" on public.team_members
  for delete using (auth.uid() = user_id);

drop policy if exists "Users can read own labels" on public.labels;
drop policy if exists "Users can create own labels" on public.labels;
drop policy if exists "Users can delete own labels" on public.labels;
create policy "Users can read own labels" on public.labels
  for select using (auth.uid() = user_id);
create policy "Users can create own labels" on public.labels
  for insert with check (auth.uid() = user_id);
create policy "Users can delete own labels" on public.labels
  for delete using (auth.uid() = user_id);

drop policy if exists "Users can read own task assignees" on public.task_assignees;
drop policy if exists "Users can assign own team members" on public.task_assignees;
drop policy if exists "Users can remove own task assignees" on public.task_assignees;
create policy "Users can read own task assignees" on public.task_assignees
  for select using (
    auth.uid() = user_id and
    exists (select 1 from public.tasks t
            where t.id = task_id and t.user_id = auth.uid())
  );
create policy "Users can assign own team members" on public.task_assignees
  for insert with check (
    auth.uid() = user_id and
    exists (select 1 from public.tasks t
            where t.id = task_id and t.user_id = auth.uid()) and
    exists (select 1 from public.team_members m
            where m.id = member_id and m.user_id = auth.uid())
  );
create policy "Users can remove own task assignees" on public.task_assignees
  for delete using (
    auth.uid() = user_id and
    exists (select 1 from public.tasks t
            where t.id = task_id and t.user_id = auth.uid())
  );

drop policy if exists "Users can read own task labels" on public.task_labels;
drop policy if exists "Users can label own tasks" on public.task_labels;
drop policy if exists "Users can remove own task labels" on public.task_labels;
create policy "Users can read own task labels" on public.task_labels
  for select using (
    auth.uid() = user_id and
    exists (select 1 from public.tasks t
            where t.id = task_id and t.user_id = auth.uid())
  );
create policy "Users can label own tasks" on public.task_labels
  for insert with check (
    auth.uid() = user_id and
    exists (select 1 from public.tasks t
            where t.id = task_id and t.user_id = auth.uid()) and
    exists (select 1 from public.labels l
            where l.id = label_id and l.user_id = auth.uid())
  );
create policy "Users can remove own task labels" on public.task_labels
  for delete using (
    auth.uid() = user_id and
    exists (select 1 from public.tasks t
            where t.id = task_id and t.user_id = auth.uid())
  );

drop policy if exists "Users can read own task comments" on public.task_comments;
drop policy if exists "Users can create own task comments" on public.task_comments;
create policy "Users can read own task comments" on public.task_comments
  for select using (
    exists (select 1 from public.tasks t
            where t.id = task_id and t.user_id = auth.uid())
  );
create policy "Users can create own task comments" on public.task_comments
  for insert with check (
    auth.uid() = user_id and
    exists (select 1 from public.tasks t
            where t.id = task_id and t.user_id = auth.uid())
  );

drop policy if exists "Users can read own task activity" on public.task_activity;
drop policy if exists "Users can create own task activity" on public.task_activity;
create policy "Users can read own task activity" on public.task_activity
  for select using (
    exists (select 1 from public.tasks t
            where t.id = task_id and t.user_id = auth.uid())
  );
create policy "Users can create own task activity" on public.task_activity
  for insert with check (
    auth.uid() = user_id and
    exists (select 1 from public.tasks t
            where t.id = task_id and t.user_id = auth.uid())
  );

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_tasks_updated_at on public.tasks;
create trigger set_tasks_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();
