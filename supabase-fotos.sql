-- EVA · fotos de plantas: carpeta privada en Supabase Storage.
-- Cómo usarlo: Supabase → SQL Editor → New query → pega TODO → Run. Se puede repetir sin problema.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('plant-photos', 'plant-photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = false, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

-- Cada persona solo accede a su propia carpeta (el nombre de la carpeta es su id de usuario)
drop policy if exists "eva fotos ver" on storage.objects;
create policy "eva fotos ver" on storage.objects for select to authenticated
  using (bucket_id = 'plant-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "eva fotos subir" on storage.objects;
create policy "eva fotos subir" on storage.objects for insert to authenticated
  with check (bucket_id = 'plant-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "eva fotos cambiar" on storage.objects;
create policy "eva fotos cambiar" on storage.objects for update to authenticated
  using (bucket_id = 'plant-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "eva fotos borrar" on storage.objects;
create policy "eva fotos borrar" on storage.objects for delete to authenticated
  using (bucket_id = 'plant-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
