-- ============================================================================
-- 0021 — Liste de courses partagée
-- Une liste par personne ; on peut la partager avec d'autres comptes (par e-mail).
-- Tous les membres ont les mêmes droits ; chacun peut quitter.
-- À lancer UNE FOIS dans Supabase (SQL Editor → New query → Run).
-- ============================================================================

-- 1. Tables ------------------------------------------------------------------
create table if not exists public.shopping_lists (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now()
);

create table if not exists public.shopping_members (
  list_id    uuid not null references public.shopping_lists (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (list_id, user_id),
  unique (user_id)                       -- une seule liste par personne
);

create table if not exists public.shopping_invites (
  id         uuid primary key default gen_random_uuid(),
  list_id    uuid not null references public.shopping_lists (id) on delete cascade,
  email      text not null,
  invited_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (list_id, email)
);

alter table public.shopping_items add column if not exists list_id uuid references public.shopping_lists (id) on delete cascade;
alter table public.shopping_items alter column user_id set default auth.uid();
create index if not exists shopping_items_list_idx on public.shopping_items (list_id);

-- 2. Les articles existants passent chacun dans la liste de leur propriétaire --
do $$
declare r record; l uuid;
begin
  for r in select distinct user_id from public.shopping_items where list_id is null loop
    select list_id into l from public.shopping_members where user_id = r.user_id;
    if l is null then
      insert into public.shopping_lists default values returning id into l;
      insert into public.shopping_members (list_id, user_id) values (l, r.user_id);
    end if;
    update public.shopping_items set list_id = l where user_id = r.user_id and list_id is null;
  end loop;
end $$;

-- 3. Sécurité : seuls les membres voient et modifient les articles de leur liste --
alter table public.shopping_lists   enable row level security;   -- aucun accès direct : tout passe par les fonctions ci-dessous
alter table public.shopping_members enable row level security;
alter table public.shopping_invites enable row level security;

create or replace function public.is_list_member(l uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.shopping_members where list_id = l and user_id = auth.uid())
$$;
revoke all on function public.is_list_member(uuid) from public, anon;
grant execute on function public.is_list_member(uuid) to authenticated;

drop policy if exists shopping_items_own on public.shopping_items;
drop policy if exists shopping_items_members on public.shopping_items;
create policy shopping_items_members on public.shopping_items
  for all using (public.is_list_member(list_id)) with check (public.is_list_member(list_id));

-- 4. Fonctions ---------------------------------------------------------------
-- Rejoint une liste (interne). Refuse si la personne partage déjà sa liste avec quelqu'un d'autre.
create or replace function public._join_list(u uuid, target uuid)
returns void language plpgsql security definer set search_path = public as $$
declare old uuid;
begin
  select list_id into old from public.shopping_members where user_id = u;
  if old = target then return; end if;
  if old is not null then
    if exists (select 1 from public.shopping_members where list_id = old and user_id <> u) then
      raise exception 'busy';
    end if;
    update public.shopping_items set list_id = target where list_id = old;   -- ses articles viennent avec elle
    delete from public.shopping_members where user_id = u;
    delete from public.shopping_lists where id = old and not exists (select 1 from public.shopping_members where list_id = old);
  end if;
  insert into public.shopping_members (list_id, user_id) values (target, u);
end $$;
revoke all on function public._join_list(uuid, uuid) from public, anon, authenticated;

-- Ma liste : accepte une invitation en attente à mon adresse, sinon retrouve (ou crée) ma liste.
create or replace function public.my_shopping_list()
returns uuid language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); l uuid; inv record; mail text;
begin
  if u is null then return null; end if;
  select lower(email) into mail from auth.users where id = u;
  for inv in select * from public.shopping_invites where email = mail order by created_at loop
    begin
      perform public._join_list(u, inv.list_id);
      delete from public.shopping_invites where id = inv.id;
      exit;
    exception when others then
      null;                                -- déjà dans un groupe : l'invitation reste en attente
    end;
  end loop;
  select list_id into l from public.shopping_members where user_id = u;
  if l is null then
    insert into public.shopping_lists default values returning id into l;
    insert into public.shopping_members (list_id, user_id) values (l, u);
  end if;
  return l;
end $$;
revoke all on function public.my_shopping_list() from public, anon;
grant execute on function public.my_shopping_list() to authenticated;

-- Membres et invitations en attente de ma liste
create or replace function public.list_members(l uuid)
returns table (kind text, ref uuid, email text, name text, is_me boolean)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_list_member(l) then return; end if;
  return query
    select 'member'::text, m.user_id, lower(au.email)::text, p.display_name::text, (m.user_id = auth.uid())
      from public.shopping_members m
      join auth.users au on au.id = m.user_id
      left join public.profiles p on p.id = m.user_id
     where m.list_id = l
    union all
    select 'invite'::text, i.id, i.email::text, null::text, false
      from public.shopping_invites i where i.list_id = l;
end $$;
revoke all on function public.list_members(uuid) from public, anon;
grant execute on function public.list_members(uuid) to authenticated;

-- Inviter une adresse e-mail : la personne rejoint la liste dès qu'elle ouvre le site connectée avec cette adresse.
create or replace function public.invite_to_list(l uuid, mail text)
returns text language plpgsql security definer set search_path = public as $$
declare m text := lower(trim(mail)); me text;
begin
  if not public.is_list_member(l) then raise exception 'forbidden'; end if;
  if m !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then return 'invalid'; end if;
  select lower(email) into me from auth.users where id = auth.uid();
  if m = me then return 'self'; end if;
  if exists (select 1 from public.shopping_members sm join auth.users au on au.id = sm.user_id
              where sm.list_id = l and lower(au.email) = m) then return 'already'; end if;
  insert into public.shopping_invites (list_id, email, invited_by) values (l, m, auth.uid())
    on conflict (list_id, email) do nothing;
  return 'ok';
end $$;
revoke all on function public.invite_to_list(uuid, text) from public, anon;
grant execute on function public.invite_to_list(uuid, text) to authenticated;

create or replace function public.cancel_list_invite(inv uuid)
returns void language sql security definer set search_path = public as $$
  delete from public.shopping_invites where id = inv and public.is_list_member(list_id)
$$;
revoke all on function public.cancel_list_invite(uuid) from public, anon;
grant execute on function public.cancel_list_invite(uuid) to authenticated;

-- Quitter ma liste (la liste disparaît si plus personne n'y est)
create or replace function public.leave_shopping_list()
returns void language plpgsql security definer set search_path = public as $$
declare l uuid;
begin
  select list_id into l from public.shopping_members where user_id = auth.uid();
  if l is null then return; end if;
  delete from public.shopping_members where user_id = auth.uid();
  delete from public.shopping_lists where id = l and not exists (select 1 from public.shopping_members where list_id = l);
end $$;
revoke all on function public.leave_shopping_list() from public, anon;
grant execute on function public.leave_shopping_list() to authenticated;

-- 5. Mise à jour en direct (Realtime) -----------------------------------------
alter table public.shopping_items replica identity full;
do $$
begin
  alter publication supabase_realtime add table public.shopping_items;
exception when duplicate_object then null;
end $$;
