-- PathPilot initial schema. Run in Supabase SQL Editor (or `supabase db push`).
create extension if not exists "pgcrypto";

create table public.learning_paths (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(title) >= 3),
  description text,
  starred boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.milestones (
  id uuid primary key default gen_random_uuid(),
  path_id uuid not null references public.learning_paths(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  status text not null default 'todo' check (status in ('todo','in_progress','done')),
  due_date date,
  created_at timestamptz not null default now()
);

create index on public.learning_paths (user_id, created_at desc);
create index on public.milestones (path_id);
create index on public.milestones (user_id, due_date);

alter table public.learning_paths enable row level security;
alter table public.milestones enable row level security;

create policy "own paths" on public.learning_paths
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "own milestones" on public.milestones
  for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.learning_paths p where p.id = path_id and p.user_id = auth.uid())
  );
