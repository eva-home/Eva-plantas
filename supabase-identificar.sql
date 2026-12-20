-- EVA · límite de identificaciones por foto (Pl@ntNet).
-- Cómo usarlo: Supabase → SQL Editor → New query → pega TODO → Run. Se puede repetir sin problema.
-- Solo crea UNA tabla nueva y UNA función. No cambia user_plants, readings, waterings ni las fotos.

-- Cuántas fotos identificó cada persona cada día (no guarda fotos ni resultados)
create table if not exists public.identify_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  used integer not null default 0 check (used >= 0),
  primary key (user_id, day)
);
create index if not exists identify_usage_day_idx on public.identify_usage (day);

-- Nadie puede leerla ni cambiarla desde la app: solo la función de abajo
alter table public.identify_usage enable row level security;
revoke all on table public.identify_usage from anon, authenticated;

-- Descuenta un uso a quien está conectado. Devuelve cuántos le quedan hoy,
-- -1 si ya usó los suyos o -2 si se acabó el total del día entre todos.
create or replace function public.eva_identificar_usar()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  por_persona constant integer := 10;   -- fotos al día por persona
  por_todos   constant integer := 300;  -- total al día; deja 200 de las 500 para la Guía
  yo  uuid := (select auth.uid());
  hoy date := (now() at time zone 'utc')::date;  -- Pl@ntNet reinicia a medianoche UTC
  mios integer;
  total integer;
begin
  if yo is null then
    raise exception 'Sin sesión' using errcode = '42501';
  end if;

  -- Una petición a la vez, para que dos fotos juntas no se salten el límite
  perform pg_advisory_xact_lock(hashtext('eva_identificar'));

  select coalesce(sum(used), 0) into total from public.identify_usage where day = hoy;
  select coalesce(max(used), 0) into mios from public.identify_usage where day = hoy and user_id = yo;
  if mios >= por_persona then return -1; end if;
  if total >= por_todos then return -2; end if;

  insert into public.identify_usage as u (user_id, day, used) values (yo, hoy, 1)
  on conflict (user_id, day) do update set used = u.used + 1
  returning u.used into mios;

  -- Borra conteos de hace más de 30 días
  delete from public.identify_usage where day < hoy - 30;
  return por_persona - mios;
end;
$$;

revoke all on function public.eva_identificar_usar() from public, anon;
grant execute on function public.eva_identificar_usar() to authenticated;
