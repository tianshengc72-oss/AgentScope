create extension if not exists pgcrypto;

create table if not exists public.raw_signals (
  id uuid primary key default gen_random_uuid(),
  platform text not null,
  source_url text not null,
  source_title text,
  content text,
  query text,
  category_hint text,
  author_role text,
  language text default 'unknown',
  keywords text[] default '{}',
  raw_score int default 0,
  collected_at timestamptz,
  source_created_at timestamptz,
  content_hash text,
  created_at timestamptz default now()
);

alter table public.raw_signals
  add column if not exists query text,
  add column if not exists category_hint text,
  add column if not exists source_created_at timestamptz,
  add column if not exists content_hash text;

drop index if exists public.raw_signals_source_url_unique;

create index if not exists raw_signals_source_url_idx
  on public.raw_signals (source_url);

create unique index if not exists raw_signals_content_hash_unique
  on public.raw_signals (content_hash)
  where content_hash is not null;

create table if not exists public.opportunities (
  id text primary key,
  agent_name text not null,
  chinese_name text not null,
  category text not null,
  sub_category text,
  summary text,
  target_users text[] default '{}',
  pain_tags text[] default '{}',
  opportunity_score int default 0,
  demand_heat int default 0,
  pain_intensity int default 0,
  feasibility int default 0,
  business_value int default 0,
  competition_risk int default 0,
  retention_potential int default 0,
  recommended_action text,
  source_count int default 0,
  evidence_count int default 0,
  last_signal_at timestamptz,
  trend_score int default 0,
  updated_at timestamptz default now(),
  created_at timestamptz default now()
);

alter table public.opportunities
  add column if not exists source_count int default 0,
  add column if not exists evidence_count int default 0,
  add column if not exists last_signal_at timestamptz,
  add column if not exists trend_score int default 0;

create index if not exists opportunities_score_idx
  on public.opportunities (opportunity_score desc);

create index if not exists opportunities_last_signal_idx
  on public.opportunities (last_signal_at desc);

create table if not exists public.evidence (
  id uuid primary key default gen_random_uuid(),
  opportunity_id text references public.opportunities(id) on delete cascade,
  platform text,
  source_url text,
  user_quote text,
  pain_tag text,
  reliability int default 70,
  created_at timestamptz default now()
);

create unique index if not exists evidence_opportunity_source_quote_unique
  on public.evidence (opportunity_id, source_url, user_quote);

create table if not exists public.generated_plans (
  id uuid primary key default gen_random_uuid(),
  opportunity_id text references public.opportunities(id) on delete cascade,
  positioning text,
  core_features text[] default '{}',
  user_flow text[] default '{}',
  mvp_roadmap jsonb default '[]'::jsonb,
  recommended_screens jsonb default '[]'::jsonb,
  risk_notes text[] default '{}',
  created_at timestamptz default now()
);

create unique index if not exists generated_plans_opportunity_unique
  on public.generated_plans (opportunity_id);

create table if not exists public.collect_runs (
  id uuid primary key default gen_random_uuid(),
  source text,
  query text,
  category_hint text,
  status text,
  items_collected int default 0,
  fetched_count int default 0,
  inserted_count int default 0,
  duplicate_count int default 0,
  generated_count int default 0,
  updated_count int default 0,
  started_at timestamptz,
  finished_at timestamptz,
  error_message text,
  metadata jsonb default '{}'::jsonb
);

alter table public.collect_runs
  add column if not exists query text,
  add column if not exists category_hint text,
  add column if not exists fetched_count int default 0,
  add column if not exists inserted_count int default 0,
  add column if not exists duplicate_count int default 0,
  add column if not exists generated_count int default 0,
  add column if not exists updated_count int default 0,
  add column if not exists metadata jsonb default '{}'::jsonb;

create table if not exists public.low_confidence_signals (
  id uuid primary key default gen_random_uuid(),
  category_hint text,
  cluster_key text,
  signal_count int default 0,
  reason text,
  sample_signal_ids uuid[] default '{}',
  created_at timestamptz default now()
);

alter table public.opportunities replica identity full;

do $$
begin
  if exists (
    select 1 from pg_publication where pubname = 'supabase_realtime'
  ) then
    alter publication supabase_realtime add table public.opportunities;
  end if;
exception
  when duplicate_object then null;
end $$;
