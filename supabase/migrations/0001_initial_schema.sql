-- MMS Studio initial multi-tenant schema.
-- Apply in Supabase SQL Editor. Test in a separate project before production.

create extension if not exists pgcrypto;

do $$ begin
  create type public.workspace_role as enum ('owner','admin','editor','analyst','viewer');
exception when duplicate_object then null; end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_by uuid not null references auth.users(id),
  timezone text not null default 'Africa/Kampala',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.workspace_role not null default 'viewer',
  created_at timestamptz not null default now(),
  primary key (workspace_id,user_id)
);

create table if not exists public.legal_acceptances (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  terms_version text not null,
  privacy_version text not null,
  accepted_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  title text not null,
  summary text not null default '',
  body text not null default '',
  story_type text not null default 'original_fiction' check (story_type in ('documented_tradition','adaptation','interpretation','original_fiction','historical_narrative','other')),
  status text not null default 'idea' check (status in ('idea','research','outline','draft','review','approved','archived')),
  language_code text not null default 'en',
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.story_sources (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  story_id uuid not null references public.stories(id) on delete cascade,
  title text not null,
  source_url text,
  author_or_publisher text,
  source_date text,
  source_type text not null default 'reference',
  cultural_context text,
  notes text not null default '',
  verified_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.story_characters (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  story_id uuid not null references public.stories(id) on delete cascade,
  name text not null,
  description text not null default '',
  role text not null default '',
  voice_notes text not null default '',
  visual_reference_url text,
  canon_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.production_projects (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  story_id uuid references public.stories(id) on delete set null,
  title text not null,
  format text not null default 'short_video',
  status text not null default 'planning' check (status in ('planning','script','storyboard','recording','editing','rendering','review','ready','archived')),
  target_platforms text[] not null default '{}',
  notes text not null default '',
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  production_project_id uuid references public.production_projects(id) on delete set null,
  storage_path text not null,
  file_name text not null,
  mime_type text not null,
  asset_type text not null default 'other',
  source_url text,
  creator_credit text,
  licence_name text,
  licence_url text,
  consent_status text not null default 'not_recorded',
  metadata jsonb not null default '{}'::jsonb,
  uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.social_connections (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  provider text not null,
  platform text not null,
  external_account_id text,
  account_label text not null default '',
  profile_username text,
  granted_scopes text[] not null default '{}',
  status text not null default 'pending' check (status in ('pending','connected','reauthorization_required','limited','disconnected','error')),
  token_expires_at timestamptz,
  last_checked_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  connected_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(workspace_id,provider,platform,external_account_id)
);
comment on table public.social_connections is 'Metadata only. Never store access tokens, refresh tokens or provider secrets in a client-readable table.';

create table if not exists public.scheduled_posts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  production_project_id uuid references public.production_projects(id) on delete set null,
  title text not null default '',
  caption text not null default '',
  content_type text not null check (content_type in ('text','photos','video')),
  media_asset_ids uuid[] not null default '{}',
  status text not null default 'draft' check (status in ('draft','awaiting_review','approved','scheduled','publishing','published','failed','manual_action_required','cancelled')),
  scheduled_for timestamptz,
  approved_by uuid references auth.users(id) on delete set null,
  approved_at timestamptz,
  idempotency_key text not null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(workspace_id,idempotency_key)
);

create table if not exists public.post_targets (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  post_id uuid not null references public.scheduled_posts(id) on delete cascade,
  social_connection_id uuid references public.social_connections(id) on delete set null,
  platform text not null,
  external_post_id text,
  external_job_id text,
  status text not null default 'pending' check (status in ('pending','approved','scheduled','publishing','published','failed','manual_action_required','cancelled')),
  error_code text,
  error_message text,
  published_url text,
  result_metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.analytics_snapshots (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  social_connection_id uuid references public.social_connections(id) on delete set null,
  post_target_id uuid references public.post_targets(id) on delete cascade,
  platform text not null,
  metric_name text not null,
  metric_value numeric,
  metric_unit text,
  metric_definition text,
  observed_at timestamptz not null,
  source text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  social_connection_id uuid references public.social_connections(id) on delete set null,
  post_target_id uuid references public.post_targets(id) on delete set null,
  platform text not null,
  external_comment_id text not null,
  parent_comment_id text,
  author_label text,
  body text not null default '',
  moderation_status text not null default 'unreviewed' check (moderation_status in ('unreviewed','approved','hidden','reported','replied')),
  received_at timestamptz,
  created_at timestamptz not null default now(),
  unique(workspace_id,platform,external_comment_id)
);

create table if not exists public.finance_entries (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  production_project_id uuid references public.production_projects(id) on delete set null,
  entry_type text not null check (entry_type in ('income','expense')),
  category text not null,
  amount numeric(14,2) not null check (amount >= 0),
  currency_code char(3) not null default 'UGX',
  financial_state text not null default 'user_entered' check (financial_state in ('estimated','reported','invoiced','settled','user_entered')),
  source text not null default 'manual',
  occurred_at date not null default current_date,
  note text not null default '',
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_events (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  target_type text not null,
  target_id uuid,
  safe_metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_workspace_members_user on public.workspace_members(user_id);
create index if not exists idx_stories_workspace_updated on public.stories(workspace_id,updated_at desc);
create index if not exists idx_posts_workspace_schedule on public.scheduled_posts(workspace_id,scheduled_for);
create index if not exists idx_post_targets_post on public.post_targets(post_id);
create index if not exists idx_analytics_workspace_observed on public.analytics_snapshots(workspace_id,observed_at desc);
create index if not exists idx_comments_workspace_received on public.comments(workspace_id,received_at desc);

create or replace function public.is_workspace_member(target_workspace uuid)
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = target_workspace and wm.user_id = auth.uid()
  );
$$;

create or replace function public.has_workspace_role(target_workspace uuid, allowed_roles text[])
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = target_workspace
      and wm.user_id = auth.uid()
      and wm.role::text = any(allowed_roles)
  );
$$;

create or replace function public.create_mms_user_workspace()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  new_workspace_id uuid;
  display_label text;
  terms_version text;
  privacy_version text;
begin
  display_label := coalesce(
    nullif(new.raw_user_meta_data ->> 'full_name',''),
    nullif(split_part(coalesce(new.email,''),'@',1),''),
    'Creator'
  );

  insert into public.profiles(id,display_name)
  values(new.id,display_label)
  on conflict(id) do update set display_name = excluded.display_name, updated_at = now();

  insert into public.workspaces(name,slug,created_by)
  values(display_label || ' Workspace','ws-' || substr(replace(new.id::text,'-',''),1,12),new.id)
  returning id into new_workspace_id;

  insert into public.workspace_members(workspace_id,user_id,role)
  values(new_workspace_id,new.id,'owner')
  on conflict(workspace_id,user_id) do nothing;

  terms_version := new.raw_user_meta_data ->> 'accepted_terms_version';
  privacy_version := new.raw_user_meta_data ->> 'accepted_privacy_version';
  if terms_version is not null and privacy_version is not null then
    insert into public.legal_acceptances(user_id,terms_version,privacy_version,accepted_at)
    values(new.id,terms_version,privacy_version,coalesce((new.raw_user_meta_data ->> 'accepted_legal_at')::timestamptz,now()));
  end if;

  return new;
end;
$$;

drop trigger if exists on_mms_auth_user_created on auth.users;
create trigger on_mms_auth_user_created
  after insert on auth.users
  for each row execute procedure public.create_mms_user_workspace();

alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.legal_acceptances enable row level security;
alter table public.stories enable row level security;
alter table public.story_sources enable row level security;
alter table public.story_characters enable row level security;
alter table public.production_projects enable row level security;
alter table public.media_assets enable row level security;
alter table public.social_connections enable row level security;
alter table public.scheduled_posts enable row level security;
alter table public.post_targets enable row level security;
alter table public.analytics_snapshots enable row level security;
alter table public.comments enable row level security;
alter table public.finance_entries enable row level security;
alter table public.audit_events enable row level security;

create policy "profiles read own" on public.profiles for select using (id = auth.uid());
create policy "profiles update own" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "workspace members can read workspace" on public.workspaces for select using (public.is_workspace_member(id));
create policy "workspace owners admins update" on public.workspaces for update using (public.has_workspace_role(id,array['owner','admin'])) with check (public.has_workspace_role(id,array['owner','admin']));
create policy "members read workspace membership" on public.workspace_members for select using (user_id = auth.uid() or public.is_workspace_member(workspace_id));
create policy "owners admins update membership" on public.workspace_members for update using (public.has_workspace_role(workspace_id,array['owner','admin'])) with check (public.has_workspace_role(workspace_id,array['owner','admin']));
create policy "users read own legal acceptances" on public.legal_acceptances for select using (user_id = auth.uid());

create policy "stories workspace read" on public.stories for select using (public.is_workspace_member(workspace_id));
create policy "stories editors insert" on public.stories for insert with check (public.has_workspace_role(workspace_id,array['owner','admin','editor']));
create policy "stories editors update" on public.stories for update using (public.has_workspace_role(workspace_id,array['owner','admin','editor'])) with check (public.has_workspace_role(workspace_id,array['owner','admin','editor']));
create policy "stories admins delete" on public.stories for delete using (public.has_workspace_role(workspace_id,array['owner','admin']));

create policy "sources workspace read" on public.story_sources for select using (public.is_workspace_member(workspace_id));
create policy "sources editors insert" on public.story_sources for insert with check (public.has_workspace_role(workspace_id,array['owner','admin','editor']));
create policy "sources editors update" on public.story_sources for update using (public.has_workspace_role(workspace_id,array['owner','admin','editor'])) with check (public.has_workspace_role(workspace_id,array['owner','admin','editor']));
create policy "sources admins delete" on public.story_sources for delete using (public.has_workspace_role(workspace_id,array['owner','admin']));

create policy "characters workspace read" on public.story_characters for select using (public.is_workspace_member(workspace_id));
create policy "characters editors insert" on public.story_characters for insert with check (public.has_workspace_role(workspace_id,array['owner','admin','editor']));
create policy "characters editors update" on public.story_characters for update using (public.has_workspace_role(workspace_id,array['owner','admin','editor'])) with check (public.has_workspace_role(workspace_id,array['owner','admin','editor']));
create policy "characters admins delete" on public.story_characters for delete using (public.has_workspace_role(workspace_id,array['owner','admin']));

create policy "production workspace read" on public.production_projects for select using (public.is_workspace_member(workspace_id));
create policy "production editors insert" on public.production_projects for insert with check (public.has_workspace_role(workspace_id,array['owner','admin','editor']));
create policy "production editors update" on public.production_projects for update using (public.has_workspace_role(workspace_id,array['owner','admin','editor'])) with check (public.has_workspace_role(workspace_id,array['owner','admin','editor']));
create policy "production admins delete" on public.production_projects for delete using (public.has_workspace_role(workspace_id,array['owner','admin']));

create policy "assets workspace read" on public.media_assets for select using (public.is_workspace_member(workspace_id));
create policy "assets editors insert" on public.media_assets for insert with check (public.has_workspace_role(workspace_id,array['owner','admin','editor']));
create policy "assets editors update" on public.media_assets for update using (public.has_workspace_role(workspace_id,array['owner','admin','editor'])) with check (public.has_workspace_role(workspace_id,array['owner','admin','editor']));
create policy "assets admins delete" on public.media_assets for delete using (public.has_workspace_role(workspace_id,array['owner','admin']));

create policy "social admins read" on public.social_connections for select using (public.has_workspace_role(workspace_id,array['owner','admin','editor','analyst']));
create policy "social admins manage" on public.social_connections for all using (public.has_workspace_role(workspace_id,array['owner','admin'])) with check (public.has_workspace_role(workspace_id,array['owner','admin']));

create policy "posts workspace read" on public.scheduled_posts for select using (public.is_workspace_member(workspace_id));
create policy "posts editors insert" on public.scheduled_posts for insert with check (public.has_workspace_role(workspace_id,array['owner','admin','editor']));
create policy "posts editors update" on public.scheduled_posts for update using (public.has_workspace_role(workspace_id,array['owner','admin','editor'])) with check (public.has_workspace_role(workspace_id,array['owner','admin','editor']));
create policy "posts admins delete" on public.scheduled_posts for delete using (public.has_workspace_role(workspace_id,array['owner','admin']));

create policy "post targets workspace read" on public.post_targets for select using (public.is_workspace_member(workspace_id));
create policy "post targets managers manage" on public.post_targets for all using (public.has_workspace_role(workspace_id,array['owner','admin','editor'])) with check (public.has_workspace_role(workspace_id,array['owner','admin','editor']));

create policy "analytics workspace read" on public.analytics_snapshots for select using (public.is_workspace_member(workspace_id));
create policy "analytics admins manage" on public.analytics_snapshots for all using (public.has_workspace_role(workspace_id,array['owner','admin'])) with check (public.has_workspace_role(workspace_id,array['owner','admin']));

create policy "comments workspace read" on public.comments for select using (public.is_workspace_member(workspace_id));
create policy "comments editors manage" on public.comments for all using (public.has_workspace_role(workspace_id,array['owner','admin','editor'])) with check (public.has_workspace_role(workspace_id,array['owner','admin','editor']));

create policy "finance owner admin analyst read" on public.finance_entries for select using (public.has_workspace_role(workspace_id,array['owner','admin','analyst']));
create policy "finance owner admin manage" on public.finance_entries for all using (public.has_workspace_role(workspace_id,array['owner','admin'])) with check (public.has_workspace_role(workspace_id,array['owner','admin']));

create policy "audit owners admins read" on public.audit_events for select using (public.has_workspace_role(workspace_id,array['owner','admin']));
-- No client insert/update/delete policy for audit_events: use a trusted server function.
