begin;
-- Funções de autorização: schema fora da API, search_path fixo, sem recursão de RLS.
create function repartiu_private.is_owner(p_event uuid) returns boolean
language sql stable security definer set search_path = '' as $$
 select auth.uid() is not null and exists(select 1 from public.events e where e.id=p_event and e.owner_id=auth.uid());
$$;
create function repartiu_private.can_manage(p_event uuid) returns boolean
language sql stable security definer set search_path = '' as $$
 select auth.uid() is not null and (exists(select 1 from public.events e where e.id=p_event and e.owner_id=auth.uid())
 or exists(select 1 from public.event_staff s where s.event_id=p_event and s.user_id=auth.uid() and s.active));
$$;
revoke all on function repartiu_private.is_owner(uuid), repartiu_private.can_manage(uuid) from public, anon, authenticated;
grant usage on schema repartiu_private to authenticated;
grant execute on function repartiu_private.is_owner(uuid), repartiu_private.can_manage(uuid) to authenticated;
-- RLS e grants explícitos. Mutação de evento/finanças somente por RPC autorizada.
do $$
declare t text;
begin
 foreach t in array array['profiles','events','event_staff','event_finance','event_invites','event_participants','event_documents','invoices','invoice_items','expenses','expense_splits','settlement_versions','settlement_lines','payments','credit_transfers','event_activity','shopping_items'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on table public.%I from public, anon, authenticated',t);
  execute format('grant select on table public.%I to authenticated',t);
 end loop;
 foreach t in array array['event_staff','event_finance','event_invites','event_participants','event_documents','invoices','invoice_items','expenses','expense_splits','settlement_versions','settlement_lines','payments','credit_transfers','event_activity','shopping_items'] loop
  execute format('create policy manager_read on public.%I for select to authenticated using (repartiu_private.can_manage(event_id))',t);
 end loop;
end $$;
create policy profile_read on public.profiles for select to authenticated using (id=(select auth.uid()));
create policy profile_insert on public.profiles for insert to authenticated with check (id=(select auth.uid()));
create policy profile_update on public.profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
grant insert(id,full_name,city,phone_digits,timezone), update(full_name,city,phone_digits,timezone) on public.profiles to authenticated;
create policy event_read on public.events for select to authenticated using(repartiu_private.can_manage(id));
-- Guests/receivers do not have direct table policies. No guest can enumerate participants.
-- Private tables: no direct permissions, even if schema is granted for helper functions.
alter table repartiu_private.guest_access enable row level security;
alter table repartiu_private.receiver_access enable row level security;
alter table repartiu_private.rate_limits enable row level security;
revoke all on all tables in schema repartiu_private from public, anon, authenticated;
-- No client-side uploads, updates, deletes, or public buckets. Server verifies membership/token,
-- streams verified bytes using its server-only key, then registers the document in SQL.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('repartiu-private','repartiu-private',false,10485760,array['image/jpeg','image/png','image/webp','application/pdf']);
create policy repartiu_manager_read_document on storage.objects for select to authenticated
using(bucket_id='repartiu-private' and exists(select 1 from public.event_documents d where d.object_path=storage.objects.name and repartiu_private.can_manage(d.event_id)));
-- Other projects' bucket policies may be overly broad: audit ALL existing storage policies before deployment.
-- Restrictive policies also protect this bucket from permissive policies added later for client mutations.
create policy repartiu_block_client_upload on storage.objects as restrictive for insert to anon,authenticated with check(bucket_id<>'repartiu-private');
create policy repartiu_block_client_update on storage.objects as restrictive for update to anon,authenticated using(bucket_id<>'repartiu-private') with check(bucket_id<>'repartiu-private');
create policy repartiu_block_client_delete on storage.objects as restrictive for delete to anon,authenticated using(bucket_id<>'repartiu-private');
create policy repartiu_block_anon_read on storage.objects as restrictive for select to anon using(bucket_id<>'repartiu-private');
create policy repartiu_restrict_auth_read on storage.objects as restrictive for select to authenticated using(bucket_id<>'repartiu-private' or exists(select 1 from public.event_documents d where d.object_path=storage.objects.name and repartiu_private.can_manage(d.event_id)));
create function repartiu_private.touch_updated_at() returns trigger language plpgsql set search_path='' as $$ begin new.updated_at=now(); return new; end $$;
create trigger profile_touch before update on public.profiles for each row execute function repartiu_private.touch_updated_at();
create trigger event_touch before update on public.events for each row execute function repartiu_private.touch_updated_at();
create trigger finance_touch before update on public.event_finance for each row execute function repartiu_private.touch_updated_at();
create trigger participant_touch before update on public.event_participants for each row execute function repartiu_private.touch_updated_at();
commit;
