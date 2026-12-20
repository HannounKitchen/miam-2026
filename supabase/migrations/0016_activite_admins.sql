-- Journal des actions des admins (modération, publication) pour que le super admin soit prévenu.
create or replace function public.is_super_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'super_admin');
$$;

create table if not exists public.admin_activity (
  id           uuid primary key default gen_random_uuid(),
  admin_id     uuid not null references public.profiles (id) on delete cascade,
  action       text not null,
  recipe_id    uuid references public.recipes (id) on delete set null,
  recipe_title text,
  detail       text,
  created_at   timestamptz not null default now(),
  seen_at      timestamptz
);
create index if not exists admin_activity_seen_idx on public.admin_activity (seen_at, created_at desc);

alter table public.admin_activity enable row level security;

drop policy if exists act_insert on public.admin_activity;
create policy act_insert on public.admin_activity
  for insert with check (public.is_admin() and admin_id = auth.uid());

drop policy if exists act_select on public.admin_activity;
create policy act_select on public.admin_activity
  for select using (public.is_super_admin());

drop policy if exists act_update on public.admin_activity;
create policy act_update on public.admin_activity
  for update using (public.is_super_admin()) with check (public.is_super_admin());
