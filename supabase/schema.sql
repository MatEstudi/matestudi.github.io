-- =====================================================================
-- MatEstudi - Supabase Schema (Idempotent: safe to re-run)
-- =====================================================================

-- 1. PROFILES (public community stats + latest presence state)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null default ''
    check (
      char_length(nickname) <= 20
      and (
        nickname = ''
        or (
          char_length(nickname) >= 3
          and nickname ~ '^[A-Za-z0-9ÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÑÒÓÔÕÖÙÚÛÜÝàáâãäåçèéêëìíîïñòóôõöùúûüýÿ]+( [A-Za-z0-9ÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÑÒÓÔÕÖÙÚÛÜÝàáâãäåçèéêëìíîïñòóôõöùúûüýÿ]+)*$'
        )
      )
    ),
  avatar_color text not null default '#6366f1'
    check (char_length(avatar_color) <= 7),
  total_seconds bigint not null default 0 check (total_seconds >= 0),
  today_seconds integer not null default 0 check (today_seconds >= 0 and today_seconds <= 86400),
  today_date_key text not null default '' check (char_length(today_date_key) <= 10),
  weekly_seconds integer not null default 0 check (weekly_seconds >= 0 and weekly_seconds <= 604800),
  week_start_key text not null default '' check (char_length(week_start_key) <= 10),
  streak integer not null default 0 check (streak >= 0 and streak <= 36500),
  streak_end text not null default '' check (char_length(streak_end) <= 10),
  best_streak integer not null default 0 check (best_streak >= 0 and best_streak <= 36500),
  ww jsonb not null default '[]'::jsonb
    check (jsonb_typeof(ww) = 'array' and octet_length(ww::text) < 20000),
  esta_verificado boolean not null default false,
  online boolean not null default false,
  active text check (active is null or char_length(active) <= 30),
  since timestamptz,
  last_seen timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_updated_at on public.profiles (updated_at desc);
create index if not exists idx_profiles_last_seen on public.profiles (last_seen);

-- 2. NICKS (case/accent/space-insensitive unique reservations)
create table if not exists public.nicks (
  key text primary key check (key ~ '^[a-z0-9]{3,20}$'),
  uid uuid not null unique references auth.users(id) on delete cascade,
  nick text not null
    check (
      char_length(nick) between 3 and 20
      and nick ~ '^[A-Za-z0-9ÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÑÒÓÔÕÖÙÚÛÜÝàáâãäåçèéêëìíîïñòóôõöùúûüýÿ]+( [A-Za-z0-9ÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÑÒÓÔÕÖÙÚÛÜÝàáâãäåçèéêëìíîïñòóôõöùúûüýÿ]+)*$'
    ),
  ts timestamptz not null default now()
);

create index if not exists idx_nicks_ts on public.nicks (ts);

-- 3. PROGRESS (private cloud backup per user, < 500 KB)
create table if not exists public.progress (
  uid uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb
    check (jsonb_typeof(data) = 'object' and octet_length(data::text) < 500000),
  rev integer not null default 0 check (rev >= 0),
  updated_at timestamptz not null default now()
);

-- 4. PROTECTION TRIGGERS (lock esta_verificado and rev from client API)
create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
as $$
begin
  if current_user in ('authenticated', 'anon') then
    if tg_op = 'INSERT' then
      new.esta_verificado := false;
    elsif new.esta_verificado is distinct from old.esta_verificado then
      raise exception 'Forbidden: esta_verificado cannot be changed by user';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_fields on public.profiles;
create trigger trg_protect_profile_fields
before insert or update on public.profiles
for each row execute function public.protect_profile_fields();

create or replace function public.protect_progress_rev()
returns trigger
language plpgsql
as $$
begin
  if current_user in ('authenticated', 'anon') then
    if tg_op = 'INSERT' then
      new.rev := 0;
    elsif new.rev is distinct from old.rev then
      raise exception 'Forbidden: rev cannot be changed by user';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_progress_rev on public.progress;
create trigger trg_protect_progress_rev
before insert or update on public.progress
for each row execute function public.protect_progress_rev();

-- 5. ROW LEVEL SECURITY (RLS)
alter table public.profiles enable row level security;
alter table public.nicks enable row level security;
alter table public.progress enable row level security;

-- Profiles: any signed-in user (incl. anon) can read; only owner can write
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select to authenticated
  using (true);

drop policy if exists profiles_insert on public.profiles;
create policy profiles_insert on public.profiles
  for insert to authenticated
  with check (auth.uid() = id);

drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles
  for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists profiles_delete on public.profiles;
create policy profiles_delete on public.profiles
  for delete to authenticated
  using (auth.uid() = id);

-- Nicks: signed-in users can read; non-anon users can claim or reclaim (>30d)
drop policy if exists nicks_select on public.nicks;
create policy nicks_select on public.nicks
  for select to authenticated
  using (true);

drop policy if exists nicks_insert on public.nicks;
create policy nicks_insert on public.nicks
  for insert to authenticated
  with check (
    auth.uid() = uid
    and coalesce((auth.jwt()->>'is_anonymous')::boolean, false) = false
  );

drop policy if exists nicks_update on public.nicks;
create policy nicks_update on public.nicks
  for update to authenticated
  using (
    (auth.uid() = uid or ts < now() - interval '30 days')
    and coalesce((auth.jwt()->>'is_anonymous')::boolean, false) = false
  )
  with check (
    auth.uid() = uid
    and coalesce((auth.jwt()->>'is_anonymous')::boolean, false) = false
  );

drop policy if exists nicks_delete on public.nicks;
create policy nicks_delete on public.nicks
  for delete to authenticated
  using (auth.uid() = uid);

-- Progress: strictly private to owner
drop policy if exists progress_select on public.progress;
create policy progress_select on public.progress
  for select to authenticated
  using (auth.uid() = uid);

drop policy if exists progress_insert on public.progress;
create policy progress_insert on public.progress
  for insert to authenticated
  with check (auth.uid() = uid);

drop policy if exists progress_update on public.progress;
create policy progress_update on public.progress
  for update to authenticated
  using (auth.uid() = uid)
  with check (auth.uid() = uid);

drop policy if exists progress_delete on public.progress;
create policy progress_delete on public.progress
  for delete to authenticated
  using (auth.uid() = uid);

-- 6. GRANTS
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on
  public.profiles, public.nicks, public.progress
  to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- 7. Limpieza diaria ampliada
create or replace function public.cleanup_stale_data()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles
     set online = false, active = null, since = null
   where online = true and last_seen < now() - interval '12 hours';

  delete from public.nicks where ts < now() - interval '30 days';
end;
$$;

-- 8. CRON diario
create extension if not exists pg_cron;

do $$
begin
  perform cron.unschedule('mathstudy_daily_cleanup');
exception when others then
  null;
end $$;

select cron.schedule(
  'mathstudy_daily_cleanup',
  '15 4 * * *',
  'select public.cleanup_stale_data();'
);

-- 9. PING
create or replace function public.ping()
returns integer
language sql
stable
as $$ select 1; $$;

revoke all on function public.ping() from public;
grant execute on function public.ping() to anon, authenticated;


-- 10. RESUMEN PÚBLICO POR GRUPO (lo publica cada perfil para la comunidad)
alter table public.profiles add column if not exists gs jsonb
  check (gs is null or (jsonb_typeof(gs) = 'object' and octet_length(gs::text) < 20000));

-- 11. ADMIN (usado por admin.html). Sin claves secretas en el navegador: funciones SECURITY DEFINER protegidas por una clave de admin
--     cuyo hash vive en admin_secret (tabla sin políticas = ilegible para los clientes). Pon tu clave (larga y aleatoria, 40+ caracteres) UNA vez en el SQL Editor:
--       delete from public.admin_secret; insert into public.admin_secret(h) values (encode(extensions.digest('TU_CLAVE_LARGA','sha256'),'hex'));
--     y pégala en la constante ADMIN_KEY de admin.html. Sin esa clave todas las funciones fallan.
create extension if not exists pgcrypto with schema extensions;
create table if not exists public.admin_secret (h text not null);
alter table public.admin_secret enable row level security;
revoke all on public.admin_secret from anon, authenticated;

create or replace function public._adm(k text) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if k is null or not exists (select 1 from public.admin_secret where h = encode(extensions.digest(k, 'sha256'), 'hex')) then
    perform pg_sleep(1.5);
    raise exception 'forbidden';
  end if;
end $$;
revoke all on function public._adm(text) from public, anon, authenticated;

create or replace function public.admin_users(k text)
returns table (id uuid, nickname text, total_seconds bigint, last_seen timestamptz)
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform public._adm(k);
  return query select p.id, p.nickname, p.total_seconds, p.last_seen from public.profiles p order by p.last_seen desc limit 1000;
end $$;

create or replace function public.admin_progress(k text, p_uid uuid) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r jsonb;
begin
  perform public._adm(k);
  select jsonb_build_object('data', g.data, 'rev', g.rev) into r from public.progress g where g.uid = p_uid;
  return r;
end $$;

/* Guarda el progreso con rev + 1 (la app del usuario sustituye lo local por esto) y actualiza las cifras públicas del perfil */
create or replace function public.admin_set_progress(k text, p_uid uuid, p_data jsonb, p_total bigint, p_today int, p_tkey text, p_weekly int, p_wkey text)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  perform public._adm(k);
  insert into public.progress (uid, data, rev) values (p_uid, p_data, 1)
    on conflict (uid) do update set data = excluded.data, rev = public.progress.rev + 1, updated_at = now();
  update public.profiles set total_seconds = p_total, today_seconds = p_today, today_date_key = p_tkey, weekly_seconds = p_weekly, week_start_key = p_wkey where id = p_uid;
end $$;

create or replace function public.admin_delete_user(k text, p_uid uuid) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform public._adm(k);
  delete from auth.users where id = p_uid;   -- cascada: profiles, nicks, progress
end $$;

revoke all on function public.admin_users(text), public.admin_progress(text,uuid), public.admin_set_progress(text,uuid,jsonb,bigint,int,text,int,text),
  public.admin_delete_user(text,uuid) from public;
grant execute on function public.admin_users(text), public.admin_progress(text,uuid), public.admin_set_progress(text,uuid,jsonb,bigint,int,text,int,text),
  public.admin_delete_user(text,uuid) to anon, authenticated;

-- Run to set up the admin key for admin.html --
-- delete from public.admin_secret;
-- insert into public.admin_secret(h) values (encode(extensions.digest('LONG_ADMIN_KEY','sha256'),'hex'));

-- 12. COFRES RECLAMADOS (cofres.js)
--     Cofres del podio semanal: per = 'd:<viernes en que se cierra la semana>' (sombrero) y 'w:<viernes en que empezó>' (tarjeta). Cada uno solo se puede reclamar UNA vez por usuario:
--     la clave primaria (uid, per) impide abrirlo de nuevo desde otro móvil u ordenador.
--     Sin update ni delete para los clientes: una vez reclamado, queda así.
create table if not exists public.chest_claims (
  uid uuid not null references auth.users(id) on delete cascade,
  per text not null check (per ~ '^[dw]:\d{4}-\d{2}-\d{2}$'),
  chest text not null check (chest ~ '^[ds][123]$'),
  item text check (item is null or item ~ '^[a-z0-9-]{1,20}$'),
  ts timestamptz not null default now(),
  primary key (uid, per)
);

alter table public.chest_claims enable row level security;

drop policy if exists chest_claims_select on public.chest_claims;
create policy chest_claims_select on public.chest_claims
  for select to authenticated
  using (auth.uid() = uid);

drop policy if exists chest_claims_insert on public.chest_claims;
create policy chest_claims_insert on public.chest_claims
  for insert to authenticated
  with check (auth.uid() = uid and (per like 'd:%') = (chest like 'd%'));

revoke all on public.chest_claims from anon, authenticated;
grant select, insert on public.chest_claims to authenticated;

-- 13. CRONÓMETRO EN VIVO ENTRE DISPOSITIVOS (live.js)
--     Una fila por cuenta con el estado del cronómetro. Los dispositivos la escriben con live_put (solo gana una acción más nueva
--     o el latido del mismo dispositivo dueño) y la escuchan en tiempo real con Supabase Realtime.
create table if not exists public.live_timer (
  uid uuid primary key references auth.users(id) on delete cascade,
  dev text not null check (char_length(dev) between 1 and 40),
  act bigint not null default 0 check (act >= 0),
  run text check (run is null or char_length(run) <= 30),
  sel text not null default '' check (char_length(sel) <= 30),
  mode text not null default 'free' check (mode in ('free', 'pomo')),
  cur integer not null default 0 check (cur between 0 and 86400),
  phase smallint not null default 0 check (phase in (0, 1)),
  rem integer not null default 0 check (rem between 0 and 86400),
  day text not null default '' check (char_length(day) <= 10),
  ds integer not null default 0 check (ds between 0 and 86400),
  at timestamptz not null default now()
);

alter table public.live_timer enable row level security;

drop policy if exists live_timer_select on public.live_timer;
create policy live_timer_select on public.live_timer
  for select to authenticated using (auth.uid() = uid);

drop policy if exists live_timer_insert on public.live_timer;
create policy live_timer_insert on public.live_timer
  for insert to authenticated with check (auth.uid() = uid);

drop policy if exists live_timer_update on public.live_timer;
create policy live_timer_update on public.live_timer
  for update to authenticated using (auth.uid() = uid) with check (auth.uid() = uid);

revoke all on public.live_timer from anon, authenticated;
grant select, insert, update on public.live_timer to authenticated;

create or replace function public.live_put(p_dev text, p_act bigint, p_run text, p_sel text, p_mode text,
  p_cur integer, p_phase integer, p_rem integer, p_day text, p_ds integer)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare r public.live_timer;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  insert into public.live_timer as l (uid, dev, act, run, sel, mode, cur, phase, rem, day, ds, at)
  values (auth.uid(), p_dev, p_act, p_run, coalesce(p_sel, ''), coalesce(p_mode, 'free'), p_cur, p_phase, p_rem, coalesce(p_day, ''), coalesce(p_ds, 0), now())
  on conflict (uid) do update set
    dev = excluded.dev, act = excluded.act, run = excluded.run, sel = excluded.sel, mode = excluded.mode,
    cur = excluded.cur, phase = excluded.phase, rem = excluded.rem, day = excluded.day, ds = excluded.ds, at = excluded.at
  where l.act < excluded.act or (l.act = excluded.act and l.dev = excluded.dev);
  select * into r from public.live_timer where uid = auth.uid();
  return jsonb_build_object('row', to_jsonb(r), 'now', now());
end;
$$;

create or replace function public.live_get()
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  select jsonb_build_object('row', (select to_jsonb(l) from public.live_timer l where l.uid = auth.uid()), 'now', now());
$$;

revoke all on function public.live_put(text, bigint, text, text, text, integer, integer, integer, text, integer), public.live_get() from public, anon;
grant execute on function public.live_put(text, bigint, text, text, text, integer, integer, integer, text, integer), public.live_get() to authenticated;

-- Avisos en tiempo real de los cambios de live_timer (Realtime respeta la RLS: cada uno solo recibe su fila)
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'live_timer') then
    alter publication supabase_realtime add table public.live_timer;
  end if;
end $$;

-- 14. PROGRESO SIN PISADAS ENTRE DISPOSITIVOS (backend.js, pushProg / stashProg)
--     ver   = versión de la fila: sube sola en cada escritura. Un dispositivo solo escribe si la versión no ha cambiado desde que leyó
--             (si otro dispositivo escribió entre medias, vuelve a leer y fusionar en vez de pisarlo).
--     stash = copia de lo último de cada dispositivo al cerrar la app ({dispositivo: datos}). No sustituye a data:
--             la siguiente sincronización de cualquier dispositivo la junta con data y la vacía.
--     Además, una versión antigua de la app (sin contadores por dispositivo, data sin "fmt") ya no puede sobrescribir datos nuevos:
--     recibe un error y no se pierde nada (al recargar la página se actualiza).
--     Se puede ejecutar varias veces sin problema.
alter table public.progress add column if not exists ver bigint not null default 0;
alter table public.progress add column if not exists stash jsonb not null default '{}'::jsonb;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'progress_stash_check' and conrelid = 'public.progress'::regclass) then
    alter table public.progress add constraint progress_stash_check
      check (jsonb_typeof(stash) = 'object' and octet_length(stash::text) < 300000);
  end if;
end $$;

create or replace function public.progress_guard()
returns trigger
language plpgsql
as $$
declare
  of text;
  nf text;
begin
  if tg_op = 'INSERT' then
    new.ver := 1;
  else
    new.ver := old.ver + 1;
    if current_user in ('authenticated', 'anon') then
      of := old.data ->> 'fmt';
      nf := new.data ->> 'fmt';
      if coalesce(of, '') ~ '^[0-9]{1,3}$' and of::int >= 2
         and not (coalesce(nf, '') ~ '^[0-9]{1,3}$' and nf::int >= 2) then
        raise exception 'outdated client: reload the app' using errcode = 'P0001';
      end if;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_progress_guard on public.progress;
create trigger trg_progress_guard
before insert or update on public.progress
for each row execute function public.progress_guard();

-- Copia de cierre: añade (o sustituye) la entrada de este dispositivo en stash, sin tocar data.
create or replace function public.progress_stash(p_dev text, p_data jsonb)
returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if p_dev is null or p_dev !~ '^[A-Za-z0-9-]{1,40}$' then raise exception 'bad device'; end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' or octet_length(p_data::text) > 60000 then raise exception 'bad data'; end if;
  insert into public.progress as g (uid, stash)
  values (auth.uid(), jsonb_build_object(p_dev, p_data))
  on conflict (uid) do update
    set stash = g.stash || jsonb_build_object(p_dev, p_data);
end;
$$;

revoke all on function public.progress_stash(text, jsonb) from public, anon;
grant execute on function public.progress_stash(text, jsonb) to authenticated;

-- 15. RECOMPENSAS DE RACHA (racha.js)
--     Se reclaman en chest_claims con per = 'r:<inicio de la racha>:<día>' (una vez por racha y día, aunque tengas varios dispositivos).
--     chest = cofre que salió ('d1'…'s3') o 'r0' si fue un reductor de racha. Se puede ejecutar varias veces sin problema.
alter table public.chest_claims drop constraint if exists chest_claims_per_check;
alter table public.chest_claims add constraint chest_claims_per_check
  check (per ~ '^([dw]:\d{4}-\d{2}-\d{2}|r:\d{4}-\d{2}-\d{2}:\d{1,4})$');
alter table public.chest_claims drop constraint if exists chest_claims_chest_check;
alter table public.chest_claims add constraint chest_claims_chest_check
  check (chest ~ '^([ds][123]|r0)$');

drop policy if exists chest_claims_insert on public.chest_claims;
create policy chest_claims_insert on public.chest_claims
  for insert to authenticated
  with check (auth.uid() = uid and (
    (per like 'r:%')
    or (chest <> 'r0' and (per like 'd:%') = (chest like 'd%'))
  ));

-- 16. ANUNCIOS Y ENCUESTAS (avisos.js en la app, pestaña «Anuncios» de admin.html)
--     anns        = anuncios (kind 'msg') y encuestas (kind 'poll', con sus opciones).
--     ann_replies = quién lo ha visto (opt null) o qué ha votado (opt = número de opción, desde 0). Una fila por persona y aviso.
--     Los clientes no tocan las tablas: solo pasan por las funciones. Solo vota quien tiene cuenta, y una vez.
--     Necesita la sección 11 (clave de admin). Se puede ejecutar varias veces sin problema.
create table if not exists public.anns (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('msg', 'poll')),
  title text not null check (char_length(title) between 1 and 120),
  body text not null default '' check (char_length(body) <= 1000),
  options jsonb not null default '[]'::jsonb check (jsonb_typeof(options) = 'array'),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  ends_at timestamptz
);
create table if not exists public.ann_replies (
  ann bigint not null references public.anns(id) on delete cascade,
  uid uuid not null references auth.users(id) on delete cascade,
  opt smallint check (opt is null or opt between 0 and 7),
  ts timestamptz not null default now(),
  primary key (ann, uid)
);
alter table public.anns enable row level security;
alter table public.ann_replies enable row level security;
revoke all on public.anns, public.ann_replies from anon, authenticated;

-- App: lo que está abierto ahora, y si esta persona ya lo ha visto o votado
create or replace function public.ann_list() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'kind', x.kind, 'title', x.title, 'body', x.body, 'options', x.options,
           'ends_at', x.ends_at, 'done', x.done) order by x.id), '[]'::jsonb)
  from (select a.*, exists (select 1 from ann_replies r where r.ann = a.id and r.uid = auth.uid()) as done
          from anns a where auth.uid() is not null and a.active and (a.ends_at is null or a.ends_at > now())
         order by a.id desc limit 20) x;
$$;

-- App: marcar como visto (p_opt null) o votar. Devuelve 'ok', 'already' (ya había votado) o 'closed'
create or replace function public.ann_reply(p_id bigint, p_opt integer default null) returns text
language plpgsql security definer set search_path = public as $$
declare a public.anns;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into a from anns where id = p_id and active and (ends_at is null or ends_at > now());
  if not found then return 'closed'; end if;
  if p_opt is not null then
    if a.kind <> 'poll' or p_opt < 0 or p_opt >= jsonb_array_length(a.options) then raise exception 'bad option'; end if;
    if coalesce((auth.jwt()->>'is_anonymous')::boolean, false) then raise exception 'account required'; end if;
  end if;
  insert into ann_replies as r (ann, uid, opt) values (p_id, auth.uid(), p_opt)
    on conflict (ann, uid) do update set opt = excluded.opt, ts = now() where r.opt is null and excluded.opt is not null;
  if not found and p_opt is not null then return 'already'; end if;
  return 'ok';
end $$;

-- Panel: lista con resultados (votes = votos por opción, seen = personas que lo han visto o votado)
create or replace function public.admin_anns(k text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform public._adm(k);
  return (select coalesce(jsonb_agg(to_jsonb(a)
      || jsonb_build_object('open', a.active and (a.ends_at is null or a.ends_at > now()),
           'seen', (select count(*) from ann_replies r where r.ann = a.id),
           'votes', (select coalesce(jsonb_agg((select count(*) from ann_replies r where r.ann = a.id and r.opt = o.i - 1) order by o.i), '[]'::jsonb)
                       from jsonb_array_elements(a.options) with ordinality o(v, i))) order by a.id desc), '[]'::jsonb)
    from (select * from anns order by id desc limit 100) a);
end $$;

create or replace function public.admin_ann_create(k text, p_kind text, p_title text, p_body text, p_options jsonb, p_days integer) returns bigint
language plpgsql security definer set search_path = public, extensions as $$
declare n bigint; o jsonb := '[]'::jsonb;
begin
  perform public._adm(k);
  if p_kind = 'poll' then
    select coalesce(jsonb_agg(trim(v) order by i), '[]'::jsonb) into o from jsonb_array_elements_text(p_options) with ordinality t(v, i) where trim(v) <> '';
    if jsonb_array_length(o) not between 2 and 8 or exists (select 1 from jsonb_array_elements_text(o) v where char_length(v) > 80) then raise exception 'bad options'; end if;
  end if;
  insert into anns (kind, title, body, options, ends_at)
    values (p_kind, trim(p_title), trim(coalesce(p_body, '')), o, case when p_days > 0 then now() + make_interval(days => least(p_days, 365)) end)
    returning id into n;
  return n;
end $$;

-- Cerrar (deja de salir en la app; los resultados se conservan) o volver a abrir
create or replace function public.admin_ann_set(k text, p_id bigint, p_on boolean) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform public._adm(k);
  update anns set active = p_on, ends_at = case when p_on and ends_at <= now() then null else ends_at end where id = p_id;
end $$;

create or replace function public.admin_ann_delete(k text, p_id bigint) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform public._adm(k);
  delete from anns where id = p_id;
end $$;

revoke all on function public.ann_list(), public.ann_reply(bigint, integer) from public, anon;
grant execute on function public.ann_list(), public.ann_reply(bigint, integer) to authenticated;
revoke all on function public.admin_anns(text), public.admin_ann_create(text, text, text, text, jsonb, integer),
  public.admin_ann_set(text, bigint, boolean), public.admin_ann_delete(text, bigint) from public;
grant execute on function public.admin_anns(text), public.admin_ann_create(text, text, text, text, jsonb, integer),
  public.admin_ann_set(text, bigint, boolean), public.admin_ann_delete(text, bigint) to anon, authenticated;

-- 17. REACCIONES ENTRE AMIGOS (reacciones.js)
--     Una reacción por persona, destinatario y día (el día cambia a las 4:00, hora de Madrid). emo = número de emoji, desde 0.
--     Los clientes no tocan la tabla: solo pasan por las funciones. Se puede ejecutar varias veces sin problema.
create table if not exists public.reactions (
  day date not null,
  from_uid uuid not null references auth.users(id) on delete cascade,
  to_uid uuid not null references auth.users(id) on delete cascade,
  emo smallint not null check (emo between 0 and 4),
  ts timestamptz not null default now(),
  primary key (day, from_uid, to_uid),
  check (from_uid <> to_uid)
);
create index if not exists reactions_from_idx on public.reactions (from_uid);
create index if not exists reactions_to_idx on public.reactions (to_uid);
alter table public.reactions enable row level security;
revoke all on public.reactions from anon, authenticated;

create or replace function public._react_day() returns date
language sql stable set search_path = public as $$
  select ((now() at time zone 'Europe/Madrid') - interval '4 hours')::date;
$$;

-- Reacciones de hoy: f = quién, t = a quién, e = emoji, n = nombre de quien reacciona
create or replace function public.react_list() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('f', r.from_uid, 't', r.to_uid, 'e', r.emo, 'n', p.nickname) order by r.ts), '[]'::jsonb)
    from reactions r join profiles p on p.id = r.from_uid
   where auth.uid() is not null and r.day = public._react_day();
$$;

-- Poner o cambiar (p_emo 0-4) o quitar (p_emo null) tu reacción de hoy a alguien
create or replace function public.react_put(p_to uuid, p_emo integer default null) returns void
language plpgsql security definer set search_path = public as $$
declare d date := public._react_day();
begin
  if auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean, false) then raise exception 'account required'; end if;
  if p_to is null or p_to = auth.uid() or not exists (select 1 from profiles where id = p_to) then raise exception 'bad target'; end if;
  delete from reactions where from_uid = auth.uid() and day < d - 7;
  if p_emo is null then
    delete from reactions where day = d and from_uid = auth.uid() and to_uid = p_to;
  else
    if p_emo not between 0 and 4 then raise exception 'bad emoji'; end if;
    insert into reactions (day, from_uid, to_uid, emo) values (d, auth.uid(), p_to, p_emo)
      on conflict (day, from_uid, to_uid) do update set emo = excluded.emo, ts = now();
  end if;
end $$;

revoke all on function public._react_day(), public.react_list(), public.react_put(uuid, integer) from public, anon, authenticated;
grant execute on function public.react_list(), public.react_put(uuid, integer) to authenticated;


-- 18. MISIÓN EXCLUSIVA «JOHN PORK» (johnpork.js)
--     Estudia 6 h entre el 1 y el 3 de enero de 2027 y te llevas su tarjeta de perfil. Solo hay 3 en toda la app.
--     Quién se la lleva se decide aquí y no en el móvil de cada uno: la función comprueba la fecha, las horas guardadas en progress
--     y las plazas que quedan, de una petición en una (advisory lock), así que dos personas a la vez no pueden coger la misma plaza.
--     Los clientes no tocan la tabla: solo pasan por las funciones. Se puede ejecutar varias veces sin problema.
--     Si cambias las horas, los días o la fecha límite, cámbialos también en JPK (johnpork.js).
create table if not exists public.johnpork_claims (
  slot smallint primary key check (slot between 1 and 3),
  uid uuid not null unique references auth.users(id) on delete cascade,
  ts timestamptz not null default now()
);
alter table public.johnpork_claims enable row level security;
revoke all on public.johnpork_claims from anon, authenticated;

-- Plazas ocupadas (s = número, n = nombre) y la mía, si la tengo
create or replace function public.johnpork_state() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'mine', (select c.slot from johnpork_claims c where c.uid = auth.uid()),
    'who', (select coalesce(jsonb_agg(jsonb_build_object('s', c.slot, 'n', coalesce(p.nickname, '')) order by c.slot), '[]'::jsonb)
              from johnpork_claims c left join profiles p on p.id = c.uid))
   where auth.uid() is not null;
$$;

-- Pedir la tarjeta. Devuelve {r: 'ok' | 'mine' | 'full' | 'closed' | 'hours', slot}
create or replace function public.johnpork_claim() returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); n smallint; secs bigint;
begin
  if me is null or coalesce((auth.jwt()->>'is_anonymous')::boolean, false) then raise exception 'account required'; end if;
  perform pg_advisory_xact_lock(hashtext('johnpork_claims'));
  select slot into n from johnpork_claims where uid = me;
  if found then return jsonb_build_object('r', 'mine', 'slot', n); end if;
  if now() >= timestamptz '2027-01-04 00:00:00+01' then return jsonb_build_object('r', 'closed'); end if;
  select min(g) into n from generate_series(1, 3) g where not exists (select 1 from johnpork_claims c where c.slot = g);
  if n is null then return jsonb_build_object('r', 'full'); end if;
  select coalesce(sum(case when x.t ~ '^[0-9]{1,5}$' then least(x.t::int, 86400) else 0 end), 0) into secs
    from progress p, unnest(array['2027-01-01', '2027-01-02', '2027-01-03']) d(k), lateral (select p.data #>> array['hist', d.k, 't'] as t) x
   where p.uid = me;
  if secs < 6 * 3600 then return jsonb_build_object('r', 'hours', 'secs', secs); end if;
  insert into johnpork_claims (slot, uid) values (n, me);
  return jsonb_build_object('r', 'ok', 'slot', n);
end $$;

revoke all on function public.johnpork_state(), public.johnpork_claim() from public, anon, authenticated;
grant execute on function public.johnpork_state(), public.johnpork_claim() to authenticated;
