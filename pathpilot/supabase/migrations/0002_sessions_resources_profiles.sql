-- Additive migration (safe to run after 0001).

alter table public.learning_paths add column if not exists target_date date;
alter table public.milestones add column if not exists completed_at timestamptz;

create or replace function public.set_completed_at() returns trigger
language plpgsql as $$
begin
  if new.status = 'done' and (tg_op = 'INSERT' or old.status is distinct from 'done') then
    new.completed_at := now();
  elsif new.status <> 'done' then
    new.completed_at := null;
  end if;
  return new;
end $$;

drop trigger if exists milestones_completed_at on public.milestones;
create trigger milestones_completed_at before insert or update on public.milestones
  for each row execute function public.set_completed_at();

create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  path_id uuid references public.learning_paths(id) on delete set null,
  minutes integer not null check (minutes between 1 and 1440),
  started_at timestamptz not null default now(),
  note text,
  created_at timestamptz not null default now()
);
create index if not exists study_sessions_user_started on public.study_sessions (user_id, started_at desc);

create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  path_id uuid references public.learning_paths(id) on delete set null,
  title text not null check (char_length(title) >= 2),
  url text not null check (url ~* '^https?://'),
  kind text not null default 'article' check (kind in ('article','video','book','course','other')),
  done boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists resources_user_created on public.resources (user_id, created_at desc);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  daily_goal_minutes integer not null default 60 check (daily_goal_minutes between 5 and 1440),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- backfill profiles for users that already exist
insert into public.profiles (id, display_name)
select id, split_part(email, '@', 1) from auth.users on conflict (id) do nothing;

alter table public.study_sessions enable row level security;
alter table public.resources enable row level security;
alter table public.profiles enable row level security;

create policy "own sessions" on public.study_sessions for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid()
    and (path_id is null or exists (select 1 from public.learning_paths p where p.id = path_id and p.user_id = auth.uid())));

create policy "own resources" on public.resources for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid()
    and (path_id is null or exists (select 1 from public.learning_paths p where p.id = path_id and p.user_id = auth.uid())));

create policy "own profile read" on public.profiles for select to authenticated using (id = auth.uid());
create policy "own profile insert" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "own profile update" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
