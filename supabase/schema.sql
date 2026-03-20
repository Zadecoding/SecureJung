create extension if not exists "pgcrypto";

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'member')),
  created_at timestamptz not null default now(),
  unique (workspace_id, user_id)
);

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  plan text not null default 'Starter',
  workspace_id uuid references public.workspaces(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workspace_id uuid references public.workspaces(id) on delete set null,
  website_url text not null,
  score integer not null check (score >= 0 and score <= 100),
  status text not null default 'completed' check (status in ('completed', 'processing', 'failed')),
  scanned_at timestamptz not null default now(),
  response_time_ms integer,
  notes text,
  report_path text
);

create table if not exists public.scan_findings (
  id uuid primary key default gen_random_uuid(),
  scan_id uuid not null references public.scans(id) on delete cascade,
  category text not null,
  severity text not null check (severity in ('critical', 'high', 'medium', 'low')),
  title text not null,
  description text not null,
  fix text not null,
  evidence_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.scan_recommendations (
  id uuid primary key default gen_random_uuid(),
  scan_id uuid not null references public.scans(id) on delete cascade,
  priority integer not null default 1,
  title text not null,
  recommendation text not null,
  code_example text,
  created_at timestamptz not null default now()
);

create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  finding_id uuid not null references public.scan_findings(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, finding_id)
);

create table if not exists public.user_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  theme text not null default 'dark',
  notifications_enabled boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_scans_user_id on public.scans(user_id, scanned_at desc);
create index if not exists idx_scan_findings_scan_id on public.scan_findings(scan_id);
create index if not exists idx_scan_recommendations_scan_id on public.scan_recommendations(scan_id, priority);
create index if not exists idx_bookmarks_user_id on public.bookmarks(user_id);
create index if not exists idx_workspace_members_user_id on public.workspace_members(user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  workspace_uuid uuid := gen_random_uuid();
  workspace_slug text := lower(
    regexp_replace(
      coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, 'workspace'), '@', 1)),
      '[^a-zA-Z0-9]+',
      '-',
      'g'
    )
  ) || '-' || substr(new.id::text, 1, 6);
begin
  insert into public.workspaces (id, owner_user_id, name, slug)
  values (
    workspace_uuid,
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', 'Personal Workspace'),
    workspace_slug
  )
  on conflict (slug) do nothing;

  insert into public.workspace_members (workspace_id, user_id, role)
  values (workspace_uuid, new.id, 'owner')
  on conflict (workspace_id, user_id) do nothing;

  insert into public.profiles (user_id, full_name, avatar_url, plan, workspace_id)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, 'user'), '@', 1)),
    new.raw_user_meta_data ->> 'avatar_url',
    'Starter',
    workspace_uuid
  )
  on conflict (user_id) do nothing;

  insert into public.user_settings (user_id, theme, notifications_enabled)
  values (new.id, 'dark', true)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.profiles enable row level security;
alter table public.scans enable row level security;
alter table public.scan_findings enable row level security;
alter table public.scan_recommendations enable row level security;
alter table public.bookmarks enable row level security;
alter table public.user_settings enable row level security;

drop policy if exists "Workspaces are visible to members" on public.workspaces;
create policy "Workspaces are visible to members"
  on public.workspaces for select
  to authenticated
  using (
    owner_user_id = auth.uid()
    or exists (
      select 1 from public.workspace_members member
      where member.workspace_id = workspaces.id and member.user_id = auth.uid()
    )
  );

drop policy if exists "Workspace owners can update workspaces" on public.workspaces;
create policy "Workspace owners can update workspaces"
  on public.workspaces for update
  to authenticated
  using (owner_user_id = auth.uid())
  with check (owner_user_id = auth.uid());

drop policy if exists "Workspace members visible to self" on public.workspace_members;
create policy "Workspace members visible to self"
  on public.workspace_members for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "Profiles are visible to owner" on public.profiles;
create policy "Profiles are visible to owner"
  on public.profiles for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "Profiles are editable by owner" on public.profiles;
create policy "Profiles are editable by owner"
  on public.profiles for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "Profiles can be inserted by owner" on public.profiles;
create policy "Profiles can be inserted by owner"
  on public.profiles for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "Scans are visible to owner" on public.scans;
create policy "Scans are visible to owner"
  on public.scans for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "Scans are insertable by owner" on public.scans;
create policy "Scans are insertable by owner"
  on public.scans for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "Scans are editable by owner" on public.scans;
create policy "Scans are editable by owner"
  on public.scans for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "Scans are deletable by owner" on public.scans;
create policy "Scans are deletable by owner"
  on public.scans for delete
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "Findings are visible via owned scans" on public.scan_findings;
create policy "Findings are visible via owned scans"
  on public.scan_findings for select
  to authenticated
  using (
    exists (
      select 1 from public.scans scan
      where scan.id = scan_findings.scan_id and scan.user_id = auth.uid()
    )
  );

drop policy if exists "Findings are insertable via owned scans" on public.scan_findings;
create policy "Findings are insertable via owned scans"
  on public.scan_findings for insert
  to authenticated
  with check (
    exists (
      select 1 from public.scans scan
      where scan.id = scan_findings.scan_id and scan.user_id = auth.uid()
    )
  );

drop policy if exists "Findings are editable via owned scans" on public.scan_findings;
create policy "Findings are editable via owned scans"
  on public.scan_findings for update
  to authenticated
  using (
    exists (
      select 1 from public.scans scan
      where scan.id = scan_findings.scan_id and scan.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.scans scan
      where scan.id = scan_findings.scan_id and scan.user_id = auth.uid()
    )
  );

drop policy if exists "Recommendations are visible via owned scans" on public.scan_recommendations;
create policy "Recommendations are visible via owned scans"
  on public.scan_recommendations for select
  to authenticated
  using (
    exists (
      select 1 from public.scans scan
      where scan.id = scan_recommendations.scan_id and scan.user_id = auth.uid()
    )
  );

drop policy if exists "Recommendations are insertable via owned scans" on public.scan_recommendations;
create policy "Recommendations are insertable via owned scans"
  on public.scan_recommendations for insert
  to authenticated
  with check (
    exists (
      select 1 from public.scans scan
      where scan.id = scan_recommendations.scan_id and scan.user_id = auth.uid()
    )
  );

drop policy if exists "Recommendations are editable via owned scans" on public.scan_recommendations;
create policy "Recommendations are editable via owned scans"
  on public.scan_recommendations for update
  to authenticated
  using (
    exists (
      select 1 from public.scans scan
      where scan.id = scan_recommendations.scan_id and scan.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.scans scan
      where scan.id = scan_recommendations.scan_id and scan.user_id = auth.uid()
    )
  );

drop policy if exists "Bookmarks are visible to owner" on public.bookmarks;
create policy "Bookmarks are visible to owner"
  on public.bookmarks for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "Bookmarks are manageable by owner" on public.bookmarks;
create policy "Bookmarks are manageable by owner"
  on public.bookmarks for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "User settings are visible to owner" on public.user_settings;
create policy "User settings are visible to owner"
  on public.user_settings for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "User settings are editable by owner" on public.user_settings;
create policy "User settings are editable by owner"
  on public.user_settings for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

insert into storage.buckets (id, name, public)
values ('scan-reports', 'scan-reports', false)
on conflict (id) do nothing;

drop policy if exists "Users can manage own scan reports" on storage.objects;
create policy "Users can manage own scan reports"
  on storage.objects for all
  to authenticated
  using (
    bucket_id = 'scan-reports'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'scan-reports'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

