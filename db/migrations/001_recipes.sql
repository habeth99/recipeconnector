create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references better_auth."user" (id) on delete cascade,
  title text not null,
  description text,
  ingredients text[] not null default '{}',
  steps text[] not null default '{}',
  tags text[] not null default '{}',
  servings integer,
  prep_minutes integer,
  cook_minutes integer,
  source_url text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists recipes_user_id_idx on public.recipes (user_id, updated_at desc);

-- The app connects as the table owner, which bypasses RLS. With no policies,
-- this blocks Supabase's Data API roles if the Data API is ever turned on.
alter table public.recipes enable row level security;
