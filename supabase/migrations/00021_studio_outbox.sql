create table public.studio_outbox (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.workspaces(id) on delete cascade,
 restaurant_id uuid not null,
 contact_id uuid not null references public.contacts(id) on delete cascade,
 channel_id uuid not null references public.channels(id) on delete cascade,
 source_id text not null,
 sent_at timestamptz not null,
 priority int not null check(priority in (0,1,2)),
 body text,
 retry_at timestamptz not null default now(),
 unique(workspace_id,channel_id,source_id)
);
alter table public.studio_outbox enable row level security;
revoke all on public.studio_outbox from public,anon,authenticated;
grant select,insert,update,delete on public.studio_outbox to service_role;
create index studio_pending on public.studio_outbox(workspace_id,restaurant_id,priority,retry_at,id) where body is not null;
