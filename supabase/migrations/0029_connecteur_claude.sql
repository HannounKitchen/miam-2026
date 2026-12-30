-- ============================================================================
-- 0029 — Connecteur Claude : voir et remplir sa liste de courses
-- Claude reçoit un « badge » (jeton) qui n'ouvre QUE ces fonctions : lire la liste et ajouter des articles.
-- Les jetons sont stockés sous forme d'empreinte (illisibles même dans la base). Réservé aux admins du site.
-- À lancer UNE FOIS dans Supabase (SQL Editor → New query → Run). Peut être relancé sans danger.
-- ============================================================================

create table if not exists public.mcp_codes (        -- code à usage unique, valable 5 minutes
  code_hash    text primary key,
  user_id      uuid not null references public.profiles (id) on delete cascade,
  challenge    text not null,
  redirect_uri text not null,
  expires_at   timestamptz not null
);
create table if not exists public.mcp_grants (       -- une autorisation donnée à Claude
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references public.profiles (id) on delete cascade,
  access_hash       text not null unique,
  access_expires    timestamptz not null,
  refresh_hash      text not null unique,
  refresh_expires   timestamptz not null,
  prev_refresh_hash text,                            -- l'ancien reste accepté 10 minutes (réponse perdue en route)
  prev_until        timestamptz,
  created_at        timestamptz not null default now()
);
-- aucun accès direct aux tables : tout passe par les fonctions ci-dessous
alter table public.mcp_codes  enable row level security;
alter table public.mcp_grants enable row level security;
revoke all on public.mcp_codes, public.mcp_grants from anon, authenticated;

create or replace function public._mcp_hash(t text) returns text
language sql immutable set search_path = public as $$ select encode(sha256(convert_to(t, 'UTF8')), 'hex') $$;

create or replace function public._mcp_allowed(u uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = u and role::text in ('admin', 'super_admin'))
$$;

-- Étape 1 : la personne connectée au site clique « Autoriser »
create or replace function public.mcp_create_code(code text, challenge text, redirect_uri text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or not public._mcp_allowed(auth.uid()) then return false; end if;
  delete from public.mcp_codes c where c.expires_at < now();
  insert into public.mcp_codes values (public._mcp_hash(code), auth.uid(), challenge, redirect_uri, now() + interval '5 minutes');
  return true;
end $$;

-- Étape 2 : Claude échange le code contre ses jetons (avec la preuve PKCE)
create or replace function public.mcp_exchange_code(code text, verifier text, redirect_uri text, access text, refresh text)
returns boolean language plpgsql security definer set search_path = public as $$
declare c public.mcp_codes;
begin
  delete from public.mcp_codes m where m.code_hash = public._mcp_hash(code) returning * into c;   -- usage unique
  if c.code_hash is null or c.expires_at < now() or c.redirect_uri is distinct from mcp_exchange_code.redirect_uri
     or c.challenge is distinct from rtrim(translate(encode(sha256(convert_to(verifier, 'UTF8')), 'base64'), '+/', '-_'), '=')
  then return false; end if;
  delete from public.mcp_grants g where g.refresh_expires < now();
  insert into public.mcp_grants (user_id, access_hash, access_expires, refresh_hash, refresh_expires)
  values (c.user_id, public._mcp_hash(access), now() + interval '1 hour', public._mcp_hash(refresh), now() + interval '1 year');
  return true;
end $$;

create or replace function public.mcp_refresh(old_refresh text, access text, refresh text)
returns boolean language plpgsql security definer set search_path = public as $$
declare g public.mcp_grants; h text := public._mcp_hash(old_refresh);
begin
  select * into g from public.mcp_grants m
   where (m.refresh_hash = h and m.refresh_expires > now()) or (m.prev_refresh_hash = h and m.prev_until > now())
   for update;
  if g.id is null or not public._mcp_allowed(g.user_id) then return false; end if;
  update public.mcp_grants m set
    access_hash = public._mcp_hash(access), access_expires = now() + interval '1 hour',
    refresh_hash = public._mcp_hash(refresh), refresh_expires = now() + interval '1 year',
    prev_refresh_hash = h,
    prev_until = case when g.refresh_hash = h then now() + interval '10 minutes' else g.prev_until end
  where m.id = g.id;
  return true;
end $$;

-- Outils : la liste du propriétaire du jeton (null = jeton refusé)
create or replace function public._mcp_list(u uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare l uuid;
begin
  select list_id into l from public.shopping_members where user_id = u;
  if l is null then
    insert into public.shopping_lists default values returning id into l;
    insert into public.shopping_members (list_id, user_id) values (l, u);
  end if;
  return l;
end $$;

create or replace function public._mcp_user(token text) returns uuid
language sql stable security definer set search_path = public as $$
  select user_id from public.mcp_grants
   where access_hash = public._mcp_hash(token) and access_expires > now() and public._mcp_allowed(user_id)
$$;

create or replace function public.mcp_items(token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := public._mcp_user(token); l uuid;
begin
  if u is null then return null; end if;
  l := public._mcp_list(u);
  return coalesce((select jsonb_agg(jsonb_build_object(
      'id', i.id, 'name', i.name, 'quantity', i.quantity, 'unit', i.unit, 'category', i.category, 'checked', i.is_checked)
      order by i.created_at)
    from public.shopping_items i where i.list_id = l), '[]'::jsonb);
end $$;

-- Ajoute des articles ; « updates » ne sert qu'à additionner la quantité d'un article déjà présent. Rien n'est supprimé.
create or replace function public.mcp_add_items(token text, inserts jsonb, updates jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
declare u uuid := public._mcp_user(token); l uuid;
begin
  if u is null then return null; end if;
  l := public._mcp_list(u);
  if jsonb_array_length(inserts) > 100 or jsonb_array_length(updates) > 100
     or (select count(*) from public.shopping_items where list_id = l) + jsonb_array_length(inserts) > 500
  then return false; end if;
  update public.shopping_items i set quantity = left(x->>'quantity', 100), unit = ''
    from jsonb_array_elements(updates) x
   where i.id = (x->>'id')::uuid and i.list_id = l;
  insert into public.shopping_items (user_id, list_id, name, quantity, unit, category, is_checked)
  select u, l, left(x->>'name', 200), left(x->>'quantity', 50), left(x->>'unit', 50), left(x->>'category', 20), false
    from jsonb_array_elements(inserts) x;
  return true;
end $$;

-- Dans « Gestion du compte » : voir si Claude est connecté, et couper l'accès
create or replace function public.mcp_status() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.mcp_grants where user_id = auth.uid() and refresh_expires > now())
$$;
create or replace function public.mcp_revoke() returns void
language sql security definer set search_path = public as $$
  delete from public.mcp_grants where user_id = auth.uid();
  delete from public.mcp_codes where user_id = auth.uid();
$$;

-- Droits d'appel
revoke all on function public._mcp_hash(text), public._mcp_allowed(uuid), public._mcp_list(uuid), public._mcp_user(text),
  public.mcp_create_code(text, text, text), public.mcp_exchange_code(text, text, text, text, text),
  public.mcp_refresh(text, text, text), public.mcp_items(text), public.mcp_add_items(text, jsonb, jsonb),
  public.mcp_status(), public.mcp_revoke() from public, anon, authenticated;
grant execute on function public.mcp_create_code(text, text, text), public.mcp_status(), public.mcp_revoke() to authenticated;
grant execute on function public.mcp_exchange_code(text, text, text, text, text), public.mcp_refresh(text, text, text),
  public.mcp_items(text), public.mcp_add_items(text, jsonb, jsonb) to anon, authenticated;
