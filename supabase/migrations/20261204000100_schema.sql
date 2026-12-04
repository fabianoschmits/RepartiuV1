-- Repartiu | esquema inicial. Execute somente em projeto novo/dedicado.
begin;
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
create schema if not exists repartiu_private;
revoke all on schema repartiu_private from public, anon, authenticated;
-- Evita grants automáticos em objetos futuros criados pelo mesmo papel de migration.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
alter default privileges in schema repartiu_private revoke execute on functions from public, anon, authenticated;

create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 full_name text not null check (char_length(btrim(full_name)) between 1 and 100),
 city text not null check (char_length(btrim(city)) between 1 and 100),
 phone_digits text not null check (phone_digits ~ '^[1-9][0-9]9[0-9]{8}$'),
 timezone text not null default 'America/Sao_Paulo',
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
 -- E-mail/senha pertencem ao Supabase Auth, não a esta tabela.
);
create table public.events (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete restrict,
 title text not null check (char_length(btrim(title)) between 1 and 120),
 category text not null default 'Outro' check (char_length(category) between 1 and 80),
 description text not null default '' check (char_length(description)<=2000),
 status text not null default 'draft' check (status in ('draft','open','live','closed','done','cancelled')),
 starts_at timestamptz, ends_at timestamptz, timezone text not null default 'America/Sao_Paulo',
 rsvp_deadline timestamptz, payment_deadline timestamptz,
 max_participants integer check (max_participants between 1 and 500),
 place_name text not null default '' check (char_length(place_name)<=200),
 address text not null default '' check (char_length(address)<=350),
 latitude double precision check (latitude between -85 and 85), longitude double precision check (longitude between -180 and 180),
 cover_preset text not null default 'Outro', cover_document_id uuid,
 show_cost_estimate boolean not null default false, estimated_cents bigint check (estimated_cents between 0 and 100000000000),
 current_version integer check (current_version>0),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(), closed_at timestamptz, completed_at timestamptz,
 check ((latitude is null)=(longitude is null)), check (ends_at is null or starts_at is null or ends_at>=starts_at),
 check (status not in ('closed','done') or current_version is not null)
);
create index events_owner_idx on public.events(owner_id,created_at desc);
create table public.event_staff (
 event_id uuid not null references public.events(id) on delete restrict,
 user_id uuid not null references auth.users(id) on delete restrict,
 role text not null check (role='coorganizer'), active boolean not null default true,
 created_at timestamptz not null default now(), primary key(event_id,user_id)
);
create index event_staff_user_idx on public.event_staff(user_id,event_id) where active;
create table public.event_finance (
 event_id uuid primary key references public.events(id) on delete restrict,
 receiver_name text not null check (char_length(btrim(receiver_name)) between 1 and 100),
 pix_key text not null default '' check (char_length(pix_key)<=200),
 pix_key_type text not null default 'random' check (pix_key_type in ('cpf','cnpj','email','phone','random','other')),
 receiver_city text not null default '' check (char_length(receiver_city)<=100),
 updated_at timestamptz not null default now()
);
-- Código do convite é compartilhável por intenção, mas só organizadores leem a tabela.
create table public.event_invites (
 id uuid primary key default gen_random_uuid(), event_id uuid not null references public.events(id) on delete restrict,
 code text not null unique default encode(extensions.gen_random_bytes(24),'hex') check (code ~ '^[a-f0-9]{48}$'),
 active boolean not null default true, expires_at timestamptz, created_at timestamptz not null default now(), revoked_at timestamptz
);
create unique index event_one_live_invite on public.event_invites(event_id) where active;
create table public.event_participants (
 id uuid primary key default gen_random_uuid(), event_id uuid not null references public.events(id) on delete restrict,
 display_name text not null check (char_length(btrim(display_name)) between 1 and 100),
 status text not null default 'confirmed' check (status in ('confirmed','cancelled')),
 weight_bps integer not null default 10000 check (weight_bps between 0 and 100000),
 kind text not null default 'adult' check (kind in ('adult','child','other')),
 parent_id uuid, source text not null check (source in ('guest','organizer')),
 request_id uuid, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(event_id,id), unique(event_id,request_id), foreign key(event_id,parent_id) references public.event_participants(event_id,id) on delete restrict,
 check (parent_id is null or parent_id<>id)
);
create index participants_event_idx on public.event_participants(event_id,status);
-- Nunca expor hashes ou tokens privados via Data API.
create table repartiu_private.guest_access (
 participant_id uuid primary key, event_id uuid not null, token_hash bytea not null unique,
 expires_at timestamptz not null default now()+interval '365 days', revoked_at timestamptz, created_at timestamptz not null default now(),
 foreign key(event_id,participant_id) references public.event_participants(event_id,id) on delete restrict
);
create table repartiu_private.receiver_access (
 event_id uuid primary key references public.events(id) on delete restrict, token_hash bytea not null unique,
 expires_at timestamptz not null default now()+interval '365 days', revoked_at timestamptz, created_at timestamptz not null default now()
);
create table repartiu_private.rate_limits (
 bucket text not null, fingerprint text not null, window_start timestamptz not null, hits integer not null check(hits>0),
 primary key(bucket,fingerprint,window_start)
);
create table public.event_documents (
 id uuid primary key default gen_random_uuid(), event_id uuid not null references public.events(id) on delete restrict,
 participant_id uuid, kind text not null check(kind in ('cover','invoice','expense_receipt','payment_proof')),
 object_path text not null unique, mime_type text not null check(mime_type in ('image/jpeg','image/png','image/webp','application/pdf')),
 byte_size bigint not null check(byte_size between 1 and 10485760), original_name text not null check(char_length(original_name) between 1 and 200),
 created_by uuid references auth.users(id) on delete set null, created_at timestamptz not null default now(),
 unique(event_id,id), foreign key(event_id,participant_id) references public.event_participants(event_id,id) on delete restrict,
 check ((kind='payment_proof')=(participant_id is not null)), check(kind<>'cover' or mime_type like 'image/%'),
 check(object_path=event_id::text||'/'||id::text)
);
create index documents_event_idx on public.event_documents(event_id,kind);
alter table public.events add constraint event_cover_fk foreign key(id,cover_document_id) references public.event_documents(event_id,id) on delete restrict;
create table public.invoices (
 id uuid primary key default gen_random_uuid(), event_id uuid not null references public.events(id) on delete restrict,
 document_id uuid, merchant text, fiscal_key text, purchased_at timestamptz,
 declared_total_cents bigint check(declared_total_cents between 0 and 100000000000),
 status text not null default 'review' check(status in ('review','imported','discarded')),
 extraction_mode text not null default 'manual' check(extraction_mode in ('manual','ocr','mock','qr')),
 extraction jsonb not null default '{}'::jsonb, created_at timestamptz not null default now(),
 unique(event_id,id), unique(event_id,document_id), foreign key(event_id,document_id) references public.event_documents(event_id,id) on delete restrict
);
create unique index invoice_fiscal_unique on public.invoices(event_id,fiscal_key) where fiscal_key is not null and status<>'discarded';
create table public.invoice_items (
 id uuid primary key default gen_random_uuid(), event_id uuid not null, invoice_id uuid not null,
 position integer not null check(position>0), name text not null check(char_length(btrim(name)) between 1 and 160),
 quantity numeric(14,4) check(quantity>0), unit_price_cents bigint check(unit_price_cents>=0), discount_cents bigint not null default 0 check(discount_cents>=0),
 amount_cents bigint not null check(amount_cents between 1 and 100000000000), category text not null check(char_length(btrim(category)) between 1 and 90),
 included boolean not null default true, unique(event_id,id), unique(invoice_id,position),
 foreign key(event_id,invoice_id) references public.invoices(event_id,id) on delete restrict
);
create table public.expenses (
 id uuid primary key default gen_random_uuid(), event_id uuid not null references public.events(id) on delete restrict,
 name text not null check(char_length(btrim(name)) between 1 and 160), category text not null check(char_length(btrim(category)) between 1 and 90),
 amount_cents bigint not null check(amount_cents between 1 and 100000000000), kind text not null default 'charge' check(kind in ('charge','refund')),
 payer_id uuid, payer_name text not null check(char_length(btrim(payer_name)) between 1 and 100),
 split_mode text not null default 'all' check(split_mode in ('all','selected')), document_id uuid, invoice_item_id uuid,
 purchased_at timestamptz, note text not null default '' check(char_length(note)<=1000),
 replaces_expense_id uuid, voided_at timestamptz, created_by uuid not null references auth.users(id) on delete restrict,
 created_at timestamptz not null default now(), unique(event_id,id), unique(invoice_item_id),
 foreign key(event_id,payer_id) references public.event_participants(event_id,id) on delete restrict,
 foreign key(event_id,document_id) references public.event_documents(event_id,id) on delete restrict,
 foreign key(event_id,invoice_item_id) references public.invoice_items(event_id,id) on delete restrict,
 foreign key(event_id,replaces_expense_id) references public.expenses(event_id,id) on delete restrict
);
create index expenses_event_idx on public.expenses(event_id,created_at);
create table public.expense_splits (
 event_id uuid not null, expense_id uuid not null, participant_id uuid not null,
 primary key(expense_id,participant_id), foreign key(event_id,expense_id) references public.expenses(event_id,id) on delete restrict,
 foreign key(event_id,participant_id) references public.event_participants(event_id,id) on delete restrict
);
create table public.settlement_versions (
 event_id uuid not null references public.events(id) on delete restrict, version integer not null check(version>0),
 reason text not null check(char_length(btrim(reason)) between 1 and 500), total_cents bigint not null check(total_cents>=0),
 created_by uuid not null references auth.users(id) on delete restrict, created_at timestamptz not null default now(), primary key(event_id,version)
);
alter table public.events add constraint event_version_fk foreign key(id,current_version) references public.settlement_versions(event_id,version) on delete restrict;
create table public.settlement_lines (
 event_id uuid not null, version integer not null, participant_id uuid not null, display_name text not null,
 weight_bps integer not null, share_cents bigint not null check(share_cents>=0), advanced_cents bigint not null,
 due_cents bigint generated always as (greatest(share_cents-advanced_cents,0)) stored,
 credit_cents bigint generated always as (greatest(advanced_cents-share_cents,0)) stored,
 primary key(event_id,version,participant_id), foreign key(event_id,version) references public.settlement_versions(event_id,version) on delete restrict,
 foreign key(event_id,participant_id) references public.event_participants(event_id,id) on delete restrict
);
create table public.payments (
 id uuid primary key default gen_random_uuid(), event_id uuid not null, participant_id uuid not null, settlement_version integer not null,
 request_id uuid not null default gen_random_uuid(), claimed_cents bigint not null check(claimed_cents between 1 and 100000000000),
 confirmed_cents bigint not null default 0 check(confirmed_cents between 0 and 100000000000),
 status text not null default 'submitted' check(status in ('submitted','confirmed','rejected')),
 method text not null default 'pix' check(method in ('pix','cash','transfer','other')),
 proof_document_id uuid, guest_note text not null default '' check(char_length(guest_note)<=500), review_note text not null default '' check(char_length(review_note)<=500),
 confirmed_by uuid references auth.users(id) on delete set null, reviewed_as_receiver boolean not null default false,
 created_at timestamptz not null default now(), reviewed_at timestamptz,
 unique(event_id,participant_id,request_id), unique(proof_document_id),
 foreign key(event_id,participant_id) references public.event_participants(event_id,id) on delete restrict,
 foreign key(event_id,settlement_version) references public.settlement_versions(event_id,version) on delete restrict,
 foreign key(event_id,proof_document_id) references public.event_documents(event_id,id) on delete restrict,
 check((status='confirmed' and confirmed_cents>0) or (status<>'confirmed' and confirmed_cents=0))
);
create unique index payments_one_pending on public.payments(event_id,participant_id) where status='submitted';
create index payments_event_idx on public.payments(event_id,participant_id,status);
-- Repasses a participantes credores e devoluções de pagamentos excedentes, confirmados manualmente.
create table public.credit_transfers (
 id uuid primary key default gen_random_uuid(), event_id uuid not null, participant_id uuid not null,
 amount_cents bigint not null check(amount_cents between 1 and 100000000000), note text not null check(char_length(btrim(note)) between 1 and 500),
 created_by uuid not null references auth.users(id) on delete restrict, created_at timestamptz not null default now(),
 foreign key(event_id,participant_id) references public.event_participants(event_id,id) on delete restrict
);
create table public.event_activity (
 id bigint generated always as identity primary key, event_id uuid not null references public.events(id) on delete restrict,
 actor_user_id uuid references auth.users(id) on delete set null, actor_participant_id uuid, action text not null,
 details jsonb not null default '{}'::jsonb, created_at timestamptz not null default now(),
 foreign key(event_id,actor_participant_id) references public.event_participants(event_id,id) on delete restrict
);
create index activity_event_idx on public.event_activity(event_id,created_at desc);
-- Base para listas de compras (implementação da interface em fase seguinte).
create table public.shopping_items (
 id uuid primary key default gen_random_uuid(), event_id uuid not null references public.events(id) on delete restrict,
 name text not null check(char_length(btrim(name)) between 1 and 160), quantity text not null default '', checked boolean not null default false,
 assigned_participant_id uuid, estimated_cents bigint check(estimated_cents>=0), created_at timestamptz not null default now(),
 foreign key(event_id,assigned_participant_id) references public.event_participants(event_id,id) on delete restrict
);
commit;
