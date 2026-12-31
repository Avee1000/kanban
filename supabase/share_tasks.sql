-- ============================================================
-- Live task sharing by code
-- ------------------------------------------------------------
-- Adds:
--   * task_shares         -> share codes created by task owners
--   * task_collaborators  -> users who joined a task via a code
--   * redeem_share_code() -> SECURITY DEFINER function that adds
--     the current (anonymous guest) user as a collaborator
-- Also updates RLS so owners AND collaborators can read/update
-- shared tasks, comments and activity.
--
-- Run this in Supabase Dashboard -> SQL Editor AFTER schema.sql.
-- It is idempotent: safe to run more than once.
-- ============================================================

-- 1) Tables ----------------------------------------------------

-- One share code per shared task (e.g. "K4P92M"), created by the owner.
create table if not exists public.task_shares (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  code text not null unique,
  created_by uuid not null default auth.uid()
    references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Users who redeemed a share code for a task.
create table if not exists public.task_collaborators (
  task_id uuid not null references public.tasks(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (task_id, user_id)
);

-- Small indexes to keep the RLS sub-queries fast.
create index if not exists task_shares_task_id_idx on public.task_shares (task_id);
create index if not exists task_collaborators_user_id_idx on public.task_collaborators (user_id);

alter table public.task_shares enable row level security;
alter table public.task_collaborators enable row level security;

-- 2) tasks: owners keep full control, collaborators can read + update

drop policy if exists "Users can read own tasks" on public.tasks;
drop policy if exists "Users can create own tasks" on public.tasks;
drop policy if exists "Users can update own tasks" on public.tasks;
drop policy if exists "Users can delete own tasks" on public.tasks;

create policy "Users can read own and shared tasks" on public.tasks
  for select using (
    auth.uid() = tasks.user_id
    or exists (
      select 1 from public.task_collaborators c
      where c.task_id = tasks.id and c.user_id = auth.uid()
    )
  );

create policy "Users can create own tasks" on public.tasks
  for insert with check (auth.uid() = user_id);

create policy "Users can update own and shared tasks" on public.tasks
  for update using (
    auth.uid() = tasks.user_id
    or exists (
      select 1 from public.task_collaborators c
      where c.task_id = tasks.id and c.user_id = auth.uid()
    )
  )
  with check (
    auth.uid() = tasks.user_id
    or exists (
      select 1 from public.task_collaborators c
      where c.task_id = tasks.id and c.user_id = auth.uid()
    )
  );

create policy "Users can delete own tasks" on public.tasks
  for delete using (auth.uid() = tasks.user_id);

-- 3) comments + activity: readable and writable by owners and collaborators

drop policy if exists "Users can read own task comments" on public.task_comments;
drop policy if exists "Users can create own task comments" on public.task_comments;

create policy "Users can read comments on own and shared tasks" on public.task_comments
  for select using (
    exists (select 1 from public.tasks t
            where t.id = task_comments.task_id and t.user_id = auth.uid())
    or exists (select 1 from public.task_collaborators c
                where c.task_id = task_comments.task_id and c.user_id = auth.uid())
  );

create policy "Users can comment on own and shared tasks" on public.task_comments
  for insert with check (
    auth.uid() = task_comments.user_id
    and (
      exists (select 1 from public.tasks t
              where t.id = task_comments.task_id and t.user_id = auth.uid())
      or exists (select 1 from public.task_collaborators c
                  where c.task_id = task_comments.task_id and c.user_id = auth.uid())
    )
  );

drop policy if exists "Users can read own task activity" on public.task_activity;
drop policy if exists "Users can create own task activity" on public.task_activity;

create policy "Users can read activity on own and shared tasks" on public.task_activity
  for select using (
    exists (select 1 from public.tasks t
            where t.id = task_activity.task_id and t.user_id = auth.uid())
    or exists (select 1 from public.task_collaborators c
                where c.task_id = task_activity.task_id and c.user_id = auth.uid())
  );

create policy "Users can add activity on own and shared tasks" on public.task_activity
  for insert with check (
    auth.uid() = task_activity.user_id
    and (
      exists (select 1 from public.tasks t
              where t.id = task_activity.task_id and t.user_id = auth.uid())
      or exists (select 1 from public.task_collaborators c
                  where c.task_id = task_activity.task_id and c.user_id = auth.uid())
    )
  );

-- 4) task_shares: owners manage shares for their own tasks

drop policy if exists "Owners can read task shares" on public.task_shares;
drop policy if exists "Owners can create task shares" on public.task_shares;
drop policy if exists "Owners can delete task shares" on public.task_shares;

create policy "Owners can read task shares" on public.task_shares
  for select using (
    exists (select 1 from public.tasks t
            where t.id = task_shares.task_id and t.user_id = auth.uid())
  );

create policy "Owners can create task shares" on public.task_shares
  for insert with check (
    auth.uid() = task_shares.created_by
    and exists (select 1 from public.tasks t
                where t.id = task_shares.task_id and t.user_id = auth.uid())
  );

create policy "Owners can delete task shares" on public.task_shares
  for delete using (
    exists (select 1 from public.tasks t
            where t.id = task_shares.task_id and t.user_id = auth.uid())
  );

-- 5) task_collaborators: users can see which tasks they joined.
-- (Inserts happen only through redeem_share_code(), which bypasses RLS.)

drop policy if exists "Users can see their collaborations" on public.task_collaborators;
create policy "Users can see their collaborations" on public.task_collaborators
  for select using (auth.uid() = task_collaborators.user_id);

-- 6) redeem_share_code(): called by any signed-in guest user with a share code.
--    SECURITY DEFINER lets the function insert into task_collaborators even
--    though users cannot insert into that table directly through the API.

create or replace function public.redeem_share_code(input_code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  found_task_id uuid;
begin
  -- A signed-in (anonymous guest) session is required.
  if auth.uid() is null then
    raise exception 'You need a guest session to redeem a share code.';
  end if;

  -- Look up the code. Codes are stored uppercase; the input is
  -- trimmed and uppercased so "k4p92m" works just like "K4P92M".
  select ts.task_id into found_task_id
  from public.task_shares ts
  where ts.code = upper(trim(input_code))
  limit 1;

  if found_task_id is null then
    raise exception 'Invalid share code.';
  end if;

  -- Join the task. ON CONFLICT makes redeeming the same code twice harmless.
  insert into public.task_collaborators (task_id, user_id)
  values (found_task_id, auth.uid())
  on conflict do nothing;

  return found_task_id;
end;
$$;

-- Only signed-in users may call the function (not the raw anon key).
revoke execute on function public.redeem_share_code(text) from anon, public;
grant execute on function public.redeem_share_code(text) to authenticated;
