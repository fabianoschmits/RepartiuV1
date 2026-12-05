-- Garante permissão de SELECT em public.profiles para authenticated (necessária para leitura e upsert)
grant select on public.profiles to authenticated;
