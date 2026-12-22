-- MMS private media bucket: paths are <workspace_uuid>/<user_uuid>/<filename>.
create policy "MMS media workspace members read"
  on storage.objects for select
  using (
    bucket_id = 'mms-media'
    and public.is_workspace_member((storage.foldername(name))[1]::uuid)
  );

create policy "MMS media editors upload own folder"
  on storage.objects for insert
  with check (
    bucket_id = 'mms-media'
    and public.has_workspace_role((storage.foldername(name))[1]::uuid, ARRAY['owner','admin','editor']::text[])
    and (storage.foldername(name))[2] = auth.uid()::text
  );

create policy "MMS media editors update own folder"
  on storage.objects for update
  using (
    bucket_id = 'mms-media'
    and public.has_workspace_role((storage.foldername(name))[1]::uuid, ARRAY['owner','admin','editor']::text[])
    and (storage.foldername(name))[2] = auth.uid()::text
  )
  with check (
    bucket_id = 'mms-media'
    and public.has_workspace_role((storage.foldername(name))[1]::uuid, ARRAY['owner','admin','editor']::text[])
    and (storage.foldername(name))[2] = auth.uid()::text
  );

create policy "MMS media editors delete own folder"
  on storage.objects for delete
  using (
    bucket_id = 'mms-media'
    and public.has_workspace_role((storage.foldername(name))[1]::uuid, ARRAY['owner','admin','editor']::text[])
    and (storage.foldername(name))[2] = auth.uid()::text
  );
