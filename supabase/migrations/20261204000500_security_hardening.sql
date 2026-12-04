begin;
revoke execute on all functions in schema repartiu_private from public,anon,authenticated;
grant execute on function repartiu_private.is_owner(uuid),repartiu_private.can_manage(uuid) to authenticated;
-- Remove any inherited default grants on the app's private schema/tables.
revoke all on all tables in schema repartiu_private from public,anon,authenticated;
-- Explicitly prevent direct mutations of app financial records even by authenticated managers.
-- The database owner/service_role can bypass RLS; never send service keys to clients.
do $$ declare t text;begin foreach t in array array['events','event_staff','event_finance','event_invites','event_participants','event_documents','invoices','invoice_items','expenses','expense_splits','settlement_versions','settlement_lines','payments','credit_transfers','event_activity','shopping_items'] loop
 execute format('revoke insert,update,delete,truncate,references,trigger on public.%I from public,anon,authenticated',t);
end loop;end $$;
commit;
