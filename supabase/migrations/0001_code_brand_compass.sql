-- CODE Brand Compass by ANA CODE — esquema fase 1 (workshop) + ANA CODE Studio mínimo
-- Pegar completo en Supabase → SQL Editor → Run. Se puede ejecutar más de una vez.
-- Seguridad: todas las tablas tienen RLS activado y ninguna política pública.
-- El navegador nunca accede a la base: todo pasa por el servidor (service_role) después de validar.

create extension if not exists pgcrypto;

-- ───────────── Metodología versionada ─────────────
create table if not exists assessment_versions (
  id text primary key,                         -- ej. 'code-2.1.1'
  scoring_version text not null,
  definition jsonb not null default '{}',
  status text not null default 'published' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now()
);
insert into assessment_versions (id, scoring_version) values
  ('code-2.1.0', 'scoring-1.0.0'),
  ('code-2.1.1', 'scoring-1.0.0')
on conflict do nothing;

-- ───────────── Eventos (workshops, campañas) ─────────────
create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]{2,60}$'),
  name text not null,
  starts_at timestamptz,
  description text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ───────────── Participantes y consentimientos ─────────────
create table if not exists participants (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  full_name text not null,
  profession text not null,
  sector text not null,
  city text,
  social text,
  whatsapp text,
  goal text not null,
  stage text not null,
  crm_status text not null default 'diagnostico_completado' check (crm_status in (
    'nuevo','diagnostico_completado','interesado','contactado','reunion_agendada',
    'propuesta_enviada','cliente','seguimiento_futuro','cerrado_sin_conversion')),
  next_action text,
  next_action_at date,
  anonymized_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table participants alter column city drop not null;
alter table participants add column if not exists next_action text;
alter table participants add column if not exists next_action_at date;

create table if not exists consent_records (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid not null references participants(id) on delete cascade,
  purpose text not null check (purpose in ('processing','marketing','analytics')),
  granted boolean not null,
  policy_version text not null,
  user_agent text,
  created_at timestamptz not null default now()
);
create index if not exists consent_records_participant_idx on consent_records(participant_id, purpose, created_at desc);

-- ───────────── Diagnósticos ─────────────
create table if not exists assessments (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null unique,              -- idempotencia: reintentos no duplican
  participant_id uuid not null references participants(id) on delete cascade,
  event_id uuid references events(id) on delete set null,
  version_id text not null references assessment_versions(id),
  complementary jsonb not null default '{}',
  score_c numeric(5,2) not null check (score_c between 0 and 100),
  score_o numeric(5,2) not null check (score_o between 0 and 100),
  score_d numeric(5,2) not null check (score_d between 0 and 100),
  score_e numeric(5,2) not null check (score_e between 0 and 100),
  code_index numeric(5,2) not null check (code_index between 0 and 100),
  level text not null,
  profile text,
  priority text not null check (priority in ('C','O','D','E')),
  growth_mode text not null check (growth_mode in ('organic','combined','ads')),
  report jsonb not null,
  source jsonb not null default '{}',
  consult_requested_at timestamptz,
  pdf_downloaded_at timestamptz,
  created_at timestamptz not null default now()
);
alter table assessments add column if not exists profile text;
alter table assessments add column if not exists consult_requested_at timestamptz;
alter table assessments add column if not exists pdf_downloaded_at timestamptz;
create index if not exists assessments_participant_idx on assessments(participant_id, created_at desc);
create index if not exists assessments_event_idx on assessments(event_id);
create index if not exists assessments_priority_idx on assessments(priority);

create table if not exists answers (
  assessment_id uuid not null references assessments(id) on delete cascade,
  question_id text not null,
  value smallint not null check (value between 1 and 5),
  primary key (assessment_id, question_id)
);

create table if not exists analytics_events (
  id bigint generated always as identity primary key,
  name text not null,
  assessment_id uuid references assessments(id) on delete cascade,
  event_slug text,
  source jsonb not null default '{}',
  created_at timestamptz not null default now()
);
alter table analytics_events add column if not exists assessment_id uuid references assessments(id) on delete cascade;

-- ───────────── ANA CODE Studio ─────────────
-- Quién puede entrar al panel: usuarios de Supabase Auth listados acá.
create table if not exists administrators (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'owner' check (role in ('owner','editor','viewer')),
  created_at timestamptz not null default now()
);

-- Registro de seguimiento comercial (notas, llamadas, cambios de estado).
create table if not exists lead_notes (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid not null references participants(id) on delete cascade,
  author_email text not null,
  kind text not null default 'nota' check (kind in ('nota','contacto','reunion','propuesta','estado')),
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);
create index if not exists lead_notes_participant_idx on lead_notes(participant_id, created_at desc);

create table if not exists audit_logs (
  id bigint generated always as identity primary key,
  actor_email text not null,
  action text not null,
  target text,
  created_at timestamptz not null default now()
);

-- ───────────── RLS: activado, sin políticas públicas ─────────────
alter table assessment_versions enable row level security;
alter table events enable row level security;
alter table participants enable row level security;
alter table consent_records enable row level security;
alter table assessments enable row level security;
alter table answers enable row level security;
alter table analytics_events enable row level security;
alter table administrators enable row level security;
alter table lead_notes enable row level security;
alter table audit_logs enable row level security;

create or replace function touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists participants_touch on participants;
create trigger participants_touch before update on participants for each row execute function touch_updated_at();

-- ───────────── Guardado atómico del diagnóstico ─────────────
-- Participante + consentimientos + diagnóstico + 16 respuestas en UNA transacción:
-- o se guarda todo, o no se guarda nada. Idempotente por client_id.
create or replace function submit_assessment(p jsonb)
returns table (assessment_id uuid, duplicate boolean)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_participant uuid;
  v_assessment uuid;
  v_event uuid;
  v_answers int;
begin
  select a.id into v_assessment from assessments a where a.client_id = (p->>'client_id')::uuid;
  if v_assessment is not null then
    return query select v_assessment, true; return;
  end if;

  if jsonb_typeof(p->'answers') <> 'object' then raise exception 'answers_missing'; end if;
  select count(*) into v_answers from jsonb_each(p->'answers');
  if v_answers <> 16 then raise exception 'answers_incomplete: %', v_answers; end if;

  insert into participants (email, full_name, profession, sector, city, social, whatsapp, goal, stage)
  values (lower(p->'participant'->>'email'), p->'participant'->>'full_name', p->'participant'->>'profession',
          p->'participant'->>'sector', nullif(p->'participant'->>'city',''), nullif(p->'participant'->>'social',''),
          nullif(p->'participant'->>'whatsapp',''), p->'participant'->>'goal', p->'participant'->>'stage')
  on conflict (email) do update set
    full_name = excluded.full_name, profession = excluded.profession, sector = excluded.sector,
    city = coalesce(excluded.city, participants.city), social = coalesce(excluded.social, participants.social),
    whatsapp = coalesce(excluded.whatsapp, participants.whatsapp), goal = excluded.goal, stage = excluded.stage
  returning id into v_participant;

  insert into consent_records (participant_id, purpose, granted, policy_version, user_agent)
  select v_participant, c->>'purpose', (c->>'granted')::boolean, p->>'policy_version', p->>'user_agent'
  from jsonb_array_elements(p->'consents') c;
  if not exists (select 1 from consent_records where participant_id = v_participant and purpose = 'processing' and granted) then
    raise exception 'consent_processing_required';
  end if;

  if coalesce(p->>'event_slug','') <> '' then
    select e.id into v_event from events e where e.slug = p->>'event_slug';
  end if;

  insert into assessments (client_id, participant_id, event_id, version_id, complementary,
    score_c, score_o, score_d, score_e, code_index, level, profile, priority, growth_mode, report, source)
  values ((p->>'client_id')::uuid, v_participant, v_event, p->>'version_id', coalesce(p->'complementary','{}'),
    (p->'scores'->>'C')::numeric, (p->'scores'->>'O')::numeric, (p->'scores'->>'D')::numeric, (p->'scores'->>'E')::numeric,
    (p->>'code_index')::numeric, p->>'level', p->>'profile', p->>'priority', p->>'growth_mode', p->'report', coalesce(p->'source','{}'))
  returning id into v_assessment;

  insert into answers (assessment_id, question_id, value)
  select v_assessment, key, value::text::smallint from jsonb_each(p->'answers');

  insert into analytics_events (name, assessment_id, event_slug, source)
  values ('assessment_completed', v_assessment, nullif(p->>'event_slug',''), coalesce(p->'source','{}'));

  return query select v_assessment, false;
end $$;

revoke all on function submit_assessment(jsonb) from public, anon, authenticated;
grant execute on function submit_assessment(jsonb) to service_role;

-- Evento inicial: editar nombre y fecha reales del workshop.
insert into events (slug, name) values ('workshop-1', 'Primer workshop ANA CODE') on conflict (slug) do nothing;

-- Para dar acceso a ANA CODE Studio (después de crear tu usuario en Authentication → Users):
-- insert into administrators (user_id, email) select id, email from auth.users where email = 'TU-CORREO';
