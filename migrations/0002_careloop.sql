-- CareLoop AI workspace schema. All care rows are scoped by owner_id (the
-- clinician user who owns the roster). Patient accounts link via profiles
-- and patients.linked_user_id — never trust a client-sent user id.

create table if not exists profiles (
  user_id text primary key,
  name text not null,
  role text not null,
  linked_patient_id text,
  created_at timestamptz not null default now()
);

create table if not exists patients (
  id text primary key,
  owner_id text not null,
  name text not null,
  age integer not null,
  diagnosis text not null,
  medication text not null,
  clinician text not null,
  risk text not null,
  reason text not null,
  access_code text not null,
  linked_user_id text,
  created_at timestamptz not null default now()
);
create index if not exists patients_owner_id_idx on patients (owner_id);
create unique index if not exists patients_access_code_idx on patients (access_code);

create table if not exists tasks (
  id text primary key,
  owner_id text not null,
  patient_id text not null,
  title text not null,
  due text not null,
  status text not null,
  agent text not null
);
create index if not exists tasks_owner_id_idx on tasks (owner_id);
create index if not exists tasks_patient_id_idx on tasks (patient_id);

create table if not exists referrals (
  id text primary key,
  owner_id text not null,
  patient_id text not null,
  provider text not null,
  reason text not null,
  status text not null,
  date text not null
);
create index if not exists referrals_owner_id_idx on referrals (owner_id);
create index if not exists referrals_patient_id_idx on referrals (patient_id);

create table if not exists events (
  id serial primary key,
  owner_id text not null,
  patient_id text,
  actor text not null,
  action text not null,
  detail text not null,
  created_at timestamptz not null default now()
);
create index if not exists events_owner_id_idx on events (owner_id);

create table if not exists checkins (
  id text primary key,
  owner_id text not null,
  patient_id text not null,
  severity integer not null,
  adherence text not null,
  red_flag text not null,
  note text not null,
  risk text not null,
  created_at timestamptz not null default now()
);
create index if not exists checkins_owner_id_idx on checkins (owner_id);
create index if not exists checkins_patient_id_idx on checkins (patient_id);

create table if not exists messages (
  id text primary key,
  owner_id text not null,
  patient_id text not null,
  body text not null,
  channel text not null,
  created_at timestamptz not null default now()
);
create index if not exists messages_owner_id_idx on messages (owner_id);
create index if not exists messages_patient_id_idx on messages (patient_id);

create table if not exists agent_runs (
  id text primary key,
  owner_id text not null,
  patient_id text not null,
  trigger text not null,
  status text not null,
  mode text not null,
  trace text not null,
  summary text not null,
  created_at timestamptz not null default now()
);
create index if not exists agent_runs_owner_id_idx on agent_runs (owner_id);

create table if not exists agent_locks (
  patient_id text primary key,
  owner_id text not null,
  lock_owner text not null,
  expires bigint not null
);
