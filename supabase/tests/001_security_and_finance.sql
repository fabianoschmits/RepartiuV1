-- Execute com `supabase test db` em Supabase LOCAL. Todos os dados são revertidos.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public,extensions;
select no_plan();
insert into auth.users(id,aud,role,email) values
('a0000000-0000-4000-8000-000000000001','authenticated','authenticated','owner-a@example.invalid'),
('a0000000-0000-4000-8000-000000000002','authenticated','authenticated','owner-b@example.invalid');
insert into public.profiles(id,full_name,city,phone_digits) values
('a0000000-0000-4000-8000-000000000001','Organizador A','Venâncio Aires','51999999999'),
('a0000000-0000-4000-8000-000000000002','Organizador B','Porto Alegre','51999999998');
insert into public.events(id,owner_id,title,status) values
('10000000-0000-4000-8000-000000000001','a0000000-0000-4000-8000-000000000001','Evento A','open'),
('10000000-0000-4000-8000-000000000002','a0000000-0000-4000-8000-000000000002','Evento B','open');
insert into public.event_finance(event_id,receiver_name,pix_key) values
('10000000-0000-4000-8000-000000000001','Rafael','PIX-FICTICIO-A'),('10000000-0000-4000-8000-000000000002','Mariana','PIX-FICTICIO-B');
insert into public.event_invites(event_id,code) values
('10000000-0000-4000-8000-000000000001',repeat('a',48)),('10000000-0000-4000-8000-000000000002',repeat('b',48));
insert into public.event_participants(id,event_id,display_name,source) values
('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','Rafael','organizer'),
('20000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000001','Bruno','guest'),
('20000000-0000-4000-8000-000000000003','10000000-0000-4000-8000-000000000002','Mariana','organizer');
insert into repartiu_private.guest_access(event_id,participant_id,token_hash) values
('10000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000002',extensions.digest(repeat('c',64),'sha256'));
select ok(not has_table_privilege('anon','public.event_participants','SELECT'),'anon não lista participantes');
select ok(not has_table_privilege('anon','public.payments','SELECT'),'anon não lista pagamentos');
select ok(not has_table_privilege('authenticated','public.payments','UPDATE'),'nem organizador altera pagamento por UPDATE direto');
select ok(not has_function_privilege('anon','public.server_guest_get(uuid,text)','EXECUTE'),'RPC de convidado não disponível diretamente para anon');
select ok(not has_function_privilege('authenticated','public.server_submit_payment(uuid,text,uuid,bigint,uuid,uuid,text)','EXECUTE'),'RPC server-only também negada a authenticated');
select ok(not has_schema_privilege('anon','repartiu_private','USAGE'),'schema de segredos fora da API');
select ok(not has_table_privilege('authenticated','repartiu_private.guest_access','SELECT'),'hashes inacessíveis');
select is((select public from storage.buckets where id='repartiu-private'),false,'bucket privado');
select ok(not exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname in ('public','repartiu_private') and c.relname in ('profiles','events','event_staff','event_finance','event_invites','event_participants','event_documents','invoices','invoice_items','expenses','expense_splits','settlement_versions','settlement_lines','payments','credit_transfers','event_activity','shopping_items','guest_access','receiver_access','rate_limits') and not c.relrowsecurity),'todas as tabelas do app com RLS');
set local role authenticated;
select set_config('request.jwt.claim.sub','a0000000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"sub":"a0000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
select is((select count(*) from public.events),1::bigint,'organizador A só vê seu evento');
select is((select count(*) from public.profiles),1::bigint,'perfil isolado');
select is((select count(*) from public.event_participants),2::bigint,'participantes isolados por evento');
select throws_ok($$select public.update_event('10000000-0000-4000-8000-000000000002','{"title":"Invasão"}'::jsonb)$$,'42501','Acesso negado','não altera evento B');
select throws_ok($$update public.payments set status='confirmed'$$,'42501',null,'sem UPDATE direto em pagamento');
select lives_ok($$select public.add_expense('10000000-0000-4000-8000-000000000001','Carne','Alimentação',100,'20000000-0000-4000-8000-000000000001')$$,'organizador cria despesa própria');
select is(public.close_rate('10000000-0000-4000-8000-000000000001'),1,'fecha primeira versão');
select is((select sum(share_cents)::bigint from public.settlement_lines),100::bigint,'rateio preserva total');
select is((select due_cents from public.settlement_lines where participant_id='20000000-0000-4000-8000-000000000002'),50::bigint,'saldo correto');
reset role;
select set_config('request.jwt.claim.sub','',true);
select set_config('request.jwt.claims','{}',true);
set local role service_role;
select ok(not (public.server_public_invite(repeat('a',48)) ? 'pix_key'),'convite público não revela Pix');
select ok(not (public.server_public_invite(repeat('a',48)) ? 'participants'),'convite público não enumera pessoas');
select is(jsonb_array_length(public.server_guest_get('10000000-0000-4000-8000-000000000001',repeat('c',64))->'participants'),1,'convidado vê só sua própria cota');
select throws_ok($$select public.server_guest_get('10000000-0000-4000-8000-000000000002',repeat('c',64))$$,'42501','Acesso individual inválido','token não atravessa eventos');
select throws_ok($$select public.server_guest_upload_context('10000000-0000-4000-8000-000000000001',repeat('c',64),'20000000-0000-4000-8000-000000000001')$$,'42501','Acesso individual inválido','não anexa prova em nome de outra pessoa');
select lives_ok($$select public.server_rsvp_v2(repeat('b',48),'Convidado B','51999999999',repeat('d',64),'30000000-0000-4000-8000-000000000001','{"eats":true,"drinks_soft":true,"drinks_alcohol":false}', '[{"name":"Criança","kind":"child","age_years":8}]')$$,'convidado confirma presença e criança sem Auth');
select lives_ok($$select public.server_rsvp_v2(repeat('b',48),'Convidado B','51999999999',repeat('d',64),'30000000-0000-4000-8000-000000000001','{"eats":true,"drinks_soft":true,"drinks_alcohol":false}', '[{"name":"Criança","kind":"child","age_years":8}]')$$,'retry idempotente');
select throws_ok($$select public.server_rsvp_v2(repeat('b',48),'Convidado B','51999999999',repeat('e',64),'30000000-0000-4000-8000-000000000001','{}','[{"name":"Criança","kind":"child","age_years":8}]')$$,'42501','Solicitação inválida','retry não entrega acesso com token divergente');
select lives_ok($$select public.server_submit_group_payment('10000000-0000-4000-8000-000000000001',repeat('c',64),50,'30000000-0000-4000-8000-000000000002')$$,'convidado informa pagamento');
select throws_ok($$select public.server_submit_group_payment('10000000-0000-4000-8000-000000000001',repeat('c',64),51,'30000000-0000-4000-8000-000000000003')$$,'P0001','Já existe um pagamento em conferência','não duplica pagamento pendente');
reset role;
select is((select count(*) from public.event_participants where event_id='10000000-0000-4000-8000-000000000002'),3::bigint,'retry não duplica acompanhante');
select is((select status from public.payments where request_id='30000000-0000-4000-8000-000000000002'),'submitted','enviar comprovante não confirma pagamento');
set local role authenticated;
select set_config('request.jwt.claim.sub','a0000000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"sub":"a0000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
select lives_ok($$select public.review_payment('10000000-0000-4000-8000-000000000001',(select id from public.payments where request_id='30000000-0000-4000-8000-000000000002'),true,50,'Conferido no banco')$$,'organizador confirma');
select lives_ok($$select public.add_expense('10000000-0000-4000-8000-000000000001','Gelo extra','Outros',2,'20000000-0000-4000-8000-000000000001',p_adjust_reason=>'Compra extra')$$,'despesa extra cria nova versão');
select is((select current_version from public.events where id='10000000-0000-4000-8000-000000000001'),2,'versão incrementada');
select is((select balance_cents from public.organizer_balances('10000000-0000-4000-8000-000000000001') where participant_id='20000000-0000-4000-8000-000000000002'),1::bigint,'pagamento anterior preservado');
select is((select count(*) from public.settlement_versions),2::bigint,'snapshots antigos preservados');
select lives_ok($$select public.revoke_guest_access('10000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000002')$$,'organizador revoga acesso');
reset role;
select set_config('request.jwt.claim.sub','',true);
select set_config('request.jwt.claims','{}',true);
set local role service_role;
select throws_ok($$select public.server_guest_get('10000000-0000-4000-8000-000000000001',repeat('c',64))$$,'42501','Acesso individual inválido','token revogado deixa de funcionar');
reset role;
select * from finish();
rollback;
