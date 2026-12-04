begin;
-- O navegador de um convidado não tem Auth nem acesso direto ao banco.
-- As funções server_* são exclusivas do backend (service_role). Não exponha uma RPC genérica.
create function repartiu_private.invite_event(p_code text) returns uuid language sql stable security definer set search_path='' as $$
 select i.event_id from public.event_invites i join public.events e on e.id=i.event_id
 where i.code=p_code and i.active and (i.expires_at is null or i.expires_at>now()) and e.status<>'draft';
$$;
create function repartiu_private.guest_identity(p_event uuid,p_token text) returns uuid language sql stable security definer set search_path='' as $$
 select a.participant_id from repartiu_private.guest_access a join public.event_participants p on p.event_id=a.event_id and p.id=a.participant_id
 where a.event_id=p_event and p_token ~ '^[a-f0-9]{64}$' and a.token_hash=extensions.digest(p_token,'sha256') and a.revoked_at is null and a.expires_at>now();
$$;
create function repartiu_private.guest_target(p_event uuid,p_token text,p_target uuid) returns uuid language plpgsql stable security definer set search_path='' as $$
declare g uuid; t uuid;begin g:=repartiu_private.guest_identity(p_event,p_token);if g is null then raise exception 'Acesso individual inválido' using errcode='42501';end if;t:=coalesce(p_target,g);
 if not exists(select 1 from public.event_participants p where p.event_id=p_event and p.id=t and (p.id=g or p.parent_id=g)) then raise exception 'Acesso individual inválido' using errcode='42501';end if;return t;end $$;
create function public.server_rate_limit(p_bucket text,p_fingerprint text,p_limit integer default 15,p_window_seconds integer default 60) returns boolean language plpgsql security definer set search_path='' as $$
declare w timestamptz; h integer;begin
 if char_length(p_bucket) not between 1 and 60 or p_fingerprint !~ '^[a-f0-9]{64}$' or p_limit not between 1 and 500 or p_window_seconds not between 10 and 3600 then raise exception 'Parâmetros inválidos';end if;
 w:=to_timestamp(floor(extract(epoch from now())/p_window_seconds)*p_window_seconds);
 insert into repartiu_private.rate_limits as rl(bucket,fingerprint,window_start,hits) values(p_bucket,p_fingerprint,w,1) on conflict(bucket,fingerprint,window_start) do update set hits=rl.hits+1 returning hits into h;return h<=p_limit;
end $$;
-- Chamada pública mediada pelo backend: apenas os campos necessários ao convite.
create function public.server_public_invite(p_code text) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('event_id',e.id,'title',e.title,'category',e.category,'description',e.description,'status',e.status,'starts_at',e.starts_at,'ends_at',e.ends_at,'timezone',e.timezone,'rsvp_deadline',e.rsvp_deadline,'payment_deadline',e.payment_deadline,'place_name',e.place_name,'address',e.address,'latitude',e.latitude,'longitude',e.longitude,'cover_preset',e.cover_preset,'cover_document_id',e.cover_document_id,
 'confirmed_count',(select count(*) from public.event_participants p where p.event_id=e.id and p.status='confirmed'),
 'max_participants',e.max_participants,'estimated_cents',case when e.show_cost_estimate then e.estimated_cents else null end,
 'rsvp_open',e.status in ('open','live') and (e.rsvp_deadline is null or e.rsvp_deadline>now()),'organizer',(select full_name from public.profiles where id=e.owner_id))
 from public.events e where e.id=repartiu_private.invite_event(p_code);
$$;
-- O backend gera o segredo de 256 bits; retries devem trazer o MESMO token e UUID de operação.
-- O nome nunca funciona como senha. Nomes iguais são permitidos; revisão do organizador resolve homônimos.
create function public.server_rsvp(p_code text,p_name text,p_token text,p_request uuid,p_adults integer default 0,p_children integer default 0) returns jsonb language plpgsql security definer set search_path='' as $$
declare e public.events;v uuid;existing uuid;i integer;cnt integer;cap integer;
begin
 if p_token is null or p_token !~ '^[a-f0-9]{64}$' or p_request is null or char_length(btrim(coalesce(p_name,''))) not between 1 and 100 or p_adults not between 0 and 10 or p_children not between 0 and 10 or p_adults is null or p_children is null then raise exception 'Dados inválidos';end if;
 v:=repartiu_private.invite_event(p_code);if v is null then raise exception 'Convite indisponível';end if;e:=repartiu_private.lock_event(v);
 if repartiu_private.invite_event(p_code) is distinct from e.id then raise exception 'Convite indisponível';end if;
 select id into existing from public.event_participants where event_id=e.id and request_id=p_request;
 if existing is not null then if repartiu_private.guest_identity(e.id,p_token) is distinct from existing then raise exception 'Solicitação inválida' using errcode='42501';end if;return jsonb_build_object('event_id',e.id,'participant_id',existing);end if;
 if e.status not in ('open','live') or (e.rsvp_deadline is not null and e.rsvp_deadline<=now()) then raise exception 'Confirmações encerradas';end if;
 select count(*) into cnt from public.event_participants where event_id=e.id and status='confirmed';cap:=coalesce(e.max_participants,500);
 if cnt+1+p_adults+p_children>cap then raise exception 'Limite de participantes';end if;
 insert into public.event_participants(event_id,display_name,source,request_id) values(e.id,btrim(p_name),'guest',p_request) returning id into v;
 insert into repartiu_private.guest_access(event_id,participant_id,token_hash) values(e.id,v,extensions.digest(p_token,'sha256'));
 for i in 1..p_adults loop insert into public.event_participants(event_id,display_name,source,parent_id,kind) values(e.id,left(btrim(p_name),72)||' · acompanhante '||i,'guest',v,'adult');end loop;
 for i in 1..p_children loop insert into public.event_participants(event_id,display_name,source,parent_id,kind,weight_bps) values(e.id,left(btrim(p_name),72)||' · criança '||i,'guest',v,'child',5000);end loop;
 perform repartiu_private.log_action(e.id,'guest_rsvp','{}'::jsonb,v);return jsonb_build_object('event_id',e.id,'participant_id',v);
end $$;
-- Reemissão privada pelo organizador; invalida o segredo anterior imediatamente.
create function public.issue_guest_access(p_event uuid,p_participant uuid) returns text language plpgsql security definer set search_path='' as $$
declare t text;begin perform repartiu_private.require_manager(p_event);perform repartiu_private.lock_event(p_event);
 if not exists(select 1 from public.event_participants where event_id=p_event and id=p_participant) then raise exception 'Participante inválido';end if;
 t:=encode(extensions.gen_random_bytes(32),'hex');insert into repartiu_private.guest_access(event_id,participant_id,token_hash) values(p_event,p_participant,extensions.digest(t,'sha256')) on conflict(participant_id) do update set token_hash=excluded.token_hash,revoked_at=null,expires_at=now()+interval '365 days';
 perform repartiu_private.log_action(p_event,'guest_access_issued',jsonb_build_object('participant_id',p_participant));return t;end $$;
create function public.revoke_guest_access(p_event uuid,p_participant uuid) returns void language plpgsql security definer set search_path='' as $$
begin perform repartiu_private.require_manager(p_event);perform repartiu_private.lock_event(p_event);update repartiu_private.guest_access set revoked_at=now() where event_id=p_event and participant_id=p_participant;perform repartiu_private.log_action(p_event,'guest_access_revoked',jsonb_build_object('participant_id',p_participant));end $$;
create function public.server_guest_get(p_event uuid,p_token text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare g uuid;e public.events;participants jsonb;finance jsonb;
begin g:=repartiu_private.guest_identity(p_event,p_token);if g is null then raise exception 'Acesso individual inválido' using errcode='42501';end if;select * into e from public.events where id=p_event;
 select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'name',p.display_name,'status',p.status,'weight_bps',p.weight_bps,'kind',p.kind,'share_cents',l.share_cents,'advanced_cents',l.advanced_cents,'balance_cents',repartiu_private.net_balance(p_event,p.id),
 'payments',coalesce((select jsonb_agg(jsonb_build_object('id',x.id,'status',x.status,'claimed_cents',x.claimed_cents,'confirmed_cents',x.confirmed_cents,'method',x.method,'proof_document_id',x.proof_document_id,'review_note',x.review_note,'created_at',x.created_at) order by x.created_at desc) from public.payments x where x.event_id=p_event and x.participant_id=p.id),'[]'::jsonb)) order by (p.id=g) desc,p.created_at),'[]'::jsonb) into participants
 from public.event_participants p left join public.settlement_lines l on l.event_id=e.id and l.version=e.current_version and l.participant_id=p.id where p.event_id=e.id and (p.id=g or p.parent_id=g);
 if e.status in ('closed','done') and exists(select 1 from public.event_participants p where p.id=g and p.status='confirmed') then select jsonb_build_object('receiver_name',receiver_name,'pix_key',pix_key,'pix_key_type',pix_key_type,'receiver_city',receiver_city) into finance from public.event_finance where event_id=e.id;end if;
 return jsonb_build_object('event_id',e.id,'title',e.title,'event_status',e.status,'payment_deadline',e.payment_deadline,'current_version',e.current_version,'participant_id',g,'participants',participants,'finance',finance);
end $$;
create function public.server_guest_cancel(p_event uuid,p_token text) returns void language plpgsql security definer set search_path='' as $$
declare e public.events;g uuid;begin e:=repartiu_private.lock_event(p_event);g:=repartiu_private.guest_target(p_event,p_token,null);
 if e.status not in ('open','live') or (e.rsvp_deadline is not null and e.rsvp_deadline<=now()) then raise exception 'Fale com o organizador';end if;
 if exists(select 1 from public.expenses x join public.event_participants p on p.id=x.payer_id where x.event_id=p_event and x.voided_at is null and (p.id=g or p.parent_id=g)) then raise exception 'Há compras adiantadas: fale com o organizador';end if;
 update public.event_participants set status='cancelled' where event_id=p_event and (id=g or parent_id=g);perform repartiu_private.log_action(p_event,'guest_cancelled','{}'::jsonb,g);end $$;
-- Preflight da prova. Faça upload no servidor, depois registre e associe ao pagamento.
create function public.server_guest_upload_context(p_event uuid,p_token text,p_participant uuid) returns uuid language plpgsql security definer set search_path='' as $$
declare t uuid;e public.events;begin e:=repartiu_private.lock_event(p_event);t:=repartiu_private.guest_target(p_event,p_token,p_participant);
 if e.status<>'closed' or coalesce(repartiu_private.net_balance(p_event,t),0)<=0 then raise exception 'Não há saldo para pagar';end if;return t;end $$;
create function public.server_register_guest_proof(p_event uuid,p_token text,p_participant uuid,p_id uuid,p_mime text,p_size bigint,p_name text) returns uuid language plpgsql security definer set search_path='' as $$
declare t uuid;path text:=p_event::text||'/'||p_id::text;begin t:=public.server_guest_upload_context(p_event,p_token,p_participant);
 if not exists(select 1 from storage.objects where bucket_id='repartiu-private' and name=path) then raise exception 'Arquivo não encontrado';end if;
 insert into public.event_documents(id,event_id,participant_id,kind,object_path,mime_type,byte_size,original_name) values(p_id,p_event,t,'payment_proof',path,p_mime,p_size,p_name);return p_id;end $$;
create function public.server_submit_payment(p_event uuid,p_token text,p_participant uuid,p_amount bigint,p_request uuid,p_proof uuid default null,p_note text default '') returns uuid language plpgsql security definer set search_path='' as $$
declare t uuid;g uuid;e public.events;v uuid;net bigint;begin e:=repartiu_private.lock_event(p_event);g:=repartiu_private.guest_target(p_event,p_token,null);t:=repartiu_private.guest_target(p_event,p_token,p_participant);
 if p_request is null then raise exception 'Identificador obrigatório';end if;select id into v from public.payments where event_id=p_event and participant_id=t and request_id=p_request;if v is not null then return v;end if;
 net:=repartiu_private.net_balance(p_event,t);if e.status<>'closed' or net is null or p_amount is null or p_amount<=0 or p_amount>net then raise exception 'Valor acima do saldo ou rateio indisponível';end if;
 if p_proof is not null and not exists(select 1 from public.event_documents where event_id=p_event and id=p_proof and participant_id=t and kind='payment_proof') then raise exception 'Comprovante inválido' using errcode='42501';end if;
 if exists(select 1 from public.payments where event_id=p_event and participant_id=t and status='submitted') then raise exception 'Já existe um pagamento em conferência';end if;
 insert into public.payments(event_id,participant_id,settlement_version,request_id,claimed_cents,proof_document_id,guest_note) values(p_event,t,e.current_version,p_request,p_amount,p_proof,coalesce(p_note,'')) returning id into v;
 perform repartiu_private.log_action(p_event,'guest_payment_submitted',jsonb_build_object('payment_id',v),g);return v;end $$;
-- Escopo da leitura de arquivo. URL assinada somente para esse path e por poucos minutos.
create function public.server_guest_document(p_event uuid,p_token text,p_document uuid) returns text language plpgsql stable security definer set search_path='' as $$
declare g uuid;path text;begin g:=repartiu_private.guest_target(p_event,p_token,null);select d.object_path into path from public.event_documents d where d.id=p_document and d.event_id=p_event and d.kind='payment_proof' and exists(select 1 from public.event_participants p where p.id=d.participant_id and (p.id=g or p.parent_id=g));return path;end $$;
create function public.server_public_cover(p_code text,p_document uuid) returns text language sql stable security definer set search_path='' as $$
 select d.object_path from public.events e join public.event_documents d on d.id=e.cover_document_id and d.event_id=e.id where e.id=repartiu_private.invite_event(p_code) and e.status<>'cancelled' and d.id=p_document and d.kind='cover';
$$;
-- Recebedor delegado não precisa abrir conta. Token separado, com escopo financeiro.
alter table repartiu_private.receiver_access add column accepted_at timestamptz;
create function repartiu_private.receiver_valid(p_event uuid,p_token text,p_accepted boolean default true) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from repartiu_private.receiver_access a where a.event_id=p_event and p_token ~ '^[a-f0-9]{64}$' and a.token_hash=extensions.digest(p_token,'sha256') and a.revoked_at is null and a.expires_at>now() and (not p_accepted or a.accepted_at is not null));
$$;
create function public.issue_receiver_access(p_event uuid) returns text language plpgsql security definer set search_path='' as $$
declare t text;begin if not repartiu_private.is_owner(p_event) then raise exception 'Acesso negado' using errcode='42501';end if;perform repartiu_private.lock_event(p_event);t:=encode(extensions.gen_random_bytes(32),'hex');insert into repartiu_private.receiver_access(event_id,token_hash) values(p_event,extensions.digest(t,'sha256')) on conflict(event_id) do update set token_hash=excluded.token_hash,revoked_at=null,accepted_at=null,expires_at=now()+interval '365 days';perform repartiu_private.log_action(p_event,'receiver_access_issued');return t;end $$;
create function public.revoke_receiver_access(p_event uuid) returns void language plpgsql security definer set search_path='' as $$ begin if not repartiu_private.is_owner(p_event) then raise exception 'Acesso negado' using errcode='42501';end if;perform repartiu_private.lock_event(p_event);update repartiu_private.receiver_access set revoked_at=now() where event_id=p_event;perform repartiu_private.log_action(p_event,'receiver_access_revoked');end $$;
create function public.server_receiver_accept(p_event uuid,p_token text) returns void language plpgsql security definer set search_path='' as $$ begin perform repartiu_private.lock_event(p_event);if not repartiu_private.receiver_valid(p_event,p_token,false) then raise exception 'Acesso negado' using errcode='42501';end if;update repartiu_private.receiver_access set accepted_at=coalesce(accepted_at,now()) where event_id=p_event;end $$;
create function public.organizer_balances(p_event uuid) returns table(participant_id uuid,display_name text,balance_cents bigint) language plpgsql stable security definer set search_path='' as $$
begin perform repartiu_private.require_manager(p_event);return query select l.participant_id,l.display_name,repartiu_private.net_balance(p_event,l.participant_id) from public.events e join public.settlement_lines l on l.event_id=e.id and l.version=e.current_version where e.id=p_event;end $$;
create function public.server_receiver_get(p_event uuid,p_token text) returns jsonb language plpgsql stable security definer set search_path='' as $$
begin if not repartiu_private.receiver_valid(p_event,p_token) then raise exception 'Acesso negado' using errcode='42501';end if;
 return (select jsonb_build_object('event_id',e.id,'title',e.title,'status',e.status,'participants',coalesce((select jsonb_agg(jsonb_build_object('id',l.participant_id,'name',l.display_name,'balance_cents',repartiu_private.net_balance(e.id,l.participant_id),'payments',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'status',p.status,'claimed_cents',p.claimed_cents,'confirmed_cents',p.confirmed_cents,'proof_document_id',p.proof_document_id,'method',p.method,'created_at',p.created_at)) from public.payments p where p.event_id=e.id and p.participant_id=l.participant_id),'[]'::jsonb))) from public.settlement_lines l where l.event_id=e.id and l.version=e.current_version),'[]'::jsonb)) from public.events e where e.id=p_event);end $$;
create function public.server_receiver_review(p_event uuid,p_token text,p_payment uuid,p_confirm boolean,p_amount bigint default null,p_reason text default '') returns void language plpgsql security definer set search_path='' as $$
begin perform repartiu_private.lock_event(p_event);if not repartiu_private.receiver_valid(p_event,p_token) then raise exception 'Acesso negado' using errcode='42501';end if;perform repartiu_private.review_payment(p_event,p_payment,p_confirm,p_amount,p_reason,true);end $$;
create function public.server_receiver_document(p_event uuid,p_token text,p_document uuid) returns text language plpgsql stable security definer set search_path='' as $$
declare path text;begin if not repartiu_private.receiver_valid(p_event,p_token) then raise exception 'Acesso negado' using errcode='42501';end if;select d.object_path into path from public.event_documents d join public.payments p on p.proof_document_id=d.id and p.event_id=d.event_id where d.event_id=p_event and d.id=p_document and d.kind='payment_proof';return path;end $$;
-- Limpeza de contadores expirados: agendamento server-side, nunca público.
create function public.server_cleanup_rate_limits() returns void language sql security definer set search_path='' as $$ delete from repartiu_private.rate_limits where window_start<now()-interval '2 days'; $$;
do $$ declare f record;begin
 for f in select p.oid::regprocedure sig,p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in ('server_rate_limit','server_public_invite','server_rsvp','issue_guest_access','revoke_guest_access','server_guest_get','server_guest_cancel','server_guest_upload_context','server_register_guest_proof','server_submit_payment','server_guest_document','server_public_cover','issue_receiver_access','revoke_receiver_access','organizer_balances','server_receiver_accept','server_receiver_get','server_receiver_review','server_receiver_document','server_cleanup_rate_limits') loop
 execute format('revoke all on function %s from public,anon,authenticated',f.sig);
 if left(f.proname,7)='server_' then execute format('grant execute on function %s to service_role',f.sig);else execute format('grant execute on function %s to authenticated',f.sig);end if;
 end loop;end $$;
commit;
