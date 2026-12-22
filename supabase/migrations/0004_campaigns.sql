-- MMS Studio campaign planning and post association
create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  objective text not null default '',
  status text not null default 'planning' check (status in ('planning','active','paused','completed','archived')),
  start_date date,
  end_date date,
  notes text not null default '',
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date)
);
alter table public.scheduled_posts add column if not exists campaign_id uuid references public.campaigns(id) on delete set null;
create index if not exists idx_campaigns_workspace_updated on public.campaigns(workspace_id, updated_at desc);
create index if not exists idx_scheduled_posts_campaign on public.scheduled_posts(campaign_id);
alter table public.campaigns enable row level security;
create policy "campaigns workspace read" on public.campaigns for select using (public.is_workspace_member(workspace_id));
create policy "campaigns editors insert" on public.campaigns for insert with check (public.has_workspace_role(workspace_id,array['owner','admin','editor']));
create policy "campaigns editors update" on public.campaigns for update using (public.has_workspace_role(workspace_id,array['owner','admin','editor'])) with check (public.has_workspace_role(workspace_id,array['owner','admin','editor']));
create policy "campaigns admins delete" on public.campaigns for delete using (public.has_workspace_role(workspace_id,array['owner','admin']));