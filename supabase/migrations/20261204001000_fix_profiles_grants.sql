-- Garante permissões completas de leitura/escrita para authenticated em public.profiles (protegido por RLS id = auth.uid())
grant select, insert, update on public.profiles to authenticated;
