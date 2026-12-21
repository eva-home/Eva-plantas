-- EVA · datos de la maceta y humedad "después de regar" de cada planta.
-- Cómo usarlo: Supabase → SQL Editor → New query → pega TODO → Run. Se puede repetir sin problema.
-- Solo AGREGA columnas vacías a "user_plants". No borra ni cambia datos, políticas (RLS) ni otras tablas.
-- Mientras no lo corras, la app funciona igual que antes y no muestra nada de la maceta.

alter table public.user_plants add column if not exists pot_hole boolean;                    -- ¿la maceta tiene hoyo abajo?
alter table public.user_plants add column if not exists pot_size text;                       -- chica | mediana | grande
alter table public.user_plants add column if not exists pot_asked boolean not null default false; -- ya se le preguntó (una sola vez)
alter table public.user_plants add column if not exists after_water numeric;                 -- humedad medida después del primer riego
alter table public.user_plants add column if not exists after_ask_at timestamptz;            -- primer riego en que se pidió medir

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'user_plants_pot_size_chk') then
    alter table public.user_plants add constraint user_plants_pot_size_chk
      check (pot_size is null or pot_size in ('chica', 'mediana', 'grande'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'user_plants_after_water_chk') then
    alter table public.user_plants add constraint user_plants_after_water_chk
      check (after_water is null or (after_water >= 0 and after_water <= 100));
  end if;
end $$;

-- Para que la API de Supabase vea las columnas nuevas de inmediato
notify pgrst, 'reload schema';
