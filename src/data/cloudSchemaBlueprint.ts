export const SUPABASE_RLS_SCHEMA_SQL = `-- Teachlora AI Prompt Generator Ultimate 2027
-- Optional Cloud Integration Phase: Supabase Auth + PostgreSQL + Tenant-Isolated RLS
-- Run only when migrating from Standalone localStorage MVP to Cloud Team Mode.

create extension if not exists "pgcrypto";

create table if not exists public.tenants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null references auth.users(id) on delete cascade,
  monthly_budget_usd numeric(8, 2) not null default 25.00 check (monthly_budget_usd >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  curriculum text not null,
  grade_level text not null,
  scientific_reviewed boolean not null default false,
  pedagogical_reviewed boolean not null default false,
  answer_key_separated boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.prompts (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  title text not null,
  resource_type text not null,
  config jsonb not null,
  prompt_text text not null,
  fingerprint text not null,
  is_favorite boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.usage_ledger (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  provider_id text not null,
  execution_mode text not null check (execution_mode in ('mock', 'live')),
  input_tokens integer not null default 0,
  output_tokens integer not null default 0,
  estimated_cost_usd numeric(10, 5) not null default 0,
  created_at timestamptz not null default now()
);

-- Enable Row-Level Security (Strict Tenant Isolation)
alter table public.tenants enable row level security;
alter table public.projects enable row level security;
alter table public.prompts enable row level security;
alter table public.usage_ledger enable row level security;

create policy "tenants_owner_isolation" on public.tenants
  for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "projects_user_isolation" on public.projects
  for all
  using (
    auth.uid() = user_id
    and tenant_id in (select id from public.tenants where owner_id = auth.uid())
  )
  with check (
    auth.uid() = user_id
    and tenant_id in (select id from public.tenants where owner_id = auth.uid())
  );

create policy "prompts_user_isolation" on public.prompts
  for all
  using (
    auth.uid() = user_id
    and tenant_id in (select id from public.tenants where owner_id = auth.uid())
  )
  with check (
    auth.uid() = user_id
    and tenant_id in (select id from public.tenants where owner_id = auth.uid())
  );

create policy "usage_user_isolation" on public.usage_ledger
  for all
  using (
    auth.uid() = user_id
    and tenant_id in (select id from public.tenants where owner_id = auth.uid())
  )
  with check (
    auth.uid() = user_id
    and tenant_id in (select id from public.tenants where owner_id = auth.uid())
  );

-- Private Storage Bucket Policy (student vs separate teacher answer key folders)
-- insert into storage.buckets (id, name, public) values ('teachlora-exports', 'teachlora-exports', false);
`;
