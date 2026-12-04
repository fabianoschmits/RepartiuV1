begin;
create function repartiu_private.require_manager(p_event uuid) returns void language plpgsql security definer set search_path='' as $$
begin if not repartiu_private.can_manage(p_event) then raise exception 'Acesso negado' using errcode='42501'; end if; end $$;
create function repartiu_private.log_action(p_event uuid,p_action text,p_details jsonb default '{}'::jsonb,p_guest uuid default null) returns void language sql security definer set search_path='' as $$
 insert into public.event_activity(event_id,actor_user_id,actor_participant_id,action,details) values(p_event,auth.uid(),p_guest,p_action,p_details);
$$;
create function repartiu_private.lock_event(p_event uuid) returns public.events language plpgsql security definer set search_path='' as $$
declare e public.events; begin select * into e from public.events where id=p_event for update; if not found then raise exception 'Evento não disponível'; end if; return e; end $$;
create function repartiu_private.signed_amount(p_kind text,p_amount bigint) returns bigint language sql immutable set search_path='' as $$ select case when p_kind='refund' then -p_amount else p_amount end $$;
-- Cálculo compartilhado, em centavos, maior resto com empate por UUID; nenhum float monetário.
create function repartiu_private.calculate(p_event uuid)
returns table(participant_id uuid,display_name text,weight_bps integer,share_cents bigint,advanced_cents bigint)
language sql stable security definer set search_path='' as $$
 with people as (select p.id,p.display_name,p.weight_bps from public.event_participants p where p.event_id=p_event and p.status='confirmed'),
 charges as (select x.* from public.expenses x where x.event_id=p_event and x.voided_at is null),
 eligible as (select x.id xid,x.amount_cents,x.kind,p.id pid,p.weight_bps,
  sum(p.weight_bps::numeric) over(partition by x.id) denominator
  from charges x cross join people p where p.weight_bps>0 and (x.split_mode='all' or exists(select 1 from public.expense_splits s where s.expense_id=x.id and s.participant_id=p.id))),
 exact as (select *,amount_cents::numeric*weight_bps/denominator as q from eligible),
 bases as (select *,floor(q)::bigint as base,q-floor(q) as remainder from exact),
 ranked as (select *,row_number() over(partition by xid order by remainder desc,pid) rn,sum(base) over(partition by xid) distributed from bases),
 allocated as (select pid,sum(repartiu_private.signed_amount(kind,base+case when rn<=amount_cents-distributed then 1 else 0 end))::bigint share from ranked group by pid),
 advances as (select payer_id,sum(repartiu_private.signed_amount(kind,amount_cents))::bigint advanced from charges where payer_id is not null group by payer_id)
 select p.id,p.display_name,p.weight_bps,coalesce(a.share,0),coalesce(v.advanced,0) from people p left join allocated a on a.pid=p.id left join advances v on v.payer_id=p.id;
$$;
create function repartiu_private.assert_allocatable(p_event uuid) returns void language plpgsql security definer set search_path='' as $$
declare expected bigint; actual bigint;
begin
 if not exists(select 1 from public.event_participants where event_id=p_event and status='confirmed' and weight_bps>0) then raise exception 'Nenhuma cota válida'; end if;
 if not exists(select 1 from public.expenses where event_id=p_event and voided_at is null) then raise exception 'Nenhuma despesa'; end if;
 if exists(select 1 from public.expenses x where x.event_id=p_event and x.voided_at is null and not exists(select 1 from public.event_participants p where p.event_id=p_event and p.status='confirmed' and p.weight_bps>0 and (x.split_mode='all' or exists(select 1 from public.expense_splits s where s.expense_id=x.id and s.participant_id=p.id)))) then raise exception 'Despesa sem cota elegível'; end if;
 if exists(select 1 from public.expenses x join public.event_participants p on p.id=x.payer_id where x.event_id=p_event and x.voided_at is null and p.status<>'confirmed') then raise exception 'Responsável por despesa não confirmado'; end if;
 select coalesce(sum(repartiu_private.signed_amount(kind,amount_cents)),0)::bigint into expected from public.expenses where event_id=p_event and voided_at is null;
 select coalesce(sum(share_cents),0)::bigint into actual from repartiu_private.calculate(p_event);
 if actual<>expected or expected<0 or exists(select 1 from repartiu_private.calculate(p_event) where share_cents<0 or advanced_cents<0) then raise exception 'Rateio inconsistente ou estorno superior aos valores'; end if;
end $$;
create function repartiu_private.snapshot(p_event uuid,p_reason text) returns integer language plpgsql security definer set search_path='' as $$
declare v integer; e public.events; sum_cents bigint;
begin
 e:=repartiu_private.lock_event(p_event); perform repartiu_private.assert_allocatable(p_event);
 if char_length(btrim(coalesce(p_reason,''))) not between 1 and 500 then raise exception 'Informe o motivo do rateio'; end if;
 v:=coalesce(e.current_version,0)+1;
 select coalesce(sum(share_cents),0)::bigint into sum_cents from repartiu_private.calculate(p_event);
 insert into public.settlement_versions(event_id,version,reason,total_cents,created_by) values(p_event,v,btrim(p_reason),sum_cents,auth.uid());
 insert into public.settlement_lines(event_id,version,participant_id,display_name,weight_bps,share_cents,advanced_cents)
 select p_event,v,c.participant_id,c.display_name,c.weight_bps,c.share_cents,c.advanced_cents from repartiu_private.calculate(p_event)c;
 update public.events set current_version=v,status='closed',closed_at=coalesce(closed_at,now()) where id=p_event;
 perform repartiu_private.log_action(p_event,'settlement_version',jsonb_build_object('version',v,'reason',p_reason)); return v;
end $$;
-- Saldo líquido após pagamentos e devoluções: positivo = deve; negativo = crédito.
create function repartiu_private.net_balance(p_event uuid,p_participant uuid) returns bigint language sql stable security definer set search_path='' as $$
 select l.share_cents-l.advanced_cents
 -coalesce((select sum(p.confirmed_cents)::bigint from public.payments p where p.event_id=p_event and p.participant_id=p_participant and p.status='confirmed'),0)
 +coalesce((select sum(c.amount_cents)::bigint from public.credit_transfers c where c.event_id=p_event and c.participant_id=p_participant),0)
 from public.events e join public.settlement_lines l on l.event_id=e.id and l.version=e.current_version where e.id=p_event and l.participant_id=p_participant;
$$;
create function public.create_event(p_title text,p_category text default 'Outro',p_starts_at timestamptz default null,p_place text default '',p_receiver_name text default null,p_pix text default '',p_status text default 'draft') returns uuid
language plpgsql security definer set search_path='' as $$
declare v uuid; n text;
begin
 if auth.uid() is null then raise exception 'Acesso negado' using errcode='42501';end if;
 select full_name into n from public.profiles where id=auth.uid(); if n is null then raise exception 'Complete seu perfil';end if;
 if p_status not in ('draft','open','live') then raise exception 'Estado inválido';end if;
 insert into public.events(owner_id,title,category,starts_at,place_name,status,cover_preset) values(auth.uid(),btrim(p_title),btrim(p_category),p_starts_at,btrim(p_place),p_status,p_category) returning id into v;
 insert into public.event_finance(event_id,receiver_name,pix_key) values(v,coalesce(nullif(btrim(p_receiver_name),''),n),coalesce(p_pix,''));
 insert into public.event_invites(event_id) values(v);
 perform repartiu_private.log_action(v,'event_created');return v;
end $$;
-- Patch allowlisted: nenhum cliente pode mudar owner_id/current_version/status diretamente.
create function public.update_event(p_event uuid,p_patch jsonb) returns void language plpgsql security definer set search_path='' as $$
declare e public.events; c uuid;
begin
 perform repartiu_private.require_manager(p_event); e:=repartiu_private.lock_event(p_event);
 if e.status in ('done','cancelled') then raise exception 'Evento encerrado'; end if;
 if jsonb_typeof(p_patch)<>'object' or exists(select 1 from jsonb_object_keys(p_patch) k where k not in ('title','category','description','starts_at','ends_at','timezone','rsvp_deadline','payment_deadline','max_participants','place_name','address','latitude','longitude','cover_preset','cover_document_id','show_cost_estimate','estimated_cents')) then raise exception 'Campo inválido';end if;
 if p_patch ? 'cover_document_id' and p_patch->>'cover_document_id' is not null then c:=(p_patch->>'cover_document_id')::uuid; if not exists(select 1 from public.event_documents where id=c and event_id=p_event and kind='cover') then raise exception 'Capa inválida'; end if;end if;
 update public.events set title=coalesce(btrim(p_patch->>'title'),title),category=coalesce(p_patch->>'category',category),description=coalesce(p_patch->>'description',description),
 starts_at=case when p_patch?'starts_at' then (p_patch->>'starts_at')::timestamptz else starts_at end,ends_at=case when p_patch?'ends_at' then (p_patch->>'ends_at')::timestamptz else ends_at end,
 timezone=coalesce(p_patch->>'timezone',timezone),rsvp_deadline=case when p_patch?'rsvp_deadline' then (p_patch->>'rsvp_deadline')::timestamptz else rsvp_deadline end,payment_deadline=case when p_patch?'payment_deadline' then (p_patch->>'payment_deadline')::timestamptz else payment_deadline end,
 max_participants=case when p_patch?'max_participants' then (p_patch->>'max_participants')::integer else max_participants end,place_name=coalesce(p_patch->>'place_name',place_name),address=coalesce(p_patch->>'address',address),
 latitude=case when p_patch?'latitude' then (p_patch->>'latitude')::double precision else latitude end,longitude=case when p_patch?'longitude' then (p_patch->>'longitude')::double precision else longitude end,
 cover_preset=coalesce(p_patch->>'cover_preset',cover_preset),cover_document_id=case when p_patch?'cover_document_id' then c else cover_document_id end,
 show_cost_estimate=coalesce((p_patch->>'show_cost_estimate')::boolean,show_cost_estimate),estimated_cents=case when p_patch?'estimated_cents' then (p_patch->>'estimated_cents')::bigint else estimated_cents end where id=p_event;
 perform repartiu_private.log_action(p_event,'event_updated');
end $$;
create function public.set_event_status(p_event uuid,p_status text) returns void language plpgsql security definer set search_path='' as $$
declare e public.events;
begin perform repartiu_private.require_manager(p_event);e:=repartiu_private.lock_event(p_event);
 if not ((e.status='draft' and p_status in ('open','live','cancelled')) or (e.status='open' and p_status in ('live','cancelled')) or (e.status='live' and p_status='cancelled')) then raise exception 'Transição inválida';end if;
 if p_status='cancelled' and exists(select 1 from public.expenses where event_id=p_event and voided_at is null) then raise exception 'Há despesas: faça acerto/reembolso antes de cancelar';end if;
 update public.events set status=p_status where id=p_event;perform repartiu_private.log_action(p_event,'event_status',jsonb_build_object('status',p_status));end $$;
create function public.set_receiver(p_event uuid,p_name text,p_pix text,p_kind text default 'random',p_city text default '') returns void language plpgsql security definer set search_path='' as $$
declare e public.events;begin perform repartiu_private.require_manager(p_event);e:=repartiu_private.lock_event(p_event);
 if e.current_version is not null or e.status='cancelled' then raise exception 'Recebedor bloqueado após fechamento';end if;
 update public.event_finance set receiver_name=btrim(p_name),pix_key=btrim(p_pix),pix_key_type=p_kind,receiver_city=p_city where event_id=p_event;
 update repartiu_private.receiver_access set revoked_at=now() where event_id=p_event;
 perform repartiu_private.log_action(p_event,'receiver_changed');end $$;
create function public.rotate_invite(p_event uuid,p_expires timestamptz default null) returns text language plpgsql security definer set search_path='' as $$
declare c text; e public.events;begin perform repartiu_private.require_manager(p_event);e:=repartiu_private.lock_event(p_event);
 if e.status='cancelled' then raise exception 'Evento cancelado';end if; if p_expires is not null and p_expires<=now() then raise exception 'Expiração inválida';end if;
 update public.event_invites set active=false,revoked_at=now() where event_id=p_event and active;
 insert into public.event_invites(event_id,expires_at) values(p_event,p_expires) returning code into c;perform repartiu_private.log_action(p_event,'invite_rotated');return c;end $$;
create function public.set_coorganizer(p_event uuid,p_user uuid,p_active boolean) returns void language plpgsql security definer set search_path='' as $$
begin if not repartiu_private.is_owner(p_event) then raise exception 'Acesso negado' using errcode='42501';end if;perform repartiu_private.lock_event(p_event);
 if p_user=auth.uid() or not exists(select 1 from public.profiles where id=p_user) then raise exception 'Organizador inválido';end if;
 insert into public.event_staff(event_id,user_id,role,active) values(p_event,p_user,'coorganizer',p_active) on conflict(event_id,user_id) do update set active=excluded.active;
 perform repartiu_private.log_action(p_event,'staff_changed',jsonb_build_object('user_id',p_user,'active',p_active));end $$;
create function public.upsert_participant(p_event uuid,p_name text,p_weight integer default 10000,p_status text default 'confirmed',p_id uuid default null,p_kind text default 'adult',p_parent uuid default null) returns uuid
language plpgsql security definer set search_path='' as $$
declare e public.events; v uuid;begin perform repartiu_private.require_manager(p_event);e:=repartiu_private.lock_event(p_event);
 if e.current_version is not null or e.status='cancelled' then raise exception 'Participantes bloqueados';end if;
 if p_status='confirmed' and e.max_participants is not null and (select count(*) from public.event_participants where event_id=p_event and status='confirmed' and id is distinct from p_id)>=e.max_participants then raise exception 'Limite de participantes';end if;
 if p_id is null then insert into public.event_participants(event_id,display_name,weight_bps,status,kind,parent_id,source) values(p_event,btrim(p_name),p_weight,p_status,p_kind,p_parent,'organizer') returning id into v;
 else update public.event_participants set display_name=btrim(p_name),weight_bps=p_weight,status=p_status,kind=p_kind,parent_id=p_parent where event_id=p_event and id=p_id returning id into v; if v is null then raise exception 'Participante inexistente';end if;end if;
 perform repartiu_private.log_action(p_event,'participant_updated',jsonb_build_object('participant_id',v));return v;end $$;
-- Documento criado apenas depois de upload validado no Storage. RPC restrita ao backend.
create function public.server_register_document(p_event uuid,p_id uuid,p_kind text,p_mime text,p_size bigint,p_name text,p_user uuid,p_participant uuid default null) returns uuid language plpgsql security definer set search_path='' as $$
declare e public.events;path text:=p_event::text||'/'||p_id::text;
begin e:=repartiu_private.lock_event(p_event);
 if p_user is null or not (e.owner_id=p_user or exists(select 1 from public.event_staff where event_id=p_event and user_id=p_user and active)) then raise exception 'Acesso negado' using errcode='42501';end if;
 if e.status in ('done','cancelled') then raise exception 'Evento encerrado';end if;
 if not exists(select 1 from storage.objects where bucket_id='repartiu-private' and name=path) then raise exception 'Arquivo não encontrado';end if;
 insert into public.event_documents(id,event_id,participant_id,kind,object_path,mime_type,byte_size,original_name,created_by) values(p_id,p_event,p_participant,p_kind,path,p_mime,p_size,p_name,p_user);return p_id;end $$;
create function repartiu_private.insert_expense(p_event uuid,p_name text,p_category text,p_amount bigint,p_kind text,p_payer uuid,p_payer_name text,p_splits uuid[],p_note text,p_doc uuid,p_invoice_item uuid default null,p_replaces uuid default null) returns uuid language plpgsql security definer set search_path='' as $$
declare v uuid;pn text;
begin
 if p_payer is not null then select display_name into pn from public.event_participants where event_id=p_event and id=p_payer and status='confirmed';if pn is null then raise exception 'Pagador inválido';end if;
 else select receiver_name into pn from public.event_finance where event_id=p_event; if nullif(btrim(p_payer_name),'') is not null and btrim(p_payer_name)<>pn then raise exception 'Pagador externo deve ser recebedor ou cadastrado como participante isento';end if;end if;
 if p_splits is not null then if cardinality(p_splits)=0 or cardinality(p_splits)>500 or exists(select 1 from unnest(p_splits) s(id) where not exists(select 1 from public.event_participants p where p.event_id=p_event and p.id=s.id and p.status='confirmed' and p.weight_bps>0)) then raise exception 'Divisão inválida';end if;end if;
 if p_doc is not null and not exists(select 1 from public.event_documents where id=p_doc and event_id=p_event and kind in ('invoice','expense_receipt')) then raise exception 'Documento inválido';end if;
 insert into public.expenses(event_id,name,category,amount_cents,kind,payer_id,payer_name,split_mode,note,document_id,invoice_item_id,replaces_expense_id,created_by) values(p_event,btrim(p_name),btrim(p_category),p_amount,p_kind,p_payer,pn,case when p_splits is null then 'all' else 'selected' end,coalesce(p_note,''),p_doc,p_invoice_item,p_replaces,auth.uid()) returning id into v;
 if p_splits is not null then insert into public.expense_splits(event_id,expense_id,participant_id) select distinct p_event,v,s.id from unnest(p_splits)s(id);end if;return v;
end $$;
create function public.add_expense(p_event uuid,p_name text,p_category text,p_amount bigint,p_payer uuid default null,p_payer_name text default null,p_splits uuid[] default null,p_kind text default 'charge',p_note text default '',p_doc uuid default null,p_adjust_reason text default null,p_replace uuid default null) returns uuid language plpgsql security definer set search_path='' as $$
declare e public.events;v uuid;begin perform repartiu_private.require_manager(p_event);e:=repartiu_private.lock_event(p_event);
 if e.status in ('done','cancelled') then raise exception 'Evento encerrado';end if;
 if p_replace is not null then if e.current_version is not null then raise exception 'Rateio fechado: registre ajuste/estorno';end if;update public.expenses set voided_at=now() where event_id=p_event and id=p_replace and voided_at is null and invoice_item_id is null;if not found then raise exception 'Despesa inválida';end if;end if;
 v:=repartiu_private.insert_expense(p_event,p_name,p_category,p_amount,p_kind,p_payer,p_payer_name,p_splits,p_note,p_doc,null,p_replace);
 if e.current_version is not null then perform repartiu_private.snapshot(p_event,p_adjust_reason);end if;
 perform repartiu_private.log_action(p_event,'expense_added',jsonb_build_object('expense_id',v));return v;end $$;
create function public.void_expense(p_event uuid,p_expense uuid,p_reason text) returns void language plpgsql security definer set search_path='' as $$
declare e public.events;begin perform repartiu_private.require_manager(p_event);e:=repartiu_private.lock_event(p_event);
 if e.current_version is not null or e.status='cancelled' then raise exception 'Use ajuste/estorno';end if;if char_length(btrim(coalesce(p_reason,''))) not between 1 and 500 then raise exception 'Informe o motivo';end if;
 update public.expenses set voided_at=now() where event_id=p_event and id=p_expense and voided_at is null;if not found then raise exception 'Despesa inválida';end if;
 perform repartiu_private.log_action(p_event,'expense_voided',jsonb_build_object('expense_id',p_expense,'reason',p_reason));end $$;
create function public.import_invoice(p_event uuid,p_items jsonb,p_document uuid default null,p_merchant text default null,p_fiscal_key text default null,p_declared_total bigint default null,p_payer uuid default null,p_payer_name text default null,p_mode text default 'manual',p_adjust_reason text default null) returns uuid language plpgsql security definer set search_path='' as $$
declare e public.events;v uuid;item jsonb;item_id uuid;pos int:=0;included_count int:=0;sp uuid[];
begin perform repartiu_private.require_manager(p_event);e:=repartiu_private.lock_event(p_event);
 if e.status in ('done','cancelled') then raise exception 'Evento encerrado';end if;
 if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 200 then raise exception 'Itens inválidos';end if;
 if p_document is not null and not exists(select 1 from public.event_documents where event_id=p_event and id=p_document and kind='invoice') then raise exception 'Nota inválida';end if;
 insert into public.invoices(event_id,document_id,merchant,fiscal_key,declared_total_cents,status,extraction_mode) values(p_event,p_document,p_merchant,nullif(btrim(p_fiscal_key),''),p_declared_total,'imported',p_mode) returning id into v;
 for item in select value from jsonb_array_elements(p_items) loop pos:=pos+1;
  insert into public.invoice_items(event_id,invoice_id,position,name,quantity,unit_price_cents,discount_cents,amount_cents,category,included) values(p_event,v,pos,btrim(item->>'name'),(item->>'quantity')::numeric,(item->>'unit_price_cents')::bigint,coalesce((item->>'discount_cents')::bigint,0),(item->>'amount_cents')::bigint,btrim(item->>'category'),coalesce((item->>'included')::boolean,true)) returning id into item_id;
  if coalesce((item->>'included')::boolean,true) then included_count:=included_count+1;sp:=null;if item?'participants' and item->'participants'<>'null'::jsonb then select array_agg(value::uuid) into sp from jsonb_array_elements_text(item->'participants');if sp is null then raise exception 'Divisão vazia';end if;end if;
  perform repartiu_private.insert_expense(p_event,item->>'name',item->>'category',(item->>'amount_cents')::bigint,'charge',p_payer,p_payer_name,sp,'Nota fiscal',p_document,item_id);end if;
 end loop;
 if included_count=0 then raise exception 'Selecione ao menos um item';end if;
 if e.current_version is not null then perform repartiu_private.snapshot(p_event,p_adjust_reason);end if;
 perform repartiu_private.log_action(p_event,'invoice_imported',jsonb_build_object('invoice_id',v,'count',included_count));return v;
end $$;
create function public.preview_settlement(p_event uuid) returns table(participant_id uuid,display_name text,weight_bps integer,share_cents bigint,advanced_cents bigint) language plpgsql security definer set search_path='' as $$
begin perform repartiu_private.require_manager(p_event);return query select * from repartiu_private.calculate(p_event);end $$;
create function public.close_rate(p_event uuid) returns integer language plpgsql security definer set search_path='' as $$
declare e public.events;begin perform repartiu_private.require_manager(p_event);e:=repartiu_private.lock_event(p_event);if e.status not in ('open','live') or e.current_version is not null then raise exception 'Estado inválido';end if;return repartiu_private.snapshot(p_event,'Fechamento inicial');end $$;
create function repartiu_private.review_payment(p_event uuid,p_payment uuid,p_confirm boolean,p_amount bigint,p_reason text,p_as_receiver boolean) returns void language plpgsql security definer set search_path='' as $$
declare e public.events;p public.payments;net bigint;
begin e:=repartiu_private.lock_event(p_event);if e.status<>'closed' then raise exception 'Rateio não está aberto para pagamentos';end if;
 select * into p from public.payments where id=p_payment and event_id=p_event for update;if not found or p.status<>'submitted' then raise exception 'Pagamento já revisado ou inválido';end if;
 net:=repartiu_private.net_balance(p_event,p.participant_id);
 if p_confirm then if p_amount is null or p_amount<=0 or p_amount>p.claimed_cents or net is null or p_amount>greatest(net,0) then raise exception 'Valor inválido ou acima do saldo; use lançamento manual para excedentes';end if;
 update public.payments set status='confirmed',confirmed_cents=p_amount,reviewed_at=now(),confirmed_by=auth.uid(),reviewed_as_receiver=p_as_receiver,review_note=coalesce(p_reason,'') where id=p.id;
 else if char_length(btrim(coalesce(p_reason,''))) not between 1 and 500 then raise exception 'Informe motivo da recusa';end if;update public.payments set status='rejected',reviewed_at=now(),confirmed_by=auth.uid(),reviewed_as_receiver=p_as_receiver,review_note=p_reason where id=p.id;end if;
 perform repartiu_private.log_action(p_event,case when p_confirm then 'payment_confirmed' else 'payment_rejected' end,jsonb_build_object('payment_id',p.id,'delegated_receiver',p_as_receiver));
end $$;
create function public.review_payment(p_event uuid,p_payment uuid,p_confirm boolean,p_amount bigint default null,p_reason text default '') returns void language plpgsql security definer set search_path='' as $$ begin perform repartiu_private.require_manager(p_event);perform repartiu_private.review_payment(p_event,p_payment,p_confirm,p_amount,p_reason,false);end $$;
create function public.record_manual_payment(p_event uuid,p_participant uuid,p_amount bigint,p_method text,p_note text,p_request uuid,p_proof uuid default null) returns uuid language plpgsql security definer set search_path='' as $$
declare e public.events;v uuid;begin perform repartiu_private.require_manager(p_event);e:=repartiu_private.lock_event(p_event);if e.status<>'closed' then raise exception 'Rateio indisponível';end if;
 select id into v from public.payments where event_id=p_event and participant_id=p_participant and request_id=p_request;if v is not null then return v;end if;
 if repartiu_private.net_balance(p_event,p_participant) is null or char_length(btrim(coalesce(p_note,''))) not between 1 and 500 then raise exception 'Informe participante e justificativa';end if;
 if exists(select 1 from public.payments where event_id=p_event and participant_id=p_participant and status='submitted') then raise exception 'Revise a solicitação pendente primeiro';end if;
 if p_proof is not null and not exists(select 1 from public.event_documents where id=p_proof and event_id=p_event and participant_id=p_participant and kind='payment_proof') then raise exception 'Comprovante inválido';end if;
 insert into public.payments(event_id,participant_id,settlement_version,request_id,claimed_cents,confirmed_cents,status,method,proof_document_id,review_note,confirmed_by,reviewed_at) values(p_event,p_participant,e.current_version,p_request,p_amount,p_amount,'confirmed',p_method,p_proof,p_note,auth.uid(),now()) returning id into v;
 perform repartiu_private.log_action(p_event,'manual_payment',jsonb_build_object('payment_id',v,'amount_cents',p_amount));return v;end $$;
create function public.record_credit_transfer(p_event uuid,p_participant uuid,p_amount bigint,p_note text) returns uuid language plpgsql security definer set search_path='' as $$
declare e public.events;v uuid;net bigint;begin perform repartiu_private.require_manager(p_event);e:=repartiu_private.lock_event(p_event);net:=repartiu_private.net_balance(p_event,p_participant);
 if e.status<>'closed' or net is null or p_amount is null or p_amount<=0 or p_amount>greatest(-net,0) then raise exception 'Crédito inválido';end if;
 insert into public.credit_transfers(event_id,participant_id,amount_cents,note,created_by) values(p_event,p_participant,p_amount,p_note,auth.uid()) returning id into v;perform repartiu_private.log_action(p_event,'credit_transferred',jsonb_build_object('transfer_id',v));return v;end $$;
create function public.complete_event(p_event uuid) returns void language plpgsql security definer set search_path='' as $$
declare e public.events;begin perform repartiu_private.require_manager(p_event);e:=repartiu_private.lock_event(p_event);if e.status<>'closed' then raise exception 'Estado inválido';end if;
 if exists(select 1 from public.settlement_lines l where l.event_id=p_event and l.version=e.current_version and repartiu_private.net_balance(p_event,l.participant_id)<>0) or exists(select 1 from public.payments where event_id=p_event and status='submitted') then raise exception 'Há pagamentos ou repasses pendentes';end if;
 update public.events set status='done',completed_at=now() where id=p_event;perform repartiu_private.log_action(p_event,'event_completed');end $$;
-- Revogue defaults e libere apenas operações listadas. Helpers privados não são RPCs.
do $$ declare f record; begin
 for f in select p.oid::regprocedure sig,p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in ('create_event','update_event','set_event_status','set_receiver','rotate_invite','set_coorganizer','upsert_participant','server_register_document','add_expense','void_expense','import_invoice','preview_settlement','close_rate','review_payment','record_manual_payment','record_credit_transfer','complete_event') loop
 execute format('revoke all on function %s from public,anon,authenticated',f.sig);
 if f.proname='server_register_document' then execute format('grant execute on function %s to service_role',f.sig);else execute format('grant execute on function %s to authenticated',f.sig);end if;
 end loop;end $$;
commit;
