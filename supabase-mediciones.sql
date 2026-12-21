-- EVA · "Medir humedad" en 3 puntos: guarda también los 3 valores de cada medición (opcional).
-- Cómo usarlo: Supabase → SQL Editor → New query → pega TODO → Run. Se puede repetir sin problema.
-- Solo AGREGA una columna vacía a "readings". No borra ni cambia datos, políticas (RLS) ni otras tablas.
-- Sin esto la app funciona igual: guarda el promedio y no guarda los 3 valores.

alter table public.readings add column if not exists points numeric[];

comment on column public.readings.points is 'Valores de cada punto medido (Medir humedad); moisture es su promedio';

-- Para que la API de Supabase vea la columna nueva de inmediato
notify pgrst, 'reload schema';
