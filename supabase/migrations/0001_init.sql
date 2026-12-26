-- E-Baranggay: initial schema (Phase 1)
-- Server-only access: the app talks to Postgres with the secret key, which bypasses RLS.
-- RLS is enabled on every table with NO policies, so the public anon key can read nothing.
-- Rows marked is_sample = true come from the Barangay 87 demo dataset and must be removed before real use.

-- ---------------------------------------------------------------
-- Barangay configuration (single row)
-- ---------------------------------------------------------------
create table if not exists barangay_config (
  id                 smallint primary key default 1 check (id = 1),
  barangay_name      text not null,
  municipality       text not null,
  province           text not null,
  region             text not null,
  population_2024    integer not null default 0,
  officials_count    integer not null default 0,
  bhert_count        integer not null default 0,
  hotline            text,
  drrmo_hotline      text,
  active_alert_level text,
  coastal_zone_flag  boolean not null default false,
  updated_at         timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- Announcements (alerts and bulletins)
-- ---------------------------------------------------------------
create table if not exists announcements (
  id             text primary key,               -- e.g. ANN-2026-001
  title          text not null,
  type           text not null check (type in ('typhoon','flood','storm-surge','earthquake','landslide','fire','preparedness')),
  severity       text not null check (severity in ('high','medium','low','info')),
  content        text not null,
  issued_by      text not null,
  affected_zones text[] not null default '{}',
  is_sample      boolean not null default false,
  created_by     text,
  created_at     timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- Evacuation centers
-- Occupancy is entered manually by staff. Status is set by staff too,
-- not derived from a percentage.
-- ---------------------------------------------------------------
create table if not exists evacuation_centers (
  id              text primary key,              -- EC-001 ...
  name            text not null,
  address         text not null,
  lat             double precision,
  lng             double precision,
  map_x           integer,                       -- position on the SVG map (replaces hard-coded centerCoords)
  map_y           integer,
  capacity        integer not null check (capacity > 0),
  current_count   integer not null default 0 check (current_count >= 0),
  status          text not null default 'open' check (status in ('open','partial','full','closed')),
  contact         text,
  facilities      text[] not null default '{}',
  hazard_types    text[] not null default '{}',
  distance        text,
  elevation_note  text,
  occupancy_updated_by text,
  occupancy_updated_at timestamptz,
  is_sample       boolean not null default false,
  constraint occupancy_within_capacity check (current_count <= capacity)
);

-- ---------------------------------------------------------------
-- Residents (households)
-- Contains personal data. Consent is recorded at registration.
-- ---------------------------------------------------------------
create table if not exists residents (
  id              text primary key,              -- RES-001 ...
  name            text not null,
  zone            text not null,
  address         text not null,
  household_size  integer not null default 1 check (household_size between 1 and 50),
  phone           text,
  vulnerable      boolean not null default false,
  status          text not null default 'home' check (status in ('home','evacuated','unaccounted')),
  center_id       text references evacuation_centers(id) on update cascade on delete set null,
  consent_given_at timestamptz,                  -- set when the household consents to data collection
  is_sample       boolean not null default false,
  is_active       boolean not null default true, -- soft delete / deactivate
  created_by      text,
  created_at      timestamptz not null default now(),
  updated_by      text,
  updated_at      timestamptz not null default now()
);
create index if not exists residents_status_idx on residents (status);
create index if not exists residents_center_idx on residents (center_id);

-- ---------------------------------------------------------------
-- Field incidents (public reports + staff-entered)
-- Workflow: ongoing -> verified -> responding -> resolved
-- ---------------------------------------------------------------
create table if not exists incidents (
  id           text primary key,                 -- INC-2026-0012 ...
  type         text not null,
  location     text not null,
  severity     text not null check (severity in ('low','medium','high')),
  description  text not null,
  reported_by  text not null default 'Anonymous',
  status       text not null default 'ongoing' check (status in ('ongoing','verified','responding','resolved')),
  incident_date date not null default current_date,
  incident_time time not null default localtime,
  is_sample    boolean not null default false,
  resolved_by  text,
  resolved_at  timestamptz,
  created_at   timestamptz not null default now()
);
create index if not exists incidents_status_idx on incidents (status);

create table if not exists incident_notes (
  id          bigint generated always as identity primary key,
  incident_id text not null references incidents(id) on delete cascade,
  note        text not null,
  actor       text not null,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- Emergency contacts and preparedness guides
-- ---------------------------------------------------------------
create table if not exists emergency_contacts (
  id         text primary key,                   -- CNT-001 ...
  name       text not null,
  number     text not null,
  category   text not null,
  available  text not null,
  sort_order integer not null default 0
);

create table if not exists preparedness_guides (
  id           text primary key,                 -- PG-001 ...
  hazard       text not null unique,
  icon         text,
  summary      text not null,
  before_title text not null,
  before_steps jsonb not null default '[]'::jsonb,
  during_title text not null,
  during_steps jsonb not null default '[]'::jsonb,
  after_title  text not null,
  after_steps  jsonb not null default '[]'::jsonb,
  sort_order   integer not null default 0
);

-- ---------------------------------------------------------------
-- AI risk assessment history
-- ---------------------------------------------------------------
create table if not exists risk_assessments (
  id           bigint generated always as identity primary key,
  actor        text not null,
  hazard_type  text not null,
  criteria     jsonb not null,
  score        integer not null,
  level        text not null,
  engine_mode  text not null,                    -- 'weighted-context' or 'hybrid-gemini'
  narrative    text,
  created_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- Staff profiles: one row per Supabase Auth user
-- ---------------------------------------------------------------
create table if not exists staff_profiles (
  user_id      uuid primary key references auth.users(id) on delete cascade,
  username     text not null unique,
  display_name text not null,
  role         text not null check (role in ('admin','official','bhert')),
  is_active    boolean not null default true,
  created_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- Audit log (append-only by convention; the app never updates or deletes rows)
-- ---------------------------------------------------------------
create table if not exists audit_logs (
  id         bigint generated always as identity primary key,
  actor      text not null,
  action     text not null,
  detail     text not null default '',
  ip_address inet,
  created_at timestamptz not null default now()
);
create index if not exists audit_logs_created_idx on audit_logs (created_at desc);

-- ---------------------------------------------------------------
-- Rate limiting (login attempts and public report submissions)
-- Replaces the in-memory Maps in auth.js and db.js, which reset on every cold start.
-- ---------------------------------------------------------------
create table if not exists rate_limits (
  bucket       text primary key,                 -- e.g. "login:203.0.113.5:admin87" or "report:203.0.113.5"
  hits         integer not null default 0,
  window_start timestamptz not null default now(),
  locked_until timestamptz
);

-- ---------------------------------------------------------------
-- Row Level Security: enabled, no policies.
-- anon and authenticated roles get no access; only the server (secret key) can read or write.
-- ---------------------------------------------------------------
alter table barangay_config      enable row level security;
alter table announcements        enable row level security;
alter table evacuation_centers   enable row level security;
alter table residents            enable row level security;
alter table incidents            enable row level security;
alter table incident_notes       enable row level security;
alter table emergency_contacts   enable row level security;
alter table preparedness_guides  enable row level security;
alter table risk_assessments     enable row level security;
alter table staff_profiles       enable row level security;
alter table audit_logs           enable row level security;
alter table rate_limits          enable row level security;

revoke all on all tables in schema public from anon, authenticated;
